import re
from datetime import datetime
from typing import Dict, List, Literal, Optional
from pydantic import BaseModel, Field, field_validator

_EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")

CategoryLiteral = Literal[
    "Logística",
    "Facturación",
    "Soporte Técnico",
    "Devoluciones",
    "Ventas",
    "Atención General",
]

PriorityLiteral = Literal["Alta", "Media", "Baja"]


class TicketCreate(BaseModel):
    customer_name: str = Field(..., min_length=2, max_length=120)
    customer_email: str = Field(..., min_length=5, max_length=160)
    subject: str = Field(..., min_length=3, max_length=200)
    message: str = Field(..., min_length=8, max_length=4000)
    channel: str = Field(default="Formulario Web", min_length=1, max_length=40)

    @field_validator("customer_name", "customer_email", "subject", "message", "channel", mode="before")
    @classmethod
    def _strip_strings(cls, v):
        return v.strip() if isinstance(v, str) else v

    @field_validator("customer_email")
    @classmethod
    def _validate_email(cls, v: str) -> str:
        if not _EMAIL_RE.match(v):
            raise ValueError("Formato de correo electrónico inválido")
        return v


class TicketReview(BaseModel):
    action: Literal["approved", "edited", "rejected"]
    final_reply: Optional[str] = Field(default=None, max_length=4000)
    reviewed_by: str = Field(default="Agente de Soporte", min_length=1, max_length=100)
    ai_category_accurate: bool = True
    override_category: Optional[CategoryLiteral] = None
    override_priority: Optional[PriorityLiteral] = None

    @field_validator("reviewed_by", mode="before")
    @classmethod
    def _strip_reviewer(cls, v):
        return v.strip() if isinstance(v, str) else v


class TicketOut(BaseModel):
    id: int
    ticket_code: str
    customer_name: str
    customer_email: str
    subject: str
    message: str
    channel: str
    category: str
    priority: str
    sentiment: str
    department: str
    summary: str
    suggested_reply: str
    rag_sources: List[str]
    ai_provider: str
    ai_confidence: float
    ai_note: Optional[str] = None
    prompt_injection_suspected: bool = False
    security_flags: List[str] = Field(default_factory=list)
    sla_hours: int
    sla_due_at: datetime
    sla_breached: bool
    sla_remaining_minutes: int
    alert_triggered: bool
    n8n_status: str
    status: str
    human_action: Optional[str] = None
    final_reply: Optional[str] = None
    reviewed_by: Optional[str] = None
    reviewed_at: Optional[datetime] = None
    ai_category_accurate: Optional[bool] = None
    created_at: datetime


class KnowledgeCreate(BaseModel):
    title: str = Field(..., min_length=3, max_length=160)
    category: str = Field(..., min_length=2, max_length=64)
    keywords: str = Field(..., min_length=2, max_length=300)
    content: str = Field(..., min_length=15, max_length=3000)

    @field_validator("title", "category", "keywords", "content", mode="before")
    @classmethod
    def _strip_knowledge_fields(cls, v):
        return v.strip() if isinstance(v, str) else v


class KnowledgeOut(BaseModel):
    id: int
    title: str
    category: str
    keywords: str
    content: str
    updated_at: datetime

    model_config = {"from_attributes": True}


class AlertLogOut(BaseModel):
    id: int
    ticket_id: int
    ticket_code: str
    severity: str
    reason: str
    channel: str
    delivery_status: str
    created_at: datetime

    model_config = {"from_attributes": True}


class BreakdownItem(BaseModel):
    name: str
    value: int


class AnalyticsOut(BaseModel):
    total_tickets: int
    pending_review: int
    resolved_tickets: int
    urgent_alerts: int
    ai_exact_adoption_rate: float
    ai_assisted_rate: float
    ai_classification_accuracy: float
    sla_compliance_rate: float
    by_category: List[BreakdownItem]
    by_priority: List[BreakdownItem]
    by_sentiment: List[BreakdownItem]
    human_review_breakdown: List[BreakdownItem]
    recent_alerts: List[AlertLogOut]
    system_status: Dict[str, str]
