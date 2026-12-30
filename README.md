

https://github.com/user-attachments/assets/3cb9dc8c-b442-4832-a905-85f418a60f3a

# KairoDesk

**Plataforma inteligente de triage, SLA y automatización de consultas empresariales con Google Gemini, Mini-RAG, n8n, seguridad OWASP LLM01 y Human-in-the-Loop.**

![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)
![FastAPI](https://img.shields.io/badge/FastAPI-Python_3.11-009688?style=flat-square&logo=fastapi&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-8.4-4479A1?style=flat-square&logo=mysql&logoColor=white)
![n8n](https://img.shields.io/badge/n8n-Workflows-EA4B71?style=flat-square&logo=n8n&logoColor=white)
![Gemini AI](https://img.shields.io/badge/Google_Gemini-AI_Engine-4285F4?style=flat-square&logo=google&logoColor=white)
![OWASP LLM01](https://img.shields.io/badge/Security-OWASP_LLM01-BE123C?style=flat-square)
![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?style=flat-square&logo=docker&logoColor=white)

---

## 🎬 Demo en Video (34s · Remotion)

> **Video explicativo incluido en [`video/out/kairodesk-showcase.mp4`](./video/out/kairodesk-showcase.mp4)** — generado programáticamente en React 1080p con [Remotion](https://github.com/remotion-dev/remotion).

---

## 🎯 ¿Qué resuelve KairoDesk?

Las empresas reciben diariamente cientos de consultas por formularios web, correo y mensajería. **KairoDesk** automatiza la clasificación, priorización, control de SLA, detección de urgencias y redacción de respuestas fundamentadas en políticas reales — manteniendo **supervisión humana (Human-in-the-Loop)** antes del envío y midiendo la precisión real de la IA en un panel ejecutivo.

### Ejemplo práctico en acción

> **Cliente escribe:** *"Realicé una compra hace cinco días y todavía no recibí mi pedido."*

**KairoDesk genera automáticamente:**
- **Categoría:** `Logística`
- **Prioridad:** `Media` *(SLA: 12h)*
- **Sentimiento:** `Insatisfacción`
- **Departamento:** `Atención al Cliente`
- **Política RAG aplicada:** `Política de Envíos y Demoras Logísticas`
- **Respuesta sugerida:** Borrador personalizado citando el plazo de 5 días hábiles y escalamiento al operador postal, listo para aprobar o editar en 1 clic.

---

## 🏗️ Arquitectura y Flujo de Datos

```mermaid
flowchart TD
    A[Cliente envía consulta] --> B[Portal Web React / Simulador 1-Clic]
    A2[Email / WhatsApp / Externo] --> N1[n8n Ingesta Webhook]
    B --> C[API FastAPI + Rate Limit]
    N1 --> C
    C --> S[Guardrail OWASP LLM01]
    S --> D[(Mini-RAG: Base de Conocimiento)]
    D --> E[Google Gemini AI · Failover Multimodelo]
    E --> F{Clasificación JSON + Borrador}
    F --> G[(MySQL 8.4 / SQLite)]
    F --> H[n8n Alertas & Escalamiento]
    H -->|Prioridad Alta o Sentimiento Crítico| I[Alerta SLA -> Slack / Discord]
    G --> J[Bandeja Revisión Humana]
    J -->|Aprobar / Editar / Descartar| K[Métricas de Adopción IA & Dashboard]
```

---

## ✨ Funcionalidades Destacadas

| Funcionalidad | Descripción |
| :--- | :--- |
| **🧠 Motor IA con Failover Multimodelo** | Usa Google Gemini (`gemini-3.5-flash-lite` → `gemini-3.1-flash-lite` → `gemini-flash-lite-latest`) con salida JSON estructurada y **Demo Fallback** automático si no hay API key configurada. |
| **📚 Mini-RAG Empresarial** | Recupera dinámicamente políticas de la empresa (envíos, cobros duplicados, devoluciones, SLA técnico, ventas B2B) e inyecta contexto real en el prompt. Permite agregar/eliminar políticas en vivo desde la UI. |
| **🛡️ Seguridad OWASP LLM01** | Separación estricta `systemInstruction` vs datos del usuario en `<consulta_cliente>` escapado, detector ES/EN de **Prompt Injection**, filtro de salida (HTML/URLs/fugas), alertas `SEGURIDAD`, rate limiting por IP, headers HTTP de seguridad y `X-Admin-Key` opcional para la Base de Conocimiento. |
| **⚡ Automatización y Alertas SLA con n8n** | Incluye dos workflows exportados en [`/n8n`](./n8n/README.md): escalamiento automático a Slack/Discord ante tickets críticos (SLA 2h) e ingesta omnicanal vía webhook. |
| **👩‍💻 Flujo Human-in-the-Loop** | Los agentes pueden **Aprobar sin cambios**, **Editar y enviar** o **Descartar** el borrador de la IA, y calificar si la clasificación fue precisa. |
| **📊 Panel de Estadísticas con KPIs de IA** | Mide **Tasa de Adopción IA**, **Precisión de Clasificación**, **Cumplimiento SLA**, distribución por categoría/sentimiento y log en vivo de alertas n8n y seguridad. |
| **🎬 Video Showcase con Remotion** | Proyecto completo de video en `/video` (`1920×1080`, `30 fps`) construido con React + Remotion. |

---

## 🛠️ Stack Tecnológico

| Capa | Tecnología | Función |
| :--- | :--- | :--- |
| **Frontend** | React 19, Vite, Tailwind CSS v4, Recharts, Lucide | Portal cliente, bandeja de revisión, dashboard y gestor RAG |
| **Backend** | Python 3.11, FastAPI, SQLAlchemy 2, Pydantic v2 | API REST, motor Mini-RAG, guardrails OWASP LLM01, SLA y webhooks |
| **Base de Datos** | MySQL 8.4 *(+ SQLite para dev local rápido)* | Persistencia de tickets, políticas RAG y registro de alertas |
| **Automatización** | n8n | Orquestación de alertas críticas SLA e ingesta omnicanal |
| **IA** | Google Gemini API (`gemini-3.5-flash-lite`) | Clasificación semántica, sentimiento y redacción con failover |
| **Video** | Remotion 4 + TypeScript | Video explicativo animado en 1080p |
| **Infraestructura** | Docker & Docker Compose, Nginx | Despliegue reproducible de todo el stack en un solo comando |

---

## 🚀 Inicio Rápido con Docker (Recomendado)

Levantá **MySQL + FastAPI + React + n8n** con un solo comando:

```bash
# 1. Clonar el repositorio
git clone https://github.com/TU_USUARIO/kairodesk.git
cd kairodesk

# 2. Configurar variables de entorno
cp .env.example .env
# (Opcional) Editá .env y agregá tu GEMINI_API_KEY gratuita de Google AI Studio.
# Si la dejás vacía, KairoDesk funciona automáticamente en Modo Demo Inteligente.

# 3. Levantar todo el stack
docker compose up --build
```

### Servicios disponibles

| Servicio | URL | Descripción |
| :--- | :--- | :--- |
| **KairoDesk (Frontend)** | http://localhost:3000 | Interfaz completa (Portal, Revisión, Dashboard, RAG) |
| **FastAPI Docs (Swagger)** | http://localhost:8000/docs | Documentación interactiva de la API REST |
| **n8n Automation** | http://localhost:5678 | Editor de workflows (importar `n8n/smartdesk-workflow.json`) |
| **MySQL 8.4** | `localhost:3306` | Base de datos con seed automático inicial |

---

## 💻 Desarrollo Local (Sin Docker)

Si preferís correrlo directamente con Python y Node (usa SQLite automáticamente si no configurás MySQL):

### 1. Backend (FastAPI)
```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

### 2. Frontend (React + Vite)
```bash
cd frontend
npm install
npm run dev
```
Abrí **http://localhost:5173** en tu navegador.

---

## 🧪 Tests Automatizados (`pytest`)

Incluye pruebas end-to-end del pipeline (`test_api.py`) y suite defensiva OWASP LLM01 (`test_security.py`):

```bash
cd backend
source .venv/bin/activate
pytest -v
```

---

## 📁 Estructura del Proyecto

```text
kairodesk/
├── backend/
│   ├── app/
│   │   ├── main.py              # Entrada FastAPI, CORS, headers seguridad y seed
│   │   ├── models.py            # Ticket, KnowledgeArticle, AlertLog
│   │   ├── routers/             # tickets, analytics, knowledge
│   │   └── services/            # ai_engine (Gemini + failover), security (OWASP LLM01), knowledge (Mini-RAG), n8n_client
│   ├── tests/                   # test_api.py + test_security.py (7 tests)
│   └── Dockerfile
├── frontend/
│   ├── public/favicon.svg       # Emblema SVG KairoDesk
│   ├── src/components/          # Sidebar, BrandMark, Badges, CustomerPortal, AgentQueue, AnalyticsDashboard, KnowledgeBase
│   └── Dockerfile
├── n8n/
│   ├── smartdesk-workflow.json
│   └── smartdesk-inbound-intake.json
├── video/                       # Proyecto Remotion + out/kairodesk-showcase.mp4
├── docker-compose.yml
├── .env.example
└── README.md
```

---

## 🔐 Seguridad

- Nunca subas `.env` a GitHub (ya está protegido en `.gitignore`).
- Usá siempre `.env.example` como plantilla pública.
- Configurá `ADMIN_API_KEY` en producción para proteger la edición de políticas RAG (`POST/DELETE /api/knowledge`).
