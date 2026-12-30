from typing import Tuple
import httpx

from ..config import settings
from ..models import Ticket


async def dispatch_to_n8n(ticket: Ticket) -> Tuple[str, bool]:
    """
    Sends ticket automation event to n8n webhook.
    Returns (delivery_status, delivered_live).
    """
    payload = {
        "ticket_id": ticket.id,
        "ticket_code": ticket.ticket_code,
        "customer_name": ticket.customer_name,
        "customer_email": ticket.customer_email,
        "subject": ticket.subject,
        "category": ticket.category,
        "priority": ticket.priority,
        "sentiment": ticket.sentiment,
        "department": ticket.department,
        "summary": ticket.summary,
        "sla_hours": ticket.sla_hours,
        "sla_due_at": ticket.sla_due_at.isoformat(),
        "alert_triggered": ticket.alert_triggered,
    }

    if not settings.n8n_webhook_url:
        return ("simulated" if ticket.alert_triggered else "not_required", False)

    try:
        async with httpx.AsyncClient(timeout=4.0) as client:
            resp = await client.post(settings.n8n_webhook_url, json=payload)
            if 200 <= resp.status_code < 300:
                return ("sent", True)
            return ("simulated" if ticket.alert_triggered else "offline", False)
    except Exception:
        return ("simulated" if ticket.alert_triggered else "offline", False)
