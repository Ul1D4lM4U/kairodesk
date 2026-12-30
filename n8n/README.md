# Workflows de n8n — SmartDesk AI

Esta carpeta contiene dos flujos listos para importar en tu instancia de **n8n** (`http://localhost:5678` al ejecutar `docker compose up`):

1. **`smartdesk-workflow.json`** *(Alertas SLA y Escalamiento Automático)*
   - Escucha el webhook `POST /webhook/smartdesk-alert` disparado por FastAPI ante cada nueva consulta.
   - Evalúa mediante un nodo **IF** si la consulta tiene **Prioridad Alta** o **Sentimiento: Enojo / Crítico**.
   - Si es urgente, formatea una alerta enriquecida (código de ticket, SLA, resumen IA, departamento) y la envía a **Slack / Discord** (configurable con la variable `ALERT_DISCORD_OR_SLACK_WEBHOOK`).
   - Si es prioridad Media/Baja, registra el flujo normal sin ruido.

2. **`smartdesk-inbound-intake.json`** *(Ingesta Omnicanal)*
   - Permite recibir consultas desde formularios externos, WhatsApp, Typeform o correo electrónico y enviarlas al endpoint `POST /api/tickets/webhook/ingest` para clasificación con Gemini + Mini-RAG.

## Cómo importarlos en n8n
1. Abrí `http://localhost:5678` en tu navegador.
2. Creá un nuevo workflow → Menú superior derecho (`...`) → **Import from File**.
3. Seleccioná `n8n/smartdesk-workflow.json`.
4. Activá el switch **Active** en la esquina superior derecha.
5. ¡Listo! Cada nueva consulta urgente creada en SmartDesk AI se procesará automáticamente en n8n.
