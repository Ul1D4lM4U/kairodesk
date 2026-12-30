import React from 'react';
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { COLORS, FONT_MONO, FONT_SANS } from '../theme';

const NODES = [
  {
    step: '01',
    title: 'Ingesta Omnicanal',
    sub: 'Portal React o Webhook n8n',
    tag: 'Web · Email · WhatsApp',
  },
  {
    step: '02',
    title: 'FastAPI + Guardrail',
    sub: 'Validación & OWASP LLM01',
    tag: 'Rate Limit · Sanitización',
  },
  {
    step: '03',
    title: 'Mini-RAG Políticas',
    sub: 'Recuperación de contexto',
    tag: 'Envíos · Cobros · SLA',
  },
  {
    step: '04',
    title: 'Google Gemini AI',
    sub: 'Failover multimodelo',
    tag: 'Categoría · Borrador JSON',
  },
  {
    step: '05',
    title: 'MySQL + n8n + Humano',
    sub: 'Alertas SLA y aprobación',
    tag: 'Slack · KPIs en vivo',
  },
];

export const SceneArchitecture: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const headerOpacity = interpolate(frame, [0, 18], [0, 1], {
    extrapolateRight: 'clamp',
  });
  const exitOpacity = interpolate(frame, [162, 180], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Highlight travels across the 5 nodes
  const activeIndex = Math.min(
    NODES.length - 1,
    Math.floor(interpolate(frame, [20, 145], [0, 5], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }))
  );

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.canvas,
        fontFamily: FONT_SANS,
        color: COLORS.ink,
        padding: '84px 96px',
        justifyContent: 'space-between',
        opacity: exitOpacity,
      }}
    >
      {/* Header */}
      <div style={{ opacity: headerOpacity }}>
        <div
          style={{
            fontFamily: FONT_MONO,
            fontSize: 16,
            fontWeight: 600,
            color: COLORS.accentInk,
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
            marginBottom: 12,
          }}
        >
          01 / ARQUITECTURA END-TO-END
        </div>
        <h2
          style={{
            fontSize: 58,
            fontWeight: 800,
            letterSpacing: '-0.025em',
            margin: 0,
            lineHeight: 1.1,
          }}
        >
          De una consulta cruda a una respuesta verificada en segundos
        </h2>
      </div>

      {/* Horizontal 5-node pipeline */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 18,
          marginTop: 20,
        }}
      >
        {NODES.map((node, i) => {
          const appear = spring({
            frame: frame - 12 - i * 10,
            fps,
            config: { damping: 14, stiffness: 110 },
          });
          const isActive = i === activeIndex;
          const isPassed = i < activeIndex;

          return (
            <React.Fragment key={node.step}>
              <div
                style={{
                  flex: 1,
                  backgroundColor: isActive ? COLORS.accentSoft : COLORS.surface,
                  border: `2px solid ${
                    isActive
                      ? COLORS.accent
                      : isPassed
                        ? COLORS.accentLine
                        : COLORS.line
                  }`,
                  borderRadius: 20,
                  padding: '28px 24px',
                  transform: `translateY(${interpolate(appear, [0, 1], [36, 0])}px) scale(${isActive ? 1.03 : 1})`,
                  opacity: appear,
                  boxShadow: isActive
                    ? '0 14px 30px rgba(15, 110, 86, 0.12)'
                    : '0 2px 6px rgba(20, 20, 19, 0.04)',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: 20,
                  }}
                >
                  <span
                    style={{
                      fontFamily: FONT_MONO,
                      fontSize: 15,
                      fontWeight: 700,
                      color: isActive ? '#FFFFFF' : COLORS.accentInk,
                      backgroundColor: isActive ? COLORS.accent : COLORS.accentSoft,
                      padding: '5px 11px',
                      borderRadius: 8,
                    }}
                  >
                    {node.step}
                  </span>
                  <span
                    style={{
                      width: 10,
                      height: 10,
                      borderRadius: 99,
                      backgroundColor:
                        isActive || isPassed ? COLORS.accent : COLORS.lineStrong,
                    }}
                  />
                </div>

                <div
                  style={{
                    fontSize: 24,
                    fontWeight: 700,
                    letterSpacing: '-0.015em',
                    marginBottom: 8,
                    color: COLORS.ink,
                  }}
                >
                  {node.title}
                </div>
                <div
                  style={{
                    fontSize: 17,
                    color: COLORS.inkSecondary,
                    lineHeight: 1.4,
                    marginBottom: 20,
                  }}
                >
                  {node.sub}
                </div>
                <div
                  style={{
                    fontFamily: FONT_MONO,
                    fontSize: 13,
                    color: COLORS.inkMuted,
                    borderTop: `1px solid ${COLORS.line}`,
                    paddingTop: 12,
                  }}
                >
                  {node.tag}
                </div>
              </div>

              {i < NODES.length - 1 && (
                <div
                  style={{
                    width: 28,
                    height: 3,
                    borderRadius: 2,
                    backgroundColor: isPassed ? COLORS.accent : COLORS.lineStrong,
                    flexShrink: 0,
                  }}
                />
              )}
            </React.Fragment>
          );
        })}
      </div>

      {/* Footer note */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          borderTop: `1px solid ${COLORS.line}`,
          paddingTop: 24,
          fontSize: 19,
          color: COLORS.inkSecondary,
        }}
      >
        <span>
          Cada paso es desacoplado, auditable y listo para ejecutarse con un solo comando.
        </span>
        <span
          style={{
            fontFamily: FONT_MONO,
            fontSize: 16,
            color: COLORS.accentInk,
            backgroundColor: COLORS.accentSoft,
            border: `1px solid ${COLORS.accentLine}`,
            padding: '8px 16px',
            borderRadius: 10,
            fontWeight: 600,
          }}
        >
          docker compose up --build
        </span>
      </div>
    </AbsoluteFill>
  );
};
