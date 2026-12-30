import os
import tempfile

# Isolate test database before importing app modules
_tmp_db = os.path.join(tempfile.gettempdir(), "smartdesk_test.db")
if os.path.exists(_tmp_db):
    os.remove(_tmp_db)
os.environ["DATABASE_URL"] = f"sqlite:///{_tmp_db}"
os.environ["GEMINI_API_KEY"] = ""  # Use deterministic demo fallback in automated tests
os.environ["N8N_WEBHOOK_URL"] = ""

from fastapi.testclient import TestClient  # noqa: E402
from app.main import app  # noqa: E402


def test_full_smartdesk_lifecycle():
    with TestClient(app) as client:
        # 1. Health check
        health = client.get("/api/health")
        assert health.status_code == 200
        assert health.json()["status"] == "ok"

        # 2. Seeded tickets & knowledge exist
        tickets = client.get("/api/tickets").json()
        assert len(tickets) >= 10

        kb = client.get("/api/knowledge").json()
        assert len(kb) >= 5

        # 3. Create new logistics inquiry (exact example from spec)
        res = client.post(
            "/api/tickets",
            json={
                "customer_name": "Juan Pérez",
                "customer_email": "juan@ejemplo.com",
                "subject": "Demora en entrega de pedido",
                "message": "Realicé una compra hace cinco días y todavía no recibí mi pedido.",
            },
        )
        assert res.status_code == 201
        created = res.json()
        assert created["category"] == "Logística"
        assert created["priority"] == "Media"
        assert created["sentiment"] == "Insatisfacción"
        assert len(created["rag_sources"]) >= 1
        assert "Política de Envíos" in created["rag_sources"][0]

        # 4. Create urgent angry ticket and confirm SLA alert triggered
        urgent_res = client.post(
            "/api/tickets",
            json={
                "customer_name": "Laura Castro",
                "customer_email": "laura@ejemplo.com",
                "subject": "Cobro duplicado urgente",
                "message": "Es una vergüenza, me cobraron duplicado en la tarjeta y necesito solución urgente hoy mismo.",
            },
        )
        assert urgent_res.status_code == 201
        urgent = urgent_res.json()
        assert urgent["priority"] == "Alta"
        assert urgent["sentiment"] == "Enojo / Crítico"
        assert urgent["alert_triggered"] is True
        assert urgent["sla_hours"] == 2

        # 5. Human-in-the-loop review (approve)
        review_res = client.patch(
            f"/api/tickets/{created['id']}/review",
            json={
                "action": "approved",
                "reviewed_by": "Ulises (QA)",
                "ai_category_accurate": True,
            },
        )
        assert review_res.status_code == 200
        reviewed = review_res.json()
        assert reviewed["status"] == "Aprobado y enviado"
        assert reviewed["human_action"] == "approved"

        # 6. Add custom Knowledge Base article and verify retrieval
        kb_res = client.post(
            "/api/knowledge",
            json={
                "title": "Política de Envíos Internacionales VIP",
                "category": "Logística",
                "keywords": "internacional, aduana, exportacion, vip",
                "content": "Los envíos internacionales VIP incluyen despacho aduanero prioritario en 72 horas.",
            },
        )
        assert kb_res.status_code == 201

        # 7. Analytics endpoint reflects KPIs and alerts
        stats = client.get("/api/analytics").json()
        assert stats["total_tickets"] >= 12
        assert stats["urgent_alerts"] >= 4
        assert 0 <= stats["ai_exact_adoption_rate"] <= 100
        assert len(stats["recent_alerts"]) >= 1
