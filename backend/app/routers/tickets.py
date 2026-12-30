import json
import uuid
from datetime import timedelta
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import desc
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import AlertLog, Ticket, utcnow
from ..schemas import TicketCreate, TicketOut, TicketReview
from ..services.ai_engine import SLA_HOURS_BY_PRIORITY, analyze_inquiry
from ..services.knowledge import retrieve_relevant_policies
from ..services.n8n_client import dispatch_to_n8n
from ..services.security import rate_limit_dependency

router = APIRouter(prefix="/api/tickets", tags=["Tickets"])


def _serialize_ticket(ticket: Ticket) -> TicketOut:
    now = utcnow()
    ref_time = ticket.reviewed_at if ticket.reviewed_at else now
    remaining_seconds = (ticket.sla_due_at - ref_time).total_seconds()
    remaining_minutes = int(remaining_seconds // 60)
    sla_breached = remaining_seconds < 0

    try:
        rag_sources = json.loads(ticket.rag_sources or "[]")
    except Exception:
        rag_sources = []

    try:
        security_flags = json.loads(ticket.security_flags or "[]")
        if not isinstance(security_flags, list):
            security_flags = []
    except Exception:
        security_flags = []

    return TicketOut(
        id=ticket.id,
        ticket_code=ticket.ticket_code,
        customer_name=ticket.customer_name,
        customer_email=ticket.customer_email,
        subject=ticket.subject,
        message=ticket.message,
        channel=ticket.channel,
        category=ticket.category,
        priority=ticket.priority,
        sentiment=ticket.sentiment,
        department=ticket.department,
        summary=ticket.summary,
        suggested_reply=ticket.suggested_reply,
        rag_sources=rag_sources,
        ai_provider=ticket.ai_provider,
        ai_confidence=ticket.ai_confidence,
        ai_note=ticket.ai_note,
        prompt_injection_suspected=bool(ticket.prompt_injection_suspected),
        security_flags=security_flags,
        sla_hours=ticket.sla_hours,
        sla_due_at=ticket.sla_due_at,
        sla_breached=sla_breached,
        sla_remaining_minutes=remaining_minutes,
        alert_triggered=ticket.alert_triggered,
        n8n_status=ticket.n8n_status,
        status=ticket.status,
        human_action=ticket.human_action,
        final_reply=ticket.final_reply,
        reviewed_by=ticket.reviewed_by,
        reviewed_at=ticket.reviewed_at,
        ai_category_accurate=ticket.ai_category_accurate,
        created_at=ticket.created_at,
    )


def _temp_ticket_code() -> str:
    return f"TMP-{uuid.uuid4().hex[:12]}"


@router.get("", response_model=List[TicketOut])
def list_tickets(
    status: Optional[str] = Query(default=None),
    priority: Optional[str] = Query(default=None),
    category: Optional[str] = Query(default=None),
    search: Optional[str] = Query(default=None),
    db: Session = Depends(get_db),
):
    query = db.query(Ticket)
    if status and status != "Todos":
        query = query.filter(Ticket.status == status)
    if priority and priority != "Todas":
        query = query.filter(Ticket.priority == priority)
    if category and category != "Todas":
        query = query.filter(Ticket.category == category)

    tickets = query.order_by(desc(Ticket.created_at)).all()

    if search and search.strip():
        q = search.strip().lower()
        tickets = [
            t
            for t in tickets
            if q in t.ticket_code.lower()
            or q in t.customer_name.lower()
            or q in t.subject.lower()
            or q in t.message.lower()
        ]

    return [_serialize_ticket(t) for t in tickets]


@router.get("/{ticket_id}", response_model=TicketOut)
def get_ticket(ticket_id: int, db: Session = Depends(get_db)):
    ticket = db.query(Ticket).filter(Ticket.id == ticket_id).first()
    if not ticket:
        raise HTTPException(status_code=404, detail="Ticket no encontrado")
    return _serialize_ticket(ticket)


@router.post(
    "",
    response_model=TicketOut,
    status_code=201,
    dependencies=[Depends(rate_limit_dependency)],
)
@router.post(
    "/webhook/ingest",
    response_model=TicketOut,
    status_code=201,
    dependencies=[Depends(rate_limit_dependency)],
)
async def create_ticket(payload: TicketCreate, db: Session = Depends(get_db)):
    # 1. Mini-RAG: retrieve relevant company policies
    policies = retrieve_relevant_policies(db, payload.subject, payload.message, top_k=2)

    # 2. AI Analysis (Gemini API with automatic smart Demo Fallback + OWASP LLM01 guardrails)
    analysis = await analyze_inquiry(
        customer_name=payload.customer_name,
        subject=payload.subject,
        message=payload.message,
        policies=policies,
    )

    # 3. Compute SLA & Alert rules
    now = utcnow()
    sla_hours = SLA_HOURS_BY_PRIORITY.get(analysis.priority, 12)
    sla_due_at = now + timedelta(hours=sla_hours)
    sla_alert_needed = analysis.priority == "Alta" or analysis.sentiment == "Enojo / Crítico"
    alert_triggered = sla_alert_needed or analysis.prompt_injection_suspected

    ai_note = analysis.ai_note
    if analysis.prompt_injection_suspected and (not ai_note or "Prompt Injection" not in ai_note):
        prefix = "⚠️ Alerta OWASP LLM01: posible Prompt Injection detectado; revisar antes de aprobar."
        ai_note = f"{prefix} {ai_note}".strip()[:255] if ai_note else prefix

    ticket = Ticket(
        ticket_code=_temp_ticket_code(),
        customer_name=payload.customer_name.strip(),
        customer_email=payload.customer_email.strip(),
        subject=payload.subject.strip(),
        message=payload.message.strip(),
        channel=payload.channel,
        category=analysis.category,
        priority=analysis.priority,
        sentiment=analysis.sentiment,
        department=analysis.department,
        summary=analysis.summary,
        suggested_reply=analysis.suggested_reply,
        rag_sources=json.dumps(analysis.rag_sources, ensure_ascii=False),
        ai_provider=(analysis.ai_provider or "demo-fallback")[:80],
        ai_confidence=analysis.ai_confidence,
        ai_note=ai_note[:255] if ai_note else None,
        prompt_injection_suspected=analysis.prompt_injection_suspected,
        security_flags=json.dumps(analysis.security_flags, ensure_ascii=False),
        sla_hours=sla_hours,
        sla_due_at=sla_due_at,
        alert_triggered=alert_triggered,
        n8n_status="pending",
        status="Pendiente de revisión",
        created_at=now,
    )
    db.add(ticket)
    db.flush()
    ticket.ticket_code = f"SD-{1000 + ticket.id}"
    db.commit()
    db.refresh(ticket)

    # 4. Trigger n8n automation webhook (and log SLA / security alerts)
    n8n_status, _ = await dispatch_to_n8n(ticket)
    ticket.n8n_status = n8n_status

    if sla_alert_needed:
        db.add(
            AlertLog(
                ticket_id=ticket.id,
                ticket_code=ticket.ticket_code,
                severity="CRÍTICO" if ticket.sentiment == "Enojo / Crítico" else "ALTA",
                reason=f"Prioridad {ticket.priority} · Sentimiento: {ticket.sentiment} (SLA {ticket.sla_hours}h)",
                channel="n8n -> Slack / Discord",
                delivery_status=n8n_status,
                created_at=now,
            )
        )

    if analysis.prompt_injection_suspected:
        flags_summary = "; ".join(analysis.security_flags) if analysis.security_flags else "Patrón de inyección detectado"
        reason_text = f"OWASP LLM01 Prompt Injection: {flags_summary}"[:255]
        db.add(
            AlertLog(
                ticket_id=ticket.id,
                ticket_code=ticket.ticket_code,
                severity="SEGURIDAD",
                reason=reason_text,
                channel="OWASP LLM01 Guardrail",
                delivery_status=n8n_status,
                created_at=now,
            )
        )

    db.commit()
    db.refresh(ticket)
    return _serialize_ticket(ticket)


@router.patch("/{ticket_id}/review", response_model=TicketOut)
def review_ticket(ticket_id: int, payload: TicketReview, db: Session = Depends(get_db)):
    ticket = db.query(Ticket).filter(Ticket.id == ticket_id).first()
    if not ticket:
        raise HTTPException(status_code=404, detail="Ticket no encontrado")

    status_map = {
        "approved": "Aprobado y enviado",
        "edited": "Editado y enviado",
        "rejected": "Descartado",
    }

    ticket.human_action = payload.action
    ticket.status = status_map[payload.action]
    ticket.reviewed_by = payload.reviewed_by
    if ticket.reviewed_at is None:
        ticket.reviewed_at = utcnow()
    ticket.ai_category_accurate = payload.ai_category_accurate

    if payload.action == "approved":
        ticket.final_reply = ticket.suggested_reply
    elif payload.action == "rejected":
        cleaned_reply = (payload.final_reply or "").strip()
        ticket.final_reply = cleaned_reply or None
    else:
        ticket.final_reply = (payload.final_reply or "").strip() or ticket.suggested_reply

    if payload.override_category:
        ticket.category = payload.override_category
    if payload.override_priority:
        ticket.priority = payload.override_priority
        new_sla_hours = SLA_HOURS_BY_PRIORITY.get(payload.override_priority, 12)
        ticket.sla_hours = new_sla_hours
        ticket.sla_due_at = ticket.created_at + timedelta(hours=new_sla_hours)

    db.commit()
    db.refresh(ticket)
    return _serialize_ticket(ticket)
