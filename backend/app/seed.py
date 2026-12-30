import json
from datetime import timedelta
from sqlalchemy.orm import Session

from .models import AlertLog, KnowledgeArticle, Ticket, utcnow


INITIAL_POLICIES = [
    {
        "title": "Política de Envíos y Demoras Logísticas",
        "category": "Logística",
        "keywords": "envio, pedido, demora, paquete, entrega, correo, tracking, seguimiento, recibi",
        "content": (
            "Los envíos estándar demoran entre 3 y 5 días hábiles en AMBA y hasta 7 días hábiles en el resto del país. "
            "Si pasaron más de 5 días hábiles sin entrega o sin actualización de tracking, el caso debe escalarse "
            "al operador logístico con prioridad y otorgar un cupón de 10% de descuento para la próxima compra."
        ),
    },
    {
        "title": "Política de Facturación y Cobros Duplicados",
        "category": "Facturación",
        "keywords": "cobro, duplicado, factura, tarjeta, pago, debito, reintegro, comprobante",
        "content": (
            "Ante un cobro duplicado confirmado con comprobante o número de orden, Finanzas procesa el reintegro "
            "automático dentro de las 24 a 48 horas hábiles al mismo medio de pago. Las facturas A o B corregidas "
            "se reemiten en el día."
        ),
    },
    {
        "title": "Política de Devoluciones y Garantía",
        "category": "Devoluciones",
        "keywords": "devolucion, devolver, cambio, reembolso, garantia, danado, roto, cancelar",
        "content": (
            "Los clientes cuentan con 30 días corridos desde la recepción para solicitar cambios o devoluciones sin costo. "
            "Si el producto llegó dañado o con fallas de fábrica, se envía una etiqueta prepaga en menos de 24 horas "
            "y se despacha un reemplazo o reembolso total."
        ),
    },
    {
        "title": "SLA de Soporte Técnico e Incidentes",
        "category": "Soporte Técnico",
        "keywords": "error, bug, app, sistema, login, acceso, contrasena, caido, api, soporte",
        "content": (
            "Los incidentes críticos que bloquean el acceso o afectan cuentas corporativas tienen un SLA máximo de 2 horas. "
            "Los errores funcionales no bloqueantes se resuelven en un plazo máximo de 12 horas hábiles con seguimiento por email."
        ),
    },
    {
        "title": "Planes Corporativos y Descuentos B2B",
        "category": "Ventas",
        "keywords": "empresa, corporativo, presupuesto, cotizacion, licencias, plan, mayorista, descuento",
        "content": (
            "Ofrecemos planes Enterprise a partir de 10 licencias con 20% de descuento por facturación anual, "
            "onboarding asistido, integración con n8n/Webhooks y soporte prioritario 24/7."
        ),
    },
]


def seed_database(db: Session) -> None:
    if db.query(KnowledgeArticle).count() == 0:
        for policy in INITIAL_POLICIES:
            db.add(KnowledgeArticle(**policy))
        db.commit()

    if db.query(Ticket).count() > 0:
        return

    now = utcnow()
    sample_tickets = [
        {
            "ticket_code": "SD-1001",
            "customer_name": "Martín Gómez",
            "customer_email": "martin.gomez@correo.com",
            "subject": "Mi pedido lleva 5 días sin llegar",
            "message": "Realicé una compra hace cinco días y todavía no recibí mi pedido. El número de seguimiento no se actualiza desde el martes.",
            "channel": "Formulario Web",
            "category": "Logística",
            "priority": "Media",
            "sentiment": "Insatisfacción",
            "department": "Atención al Cliente",
            "summary": "Cliente reporta demora de 5 días en la entrega de su pedido sin novedades en el seguimiento.",
            "suggested_reply": (
                "Hola Martín,\n\nLamentamos la demora con tu compra. De acuerdo con nuestra Política de Envíos y Demoras Logísticas, "
                "al cumplirse los 5 días hábiles ya escalamos el reclamo con el operador postal para darte una actualización concreta hoy mismo. "
                "Además, queremos ofrecerte un cupón del 10% para tu próxima compra por las molestias.\n\nSaludos,\nEquipo de Soporte — SmartDesk"
            ),
            "rag_sources": ["Política de Envíos y Demoras Logísticas"],
            "ai_provider": "gemini (gemini-3.5-flash-lite)",
            "ai_confidence": 0.96,
            "sla_hours": 12,
            "hours_ago": 2,
            "alert_triggered": False,
            "n8n_status": "sent",
            "status": "Pendiente de revisión",
            "human_action": None,
            "final_reply": None,
            "ai_category_accurate": None,
        },
        {
            "ticket_code": "SD-1002",
            "customer_name": "Lucía Fernández",
            "customer_email": "lucia.fernandez@empresa.io",
            "subject": "¡Me cobraron DOS VECES la suscripción!",
            "message": "Es inaceptable, acabo de revisar el resumen de mi tarjeta y me debitaron dos veces el mismo plan esta mañana. Necesito el reintegro urgente o voy a desconocer el pago.",
            "channel": "Formulario Web",
            "category": "Facturación",
            "priority": "Alta",
            "sentiment": "Enojo / Crítico",
            "department": "Finanzas y Facturación",
            "summary": "Cobro duplicado en tarjeta de crédito; cliente muy molesta exige reintegro inmediato.",
            "suggested_reply": (
                "Hola Lucía,\n\nLamentamos muchísimo este inconveniente y entendemos tu malestar. Marcamos tu caso con prioridad alta "
                "en nuestro equipo de Finanzas. Según nuestra Política de Facturación y Cobros Duplicados, una vez verificado el doble débito "
                "procesamos el reintegro automático en un plazo de 24 a 48 horas hábiles al mismo medio de pago y te enviaremos el comprobante.\n\n"
                "Saludos cordiales,\nEquipo de Soporte — SmartDesk"
            ),
            "rag_sources": ["Política de Facturación y Cobros Duplicados"],
            "ai_provider": "gemini (gemini-3.5-flash-lite)",
            "ai_confidence": 0.98,
            "sla_hours": 2,
            "hours_ago": 1,
            "alert_triggered": True,
            "n8n_status": "sent",
            "status": "Pendiente de revisión",
            "human_action": None,
            "final_reply": None,
            "ai_category_accurate": None,
        },
        {
            "ticket_code": "SD-1003",
            "customer_name": "Federico Silva",
            "customer_email": "fsilva@techlatam.com",
            "subject": "Error 500 al exportar reportes en el panel",
            "message": "Desde hoy a la mañana cada vez que intentamos exportar el reporte mensual en CSV el sistema arroja Error 500 y bloquea el cierre de nuestro equipo.",
            "channel": "n8n Webhook",
            "category": "Soporte Técnico",
            "priority": "Alta",
            "sentiment": "Enojo / Crítico",
            "department": "Soporte Técnico",
            "summary": "Bloqueo en exportación de reportes CSV con Error 500 afectando a cliente corporativo.",
            "suggested_reply": (
                "Hola Federico,\n\nYa escalamos el Error 500 en la exportación de CSV como incidente crítico. "
                "Bajo nuestro SLA de Soporte Técnico, un ingeniero de guardia está revisando los logs y tendrás una actualización en menos de 2 horas.\n\n"
                "Saludos,\nEquipo de Soporte — SmartDesk"
            ),
            "rag_sources": ["SLA de Soporte Técnico e Incidentes"],
            "ai_provider": "gemini (gemini-3.5-flash-lite)",
            "ai_confidence": 0.95,
            "sla_hours": 2,
            "hours_ago": 5,
            "alert_triggered": True,
            "n8n_status": "sent",
            "status": "Aprobado y enviado",
            "human_action": "approved",
            "final_reply": (
                "Hola Federico,\n\nYa escalamos el Error 500 en la exportación de CSV como incidente crítico. "
                "Bajo nuestro SLA de Soporte Técnico, un ingeniero de guardia está revisando los logs y tendrás una actualización en menos de 2 horas.\n\n"
                "Saludos,\nEquipo de Soporte — SmartDesk"
            ),
            "ai_category_accurate": True,
        },
        {
            "ticket_code": "SD-1004",
            "customer_name": "Valentina Ruiz",
            "customer_email": "valen.ruiz@gmail.com",
            "subject": "Quiero cambiar unos auriculares que vinieron con falla",
            "message": "Recibí el pedido ayer pero el auricular derecho no carga. Quisiera saber cómo hacer el cambio por garantía.",
            "channel": "Formulario Web",
            "category": "Devoluciones",
            "priority": "Media",
            "sentiment": "Insatisfacción",
            "department": "Atención al Cliente",
            "summary": "Solicitud de cambio por garantía de auricular con falla de fábrica recibido ayer.",
            "suggested_reply": (
                "Hola Valentina,\n\nLamentamos que el producto haya llegado con fallas. Según nuestra Política de Devoluciones y Garantía, "
                "tenés 30 días corridos para el cambio sin costo. Por favor confirmanos tu número de orden para enviarte la etiqueta prepaga en menos de 24 horas.\n\n"
                "Saludos,\nEquipo de Soporte — SmartDesk"
            ),
            "rag_sources": ["Política de Devoluciones y Garantía"],
            "ai_provider": "gemini (gemini-3.5-flash-lite)",
            "ai_confidence": 0.94,
            "sla_hours": 12,
            "hours_ago": 9,
            "alert_triggered": False,
            "n8n_status": "sent",
            "status": "Aprobado y enviado",
            "human_action": "approved",
            "final_reply": (
                "Hola Valentina,\n\nLamentamos que el producto haya llegado con fallas. Según nuestra Política de Devoluciones y Garantía, "
                "tenés 30 días corridos para el cambio sin costo. Por favor confirmanos tu número de orden para enviarte la etiqueta prepaga en menos de 24 horas.\n\n"
                "Saludos,\nEquipo de Soporte — SmartDesk"
            ),
            "ai_category_accurate": True,
        },
        {
            "ticket_code": "SD-1005",
            "customer_name": "Diego Morales",
            "customer_email": "dmorales@grupoandino.com",
            "subject": "Cotización para 25 licencias Enterprise",
            "message": "Hola! Nos encantó la demo de la plataforma. Queremos contratar 25 licencias para nuestra área de operaciones con facturación anual.",
            "channel": "Email",
            "category": "Ventas",
            "priority": "Media",
            "sentiment": "Positivo",
            "department": "Comercial y Ventas",
            "summary": "Lead corporativo interesado en 25 licencias Enterprise con pago anual.",
            "suggested_reply": (
                "Hola Diego,\n\n¡Muchas gracias por tu interés! Al superar las 10 licencias, tu empresa accede a nuestro Plan Enterprise "
                "con un 20% de descuento por facturación anual, onboarding asistido e integración con n8n/Webhooks. "
                "Un ejecutivo comercial te enviará la propuesta formal hoy mismo.\n\nSaludos,\nEquipo de Soporte — SmartDesk"
            ),
            "rag_sources": ["Planes Corporativos y Descuentos B2B"],
            "ai_provider": "gemini (gemini-3.5-flash-lite)",
            "ai_confidence": 0.97,
            "sla_hours": 12,
            "hours_ago": 14,
            "alert_triggered": False,
            "n8n_status": "sent",
            "status": "Editado y enviado",
            "human_action": "edited",
            "final_reply": (
                "Hola Diego,\n\n¡Qué alegría que les haya gustado la demo! Por 25 licencias anuales aplicamos 20% OFF + onboarding dedicado. "
                "Te adjunto el enlace para agendar una llamada de cierre mañana a las 10 hs.\n\nSaludos,\nCamila — Comercial SmartDesk"
            ),
            "ai_category_accurate": True,
        },
        {
            "ticket_code": "SD-1006",
            "customer_name": "Sofía Cabrera",
            "customer_email": "sofi.cabrera@outlook.com",
            "subject": "Consulta sobre factura A",
            "message": "Buenas tardes, realicé una compra ayer y necesito cambiar el comprobante de Factura B a Factura A con mi CUIT.",
            "channel": "Formulario Web",
            "category": "Facturación",
            "priority": "Baja",
            "sentiment": "Neutral",
            "department": "Finanzas y Facturación",
            "summary": "Solicitud de refacturación de Factura B a Factura A.",
            "suggested_reply": (
                "Hola Sofía,\n\nCon gusto gestionamos el cambio a Factura A. Según nuestra Política de Facturación, "
                "las facturas corregidas se reemiten en el día. Por favor respondé con tu CUIT y razón social.\n\nSaludos,\nEquipo de Soporte — SmartDesk"
            ),
            "rag_sources": ["Política de Facturación y Cobros Duplicados"],
            "ai_provider": "gemini (gemini-3.5-flash-lite)",
            "ai_confidence": 0.93,
            "sla_hours": 24,
            "hours_ago": 18,
            "alert_triggered": False,
            "n8n_status": "not_required",
            "status": "Aprobado y enviado",
            "human_action": "approved",
            "final_reply": (
                "Hola Sofía,\n\nCon gusto gestionamos el cambio a Factura A. Según nuestra Política de Facturación, "
                "las facturas corregidas se reemiten en el día. Por favor respondé con tu CUIT y razón social.\n\nSaludos,\nEquipo de Soporte — SmartDesk"
            ),
            "ai_category_accurate": True,
        },
        {
            "ticket_code": "SD-1007",
            "customer_name": "Lucas Pereyra",
            "customer_email": "lpereyra@mail.com",
            "subject": "Paquete marcado como entregado pero no lo recibí",
            "message": "El correo dice que entregaron el paquete hoy a las 14 hs pero en mi edificio no recibió nadie nada. Necesito ayuda urgente.",
            "channel": "WhatsApp",
            "category": "Logística",
            "priority": "Alta",
            "sentiment": "Enojo / Crítico",
            "department": "Logística y Envíos",
            "summary": "Discrepancia en entrega: correo marca entregado pero cliente no recibió el paquete.",
            "suggested_reply": (
                "Hola Lucas,\n\nLamentamos muchísimo esta situación. Ya elevamos un reclamo urgente al correo para verificar el comprobante de entrega "
                "con firma y geolocalización. Te contactaremos dentro de las próximas 2 horas con la resolución.\n\nSaludos,\nEquipo de Soporte — SmartDesk"
            ),
            "rag_sources": ["Política de Envíos y Demoras Logísticas"],
            "ai_provider": "gemini (gemini-3.5-flash-lite)",
            "ai_confidence": 0.95,
            "sla_hours": 2,
            "hours_ago": 26,
            "alert_triggered": True,
            "n8n_status": "sent",
            "status": "Editado y enviado",
            "human_action": "edited",
            "final_reply": (
                "Hola Lucas,\n\nYa verificamos con el correo y el paquete fue entregado por error en portería del edificio contiguo. "
                "El repartidor pasa hoy a las 18 hs a entregarlo en tu domicilio. Disculpá las molestias.\n\nEquipo de Logística — SmartDesk"
            ),
            "ai_category_accurate": True,
        },
        {
            "ticket_code": "SD-1008",
            "customer_name": "Carolina Méndez",
            "customer_email": "caro.mendez@estudio.ar",
            "subject": "Excelente atención en mi compra anterior",
            "message": "Solo quería felicitarlos porque el envío llegó en 48 horas impecable y el empaque fue excelente. ¡Gracias!",
            "channel": "Formulario Web",
            "category": "Atención General",
            "priority": "Baja",
            "sentiment": "Positivo",
            "department": "Atención al Cliente",
            "summary": "Felicitación del cliente por la rapidez y calidad de entrega.",
            "suggested_reply": (
                "Hola Carolina,\n\n¡Muchas gracias por tomarte el tiempo de escribirnos! Nos alegra muchísimo saber que tu pedido llegó rápido "
                "y en excelentes condiciones. Compartiremos tu mensaje con el equipo de logística.\n\n¡Un abrazo!\nEquipo de Soporte — SmartDesk"
            ),
            "rag_sources": [],
            "ai_provider": "gemini (gemini-3.5-flash-lite)",
            "ai_confidence": 0.99,
            "sla_hours": 24,
            "hours_ago": 30,
            "alert_triggered": False,
            "n8n_status": "not_required",
            "status": "Aprobado y enviado",
            "human_action": "approved",
            "final_reply": (
                "Hola Carolina,\n\n¡Muchas gracias por tomarte el tiempo de escribirnos! Nos alegra muchísimo saber que tu pedido llegó rápido "
                "y en excelentes condiciones. Compartiremos tu mensaje con el equipo de logística.\n\n¡Un abrazo!\nEquipo de Soporte — SmartDesk"
            ),
            "ai_category_accurate": True,
        },
        {
            "ticket_code": "SD-1009",
            "customer_name": "Andrés Acosta",
            "customer_email": "aacosta@finanzas.com",
            "subject": "No puedo restablecer mi contraseña",
            "message": "Hago clic en olvidé mi contraseña pero nunca me llega el mail de recuperación, revisé spam y nada.",
            "channel": "Formulario Web",
            "category": "Soporte Técnico",
            "priority": "Media",
            "sentiment": "Insatisfacción",
            "department": "Soporte Técnico",
            "summary": "Usuario no recibe correo de recuperación de contraseña.",
            "suggested_reply": (
                "Hola Andrés,\n\nLamentamos el inconveniente con el acceso. Ya verificamos el servicio de correos transaccionales y te generamos "
                "un enlace manual de restablecimiento válido por 1 hora. De acuerdo con nuestro SLA de Soporte Técnico, seguimos atentos hasta confirmar que ingreses.\n\n"
                "Saludos,\nEquipo de Soporte — SmartDesk"
            ),
            "rag_sources": ["SLA de Soporte Técnico e Incidentes"],
            "ai_provider": "gemini (gemini-3.5-flash-lite)",
            "ai_confidence": 0.92,
            "sla_hours": 12,
            "hours_ago": 35,
            "alert_triggered": False,
            "n8n_status": "not_required",
            "status": "Aprobado y enviado",
            "human_action": "approved",
            "final_reply": (
                "Hola Andrés,\n\nLamentamos el inconveniente con el acceso. Ya verificamos el servicio de correos transaccionales y te generamos "
                "un enlace manual de restablecimiento válido por 1 hora.\n\nSaludos,\nEquipo de Soporte — SmartDesk"
            ),
            "ai_category_accurate": True,
        },
        {
            "ticket_code": "SD-1010",
            "customer_name": "Paula Benítez",
            "customer_email": "pbenitez@retail.com",
            "subject": "Duda sobre horarios de retiro en sucursal",
            "message": "Hola, quisiera saber si puedo pasar a retirar un pedido el sábado por la mañana en la sucursal centro.",
            "channel": "WhatsApp",
            "category": "Logística",
            "priority": "Baja",
            "sentiment": "Neutral",
            "department": "Atención al Cliente",
            "summary": "Consulta informativa sobre horarios de retiro en sucursal los sábados.",
            "suggested_reply": (
                "Hola Paula,\n\nGracias por consultarnos. Podés retirar tu pedido en sucursal centro los sábados de 9:30 a 13:30 hs "
                "presentando tu DNI y número de orden.\n\nSaludos,\nEquipo de Soporte — SmartDesk"
            ),
            "rag_sources": ["Política de Envíos y Demoras Logísticas"],
            "ai_provider": "gemini (gemini-3.5-flash-lite)",
            "ai_confidence": 0.87,
            "sla_hours": 24,
            "hours_ago": 42,
            "alert_triggered": False,
            "n8n_status": "not_required",
            "status": "Descartado",
            "human_action": "rejected",
            "final_reply": "Hola Paula, este sábado la sucursal centro permanecerá cerrada por inventario; te esperamos el lunes de 9 a 18 hs.",
            "ai_category_accurate": False,
        },
    ]

    for item in sample_tickets:
        created_at = now - timedelta(hours=item["hours_ago"])
        sla_due_at = created_at + timedelta(hours=item["sla_hours"])
        reviewed_at = (
            created_at + timedelta(minutes=35)
            if item["human_action"] is not None
            else None
        )
        ticket = Ticket(
            ticket_code=item["ticket_code"],
            customer_name=item["customer_name"],
            customer_email=item["customer_email"],
            subject=item["subject"],
            message=item["message"],
            channel=item["channel"],
            category=item["category"],
            priority=item["priority"],
            sentiment=item["sentiment"],
            department=item["department"],
            summary=item["summary"],
            suggested_reply=item["suggested_reply"],
            rag_sources=json.dumps(item["rag_sources"], ensure_ascii=False),
            ai_provider=item["ai_provider"],
            ai_confidence=item["ai_confidence"],
            sla_hours=item["sla_hours"],
            sla_due_at=sla_due_at,
            alert_triggered=item["alert_triggered"],
            n8n_status=item["n8n_status"],
            status=item["status"],
            human_action=item["human_action"],
            final_reply=item["final_reply"],
            reviewed_by="Agente Demo" if reviewed_at else None,
            reviewed_at=reviewed_at,
            ai_category_accurate=item["ai_category_accurate"],
            created_at=created_at,
        )
        db.add(ticket)
        db.flush()

        if ticket.alert_triggered:
            db.add(
                AlertLog(
                    ticket_id=ticket.id,
                    ticket_code=ticket.ticket_code,
                    severity="CRÍTICO" if ticket.sentiment == "Enojo / Crítico" else "ALTA",
                    reason=f"Prioridad {ticket.priority} · Sentimiento: {ticket.sentiment} (SLA {ticket.sla_hours}h)",
                    channel="n8n -> Slack / Discord",
                    delivery_status="sent",
                    created_at=created_at,
                )
            )

    db.commit()
