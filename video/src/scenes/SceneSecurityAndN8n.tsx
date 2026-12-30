import React from 'react';
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { COLORS, FONT_MONO, FONT_SANS } from '../theme';

export const SceneSecurityAndN8n: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const leftCard = spring({ frame: frame - 8, fps, config: { damping: 14 } });
  const rightCard = spring({ frame: frame - 24, fps, config: { damping: 14 } });
  const alertPulse = spring({ frame: frame - 55, fps, config: { damping: 12 } });
  const exitOpacity = interpolate(frame, [162, 180], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.canvas,
        fontFamily: FONT_SANS,
        color: COLORS.ink,
        padding: '72px 96px',
        opacity: exitOpacity,
      }}
    >
      <div style={{ marginBottom: 34 }}>
        <div
          style={{
            fontFamily: FONT_MONO,
            fontSize: 16,
            fontWeight: 600,
            color: COLORS.accentInk,
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
            marginBottom: 10,
          }}
        >
          03 / SEGURIDAD OWASP LLM01 &amp; AUTOMATIZACIÓN N8N
        </div>
        <h2
          style={{
            fontSize: 52,
            fontWeight: 800,
            letterSpacing: '-0.025em',
            margin: 0,
          }}
        >
          Blindado contra Prompt Injection y listo para escalar urgencias
        </h2>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 36,
          flex: 1,
        }}
      >
        {/* Left: OWASP LLM01 */}
        <div
          style={{
            backgroundColor: COLORS.surface,
            border: `1px solid ${COLORS.line}`,
            borderTop: `4px solid ${COLORS.rose}`,
            borderRadius: 22,
            padding: 36,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            opacity: leftCard,
            transform: `translateY(${interpolate(leftCard, [0, 1], [28, 0])}px)`,
            boxShadow: '0 6px 20px rgba(20,20,19,0.05)',
          }}
        >
          <div>
            <div
              style={{
                fontFamily: FONT_MONO,
                fontSize: 13,
                fontWeight: 700,
                color: COLORS.rose,
                textTransform: 'uppercase',
                letterSpacing: '0.1em',
                marginBottom: 10,
              }}
            >
              DEFENSA EN PROFUNDIDAD · OWASP LLM01
            </div>
            <h3 style={{ fontSize: 30, fontWeight: 800, margin: '0 0 22px 0' }}>
              Protección contra Prompt Injection
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {[
                ['systemInstruction separado', 'Reglas inmutables aisladas de los datos del cliente.'],
                ['Delimitadores XML escapados', '<consulta_cliente> sanitizado contra cierres falsos.'],
                ['Detector ES/EN + Output Guard', 'Bloquea fugas de prompt, HTML peligroso y cupones 100%.'],
                ['Rate Limiting & Headers HTTP', 'Protección por IP + X-Admin-Key en Base de Conocimiento.'],
              ].map(([title, desc]) => (
                <div
                  key={title}
                  style={{
                    backgroundColor: COLORS.subtle,
                    border: `1px solid ${COLORS.line}`,
                    borderRadius: 12,
                    padding: '14px 18px',
                  }}
                >
                  <div style={{ fontSize: 18, fontWeight: 700, color: COLORS.ink }}>
                    ✓ {title}
                  </div>
                  <div style={{ fontSize: 15, color: COLORS.inkSecondary, marginTop: 4 }}>
                    {desc}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div
            style={{
              marginTop: 22,
              backgroundColor: COLORS.roseSoft,
              border: `1px solid ${COLORS.roseLine}`,
              borderLeft: `4px solid ${COLORS.rose}`,
              borderRadius: 12,
              padding: '14px 18px',
              transform: `scale(${interpolate(alertPulse, [0, 1], [0.96, 1])})`,
              opacity: alertPulse,
            }}
          >
            <div
              style={{
                fontFamily: FONT_MONO,
                fontSize: 13,
                fontWeight: 700,
                color: COLORS.rose,
              }}
            >
              ALERTA SEGURIDAD · TICKET MARCADO PARA REVISIÓN HUMANA
            </div>
            <div style={{ fontSize: 15, color: COLORS.ink, marginTop: 4 }}>
              Intento de anulación detectado → borrador neutralizado automáticamente.
            </div>
          </div>
        </div>

        {/* Right: n8n SLA Escalation */}
        <div
          style={{
            backgroundColor: COLORS.surface,
            border: `1px solid ${COLORS.line}`,
            borderTop: `4px solid ${COLORS.accent}`,
            borderRadius: 22,
            padding: 36,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            opacity: rightCard,
            transform: `translateY(${interpolate(rightCard, [0, 1], [28, 0])}px)`,
            boxShadow: '0 6px 20px rgba(20,20,19,0.05)',
          }}
        >
          <div>
            <div
              style={{
                fontFamily: FONT_MONO,
                fontSize: 13,
                fontWeight: 700,
                color: COLORS.accentInk,
                textTransform: 'uppercase',
                letterSpacing: '0.1em',
                marginBottom: 10,
              }}
            >
              WORKFLOWS VERSIONADOS · /N8N/*.JSON
            </div>
            <h3 style={{ fontSize: 30, fontWeight: 800, margin: '0 0 22px 0' }}>
              Alertas SLA Automáticas con n8n
            </h3>

            {/* Mini n8n flow visual */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {[
                {
                  badge: 'TRIGGER',
                  name: 'Webhook KairoDesk Ticket',
                  desc: 'Recibe cada ticket clasificado por FastAPI en tiempo real.',
                  active: true,
                },
                {
                  badge: 'IF NODE',
                  name: '¿Prioridad Alta o Enojo / Crítico?',
                  desc: 'Evalúa SLA de 2 horas y nivel de fricción del cliente.',
                  active: true,
                },
                {
                  badge: 'ESCALATE',
                  name: 'Alerta Instantánea → Slack / Discord',
                  desc: 'Envía código SD-1002, departamento, SLA y resumen ejecutivo.',
                  active: true,
                },
              ].map((step) => (
                <div
                  key={step.name}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 18,
                    backgroundColor: COLORS.accentSoft,
                    border: `1px solid ${COLORS.accentLine}`,
                    borderRadius: 14,
                    padding: '16px 20px',
                  }}
                >
                  <span
                    style={{
                      fontFamily: FONT_MONO,
                      fontSize: 12,
                      fontWeight: 700,
                      color: '#FFFFFF',
                      backgroundColor: COLORS.accent,
                      padding: '6px 10px',
                      borderRadius: 8,
                      minWidth: 86,
                      textAlign: 'center',
                    }}
                  >
                    {step.badge}
                  </span>
                  <div>
                    <div style={{ fontSize: 18, fontWeight: 700, color: COLORS.ink }}>
                      {step.name}
                    </div>
                    <div style={{ fontSize: 15, color: COLORS.inkSecondary, marginTop: 3 }}>
                      {step.desc}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div
            style={{
              marginTop: 22,
              backgroundColor: COLORS.rail,
              color: '#F5F4F0',
              borderRadius: 12,
              padding: '16px 20px',
              fontFamily: FONT_MONO,
              fontSize: 14,
              lineHeight: 1.5,
              opacity: alertPulse,
            }}
          >
            <span style={{ color: COLORS.accentBright }}>POST /webhook/smartdesk-alert</span>
            <br />
            SD-1002 · Facturación · Prioridad Alta · SLA 2h →{' '}
            <span style={{ color: '#6EE7B7' }}>200 alert_dispatched</span>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
