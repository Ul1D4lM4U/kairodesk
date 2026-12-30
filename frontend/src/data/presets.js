export const DEMO_PRESETS = [
  {
    id: 'logistics-5days',
    label: 'Pedido demorado (5 días)',
    badge: 'Ejemplo clásico',
    customer_name: 'Julián Navarro',
    customer_email: 'julian.navarro@gmail.com',
    subject: 'Demora en la entrega de mi pedido #4821',
    message:
      'Realicé una compra hace cinco días y todavía no recibí mi pedido. Necesito saber en qué estado está el envío.',
    channel: 'Formulario Web',
  },
  {
    id: 'billing-urgent',
    label: 'Cobro duplicado (Urgente)',
    badge: 'Dispara alerta SLA',
    customer_name: 'Mariana Torres',
    customer_email: 'mariana.torres@empresa.com',
    subject: '¡Cobro duplicado en mi tarjeta de crédito!',
    message:
      'Es inaceptable, me cobraron duplicado el abono mensual en la tarjeta hoy mismo. Exijo el reintegro inmediato o voy a hacer el desconocimiento en el banco.',
    channel: 'Formulario Web',
  },
  {
    id: 'tech-error',
    label: 'Error técnico bloqueante',
    badge: 'Soporte Técnico',
    customer_name: 'Santiago Vega',
    customer_email: 'svega@fintech.io',
    subject: 'No funciona el login ni la API en producción',
    message:
      'Nuestro equipo corporativo está bloqueado: al intentar ingresar al panel aparece error de acceso y nuestra integración de API está caída. Es urgente.',
    channel: 'n8n Webhook',
  },
  {
    id: 'returns-warranty',
    label: 'Cambio por producto dañado',
    badge: 'Devoluciones',
    customer_name: 'Camila Herrera',
    customer_email: 'camila.herrera@mail.com',
    subject: 'Producto llegó roto, quiero hacer devolución',
    message:
      'Hola, hoy recibí mi compra pero la caja llegó golpeada y el monitor tiene una línea en la pantalla. Quisiera gestionar la garantía o el cambio.',
    channel: 'Email',
  },
  {
    id: 'sales-b2b',
    label: 'Cotización Enterprise B2B',
    badge: 'Oportunidad Ventas',
    customer_name: 'Roberto Díaz',
    customer_email: 'rdiaz@corp-sur.com',
    subject: 'Presupuesto para 18 licencias corporativas',
    message:
      'Buenas tardes! Estamos evaluando implementar la herramienta para 18 personas con facturación anual e integración con n8n. ¿Podrían enviarnos una cotización?',
    channel: 'Formulario Web',
  },
]
