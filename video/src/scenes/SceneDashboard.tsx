import React from 'react';
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { COLORS, FONT_MONO, FONT_SANS } from '../theme';

const BARS = [
  { label: 'Logística', value: 88, count: 14 },
  { label: 'Facturación', value: 68, count: 11 },
  { label: 'Soporte Téc.', value: 56, count: 9 },
  { label: 'Devoluciones', value: 44, count: 7 },
  { label: 'Ventas B2B', value: 36, count: 6 },
];

export const SceneDashboard: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const exitOpacity = interpolate(frame, [162, 180], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const countProgress = interpolate(frame, [8, 55], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const kpis = [
    {
      label: 'PRECISIÓN IA',
      value: `${Math.round(95 * countProgress)}%`,
      sub: 'Clasificación validada por agentes',
    },
    {
      label: 'ADOPCIÓN SIN CAMBIOS',
      value: `${(68.5 * countProgress).toFixed(1)}%`,
      sub: '87.5% respuestas asistidas por IA',
    },
    {
      label: 'CUMPLIMIENTO SLA',
      value: `${Math.round(100 * countProgress)}%`,
      sub: 'Alta 2h · Media 12h · Baja 24h',
    },
    {
      label: 'TESTS AUTOMATIZADOS',
      value: `${Math.round(7 * countProgress)}/7`,
      sub: 'Pytest API + OWASP LLM01',
    },
  ];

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
      <div style={{ marginBottom: 32 }}>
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
          04 / HUMAN-IN-THE-LOOP &amp; PANEL DE ESTADÍSTICAS
        </div>
        <h2
          style={{
            fontSize: 52,
            fontWeight: 800,
            letterSpacing: '-0.025em',
            margin: 0,
          }}
        >
          Control humano total y métricas reales de impacto de IA
        </h2>
      </div>

      {/* 4 KPI Cards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: 24,
          marginBottom: 32,
        }}
      >
        {kpis.map((kpi, idx) => {
          const cardSpring = spring({
            frame: frame - 4 - idx * 6,
            fps,
            config: { damping: 14 },
          });
          return (
            <div
              key={kpi.label}
              style={{
                backgroundColor: COLORS.surface,
                border: `1px solid ${COLORS.line}`,
                borderRadius: 18,
                padding: '26px 28px',
                transform: `translateY(${interpolate(cardSpring, [0, 1], [22, 0])}px)`,
                opacity: cardSpring,
                boxShadow: '0 2px 8px rgba(20,20,19,0.04)',
              }}
            >
              <div
                style={{
                  fontFamily: FONT_MONO,
                  fontSize: 13,
                  fontWeight: 600,
                  color: COLORS.inkMuted,
                  letterSpacing: '0.08em',
                }}
              >
                {kpi.label}
              </div>
              <div
                style={{
                  fontFamily: FONT_MONO,
                  fontSize: 54,
                  fontWeight: 700,
                  color: COLORS.accent,
                  marginTop: 10,
                  fontVariantNumeric: 'tabular-nums',
                }}
              >
                {kpi.value}
              </div>
              <div
                style={{
                  fontSize: 15,
                  color: COLORS.inkSecondary,
                  marginTop: 8,
                }}
              >
                {kpi.sub}
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom 2 columns: Animated Bar Chart + Human-in-the-Loop Controls */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1.25fr 1fr',
          gap: 32,
          flex: 1,
        }}
      >
        {/* Chart */}
        <div
          style={{
            backgroundColor: COLORS.surface,
            border: `1px solid ${COLORS.line}`,
            borderRadius: 20,
            padding: 32,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          <div>
            <div style={{ fontSize: 22, fontWeight: 700 }}>
              Consultas por Categoría
            </div>
            <div style={{ fontSize: 15, color: COLORS.inkMuted, marginTop: 4 }}>
              Clasificación automática con Gemini + Mini-RAG
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'flex-end',
              justifyContent: 'space-between',
              gap: 24,
              height: 240,
              paddingTop: 24,
              borderBottom: `1px solid ${COLORS.line}`,
            }}
          >
            {BARS.map((bar, i) => {
              const barGrow = spring({
                frame: frame - 26 - i * 6,
                fps,
                config: { damping: 14, stiffness: 90 },
              });
              return (
                <div
                  key={bar.label}
                  style={{
                    flex: 1,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    height: '100%',
                    justifyContent: 'flex-end',
                  }}
                >
                  <span
                    style={{
                      fontFamily: FONT_MONO,
                      fontSize: 15,
                      fontWeight: 700,
                      color: COLORS.accentInk,
                      marginBottom: 8,
                      opacity: barGrow,
                    }}
                  >
                    {bar.count}
                  </span>
                  <div
                    style={{
                      width: '72%',
                      height: `${bar.value * barGrow}%`,
                      backgroundColor: COLORS.accent,
                      borderRadius: '10px 10px 0 0',
                    }}
                  />
                </div>
              );
            })}
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              marginTop: 12,
              fontSize: 15,
              fontWeight: 600,
              color: COLORS.inkSecondary,
            }}
          >
            {BARS.map((bar) => (
              <span key={bar.label} style={{ flex: 1, textAlign: 'center' }}>
                {bar.label}
              </span>
            ))}
          </div>
        </div>

        {/* Human-in-the-loop Decision Box */}
        <div
          style={{
            backgroundColor: COLORS.surface,
            border: `1px solid ${COLORS.line}`,
            borderRadius: 20,
            padding: 32,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          <div>
            <div style={{ fontSize: 22, fontWeight: 700 }}>
              Flujo Human-in-the-Loop
            </div>
            <div style={{ fontSize: 15, color: COLORS.inkSecondary, marginTop: 6, lineHeight: 1.5 }}>
              Ninguna respuesta sale sin revisión. Cada decisión del agente retroalimenta la métrica de adopción IA.
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginTop: 20 }}>
            <div
              style={{
                backgroundColor: COLORS.accent,
                color: '#FFFFFF',
                borderRadius: 12,
                padding: '16px 20px',
                fontSize: 18,
                fontWeight: 700,
                display: 'flex',
                justifyContent: 'space-between',
              }}
            >
              <span>✓ Aprobar sin cambios</span>
              <span style={{ fontFamily: FONT_MONO }}>+Adopción IA</span>
            </div>
            <div
              style={{
                backgroundColor: COLORS.skySoft,
                color: COLORS.sky,
                border: '1px solid #BAE6FD',
                borderRadius: 12,
                padding: '16px 20px',
                fontSize: 18,
                fontWeight: 700,
                display: 'flex',
                justifyContent: 'space-between',
              }}
            >
              <span>✎ Editar y enviar</span>
              <span style={{ fontFamily: FONT_MONO }}>Asistido</span>
            </div>
            <div
              style={{
                backgroundColor: COLORS.subtle,
                color: COLORS.inkSecondary,
                border: `1px solid ${COLORS.line}`,
                borderRadius: 12,
                padding: '16px 20px',
                fontSize: 18,
                fontWeight: 600,
                display: 'flex',
                justifyContent: 'space-between',
              }}
            >
              <span>✕ Descartar borrador</span>
              <span style={{ fontFamily: FONT_MONO }}>Feedback</span>
            </div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
