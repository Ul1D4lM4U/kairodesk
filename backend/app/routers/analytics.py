from collections import Counter
from fastapi import APIRouter, Depends
from sqlalchemy import desc
from sqlalchemy.orm import Session

from ..config import settings
from ..database import get_db
from ..models import AlertLog, Ticket, utcnow
from ..schemas import AlertLogOut, AnalyticsOut, BreakdownItem

router = APIRouter(prefix="/api/analytics", tags=["Analytics"])


@router.get("", response_model=AnalyticsOut)
def get_analytics(db: Session = Depends(get_db)):
    tickets = db.query(Ticket).all()
    total = len(tickets)
    pending = sum(1 for t in tickets if t.status == "Pendiente de revisión")
    resolved = total - pending
    urgent_alerts = sum(1 for t in tickets if t.alert_triggered)

    reviewed = [t for t in tickets if t.human_action is not None]
    reviewed_count = len(reviewed)
    approved_exact = sum(1 for t in reviewed if t.human_action == "approved")
    edited_count = sum(1 for t in reviewed if t.human_action == "edited")
    rejected_count = sum(1 for t in reviewed if t.human_action == "rejected")

    ai_exact_adoption_rate = (
        round((approved_exact / reviewed_count) * 100, 1) if reviewed_count else 0.0
    )
    ai_assisted_rate = (
        round(((approved_exact + edited_count) / reviewed_count) * 100, 1)
        if reviewed_count
        else 0.0
    )

    rated = [t for t in reviewed if t.ai_category_accurate is not None]
    ai_classification_accuracy = (
        round((sum(1 for t in rated if t.ai_category_accurate) / len(rated)) * 100, 1)
        if rated
        else 100.0
    )

    now = utcnow()
    sla_ok = 0
    for t in tickets:
        ref = t.reviewed_at if t.reviewed_at else now
        if ref <= t.sla_due_at:
            sla_ok += 1
    sla_compliance_rate = round((sla_ok / total) * 100, 1) if total else 100.0

    cat_counts = Counter(t.category for t in tickets)
    prio_counts = Counter(t.priority for t in tickets)
    sent_counts = Counter(t.sentiment for t in tickets)

    recent_alerts = (
        db.query(AlertLog).order_by(desc(AlertLog.created_at)).limit(10).all()
    )

    db_engine = "MySQL" if "mysql" in settings.database_url.lower() else "SQLite (Dev)"
    ai_mode = (
        f"Gemini ({settings.gemini_model})"
        if settings.has_gemini_key
        else "Modo Demo (Sin API Key)"
    )

    return AnalyticsOut(
        total_tickets=total,
        pending_review=pending,
        resolved_tickets=resolved,
        urgent_alerts=urgent_alerts,
        ai_exact_adoption_rate=ai_exact_adoption_rate,
        ai_assisted_rate=ai_assisted_rate,
        ai_classification_accuracy=ai_classification_accuracy,
        sla_compliance_rate=sla_compliance_rate,
        by_category=[
            BreakdownItem(name=k, value=v)
            for k, v in cat_counts.most_common()
        ],
        by_priority=[
            BreakdownItem(name=p, value=prio_counts.get(p, 0))
            for p in ["Alta", "Media", "Baja"]
        ],
        by_sentiment=[
            BreakdownItem(name=s, value=sent_counts.get(s, 0))
            for s in ["Enojo / Crítico", "Insatisfacción", "Neutral", "Positivo"]
            if sent_counts.get(s, 0) > 0
        ],
        human_review_breakdown=[
            BreakdownItem(name="Aprobado sin cambios", value=approved_exact),
            BreakdownItem(name="Editado y enviado", value=edited_count),
            BreakdownItem(name="Descartado", value=rejected_count),
            BreakdownItem(name="Pendiente", value=pending),
        ],
        recent_alerts=[AlertLogOut.model_validate(a) for a in recent_alerts],
        system_status={
            "ai_engine": ai_mode,
            "database": db_engine,
            "n8n_webhook": "Configurado" if settings.n8n_webhook_url else "Simulado",
        },
    )
