from datetime import datetime, timezone
from sqlalchemy import Boolean, Column, DateTime, Float, ForeignKey, Integer, String, Text
from sqlalchemy.orm import relationship

from .database import Base


def utcnow():
    return datetime.now(timezone.utc).replace(tzinfo=None)


class Ticket(Base):
    __tablename__ = "tickets"

    id = Column(Integer, primary_key=True, index=True)
    ticket_code = Column(String(32), unique=True, index=True, nullable=False)
    customer_name = Column(String(120), nullable=False)
    customer_email = Column(String(160), nullable=False)
    subject = Column(String(200), nullable=False)
    message = Column(Text, nullable=False)
    channel = Column(String(40), default="Formulario Web", nullable=False)

    # AI classification & draft
    category = Column(String(64), nullable=False, index=True)
    priority = Column(String(20), nullable=False, index=True)
    sentiment = Column(String(40), nullable=False, index=True)
    department = Column(String(80), nullable=False)
    summary = Column(Text, nullable=False)
    suggested_reply = Column(Text, nullable=False)
    rag_sources = Column(Text, default="[]", nullable=False)  # JSON list of article titles
    ai_provider = Column(String(80), default="gemini", nullable=False)
    ai_confidence = Column(Float, default=0.92, nullable=False)
    ai_note = Column(String(255), nullable=True)
    prompt_injection_suspected = Column(Boolean, default=False, nullable=False)
    security_flags = Column(Text, default="[]", nullable=False)  # JSON list of security flags

    # SLA & n8n automation
    sla_hours = Column(Integer, default=12, nullable=False)
    sla_due_at = Column(DateTime, nullable=False)
    alert_triggered = Column(Boolean, default=False, nullable=False)
    n8n_status = Column(String(40), default="not_required", nullable=False)

    # Human-in-the-loop review
    status = Column(String(40), default="Pendiente de revisión", nullable=False, index=True)
    human_action = Column(String(32), nullable=True)  # approved | edited | rejected
    final_reply = Column(Text, nullable=True)
    reviewed_by = Column(String(100), nullable=True)
    reviewed_at = Column(DateTime, nullable=True)
    ai_category_accurate = Column(Boolean, nullable=True)

    created_at = Column(DateTime, default=utcnow, nullable=False, index=True)

    alerts = relationship("AlertLog", back_populates="ticket", cascade="all, delete-orphan")


class KnowledgeArticle(Base):
    __tablename__ = "knowledge_articles"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(160), nullable=False)
    category = Column(String(64), nullable=False, index=True)
    keywords = Column(String(300), nullable=False)
    content = Column(Text, nullable=False)
    updated_at = Column(DateTime, default=utcnow, onupdate=utcnow, nullable=False)


class AlertLog(Base):
    __tablename__ = "alert_logs"

    id = Column(Integer, primary_key=True, index=True)
    ticket_id = Column(Integer, ForeignKey("tickets.id"), nullable=False)
    ticket_code = Column(String(32), nullable=False)
    severity = Column(String(24), nullable=False)
    reason = Column(String(255), nullable=False)
    channel = Column(String(80), default="n8n -> Slack / Discord", nullable=False)
    delivery_status = Column(String(32), default="simulated", nullable=False)
    created_at = Column(DateTime, default=utcnow, nullable=False)

    ticket = relationship("Ticket", back_populates="alerts")
