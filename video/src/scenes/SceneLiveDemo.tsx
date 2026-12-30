import React from 'react';
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { COLORS, FONT_MONO, FONT_SANS } from '../theme';

const CUSTOMER_TEXT =
  'Realicé una compra hace cinco días y todavía no recibí mi pedido. El número de seguimiento no se actualiza.';

export const SceneLiveDemo: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const exitOpacity = interpolate(frame, [192, 210], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Typewriter effect for customer inquiry
  const charsShown = Math.floor(
    interpolate(frame, [10, 75], [0, CUSTOMER_TEXT.length], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    })
  );

  const resultAppear = spring({
    frame: frame - 80,
    fps,
    config: { damping: 14, stiffness: 100 },
  });

  const ragAppear = spring({
    frame: frame - 102,
    fps,
    config: { damping: 14 },
  });

  const draftAppear = spring({
    frame: frame - 122,
    fps,
    config: { damping: 14 },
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
          02 / CASO PRÁCTICO EN VIVO + MINI-RAG
        </div>
        <h2
          style={{
            fontSize: 52,
            fontWeight: 800,
            letterSpacing: '-0.025em',
            margin: 0,
          }}
        >
          Clasificación semántica + borrador basado en políticas reales
        </h2>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1.15fr',
          gap: 36,
          flex: 1,
        }}
      >
        {/* Left: Customer Input Card */}
        <div
          style={{
            backgroundColor: COLORS.surface,
            border: `1px solid ${COLORS.line}`,
            borderRadius: 22,
            padding: 36,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            boxShadow: '0 4px 14px rgba(20,20,19,0.04)',
          }}
        >
          <div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                borderBottom: `1px solid ${COLORS.line}`,
                paddingBottom: 18,
                marginBottom: 24,
              }}
            >
              <span style={{ fontSize: 22, fontWeight: 700 }}>
                Portal de Consultas
              </span>
              <span
                style={{
                  fontFamily: FONT_MONO,
                  fontSize: 14,
                  color: COLORS.inkMuted,
                }}
              >
                Formulario Web
              </span>
            </div>

            <div style={{ marginBottom: 20 }}>
              <div
                style={{
                  fontSize: 14,
                  fontWeight: 600,
                  color: COLORS.inkMuted,
                  marginBottom: 6,
                }}
              >
                CLIENTE
              </div>
              <div style={{ fontSize: 22, fontWeight: 700 }}>
                Martín Gómez ·{' '}
                <span style={{ fontWeight: 400, color: COLORS.inkSecondary }}>
                  martin.gomez@correo.com
                </span>
              </div>
            </div>

            <div style={{ marginBottom: 20 }}>
              <div
                style={{
                  fontSize: 14,
                  fontWeight: 600,
                  color: COLORS.inkMuted,
                  marginBottom: 6,
                }}
              >
                ASUNTO
              </div>
              <div style={{ fontSize: 22, fontWeight: 600 }}>
                Demora en la entrega de mi pedido #4821
              </div>
            </div>

            <div>
              <div
                style={{
                  fontSize: 14,
                  fontWeight: 600,
                  color: COLORS.inkMuted,
                  marginBottom: 10,
                }}
              >
                MENSAJE
              </div>
              <div
                style={{
                  backgroundColor: COLORS.subtle,
                  border: `1px solid ${COLORS.line}`,
                  borderRadius: 14,
                  padding: 22,
                  fontSize: 22,
                  lineHeight: 1.5,
                  minHeight: 170,
                  color: COLORS.ink,
                }}
              >
                {CUSTOMER_TEXT.slice(0, charsShown)}
                {charsShown < CUSTOMER_TEXT.length && (
                  <span style={{ color: COLORS.accent }}>|</span>
                )}
              </div>
            </div>
          </div>

          <div
            style={{
              backgroundColor: COLORS.accent,
              color: '#FFFFFF',
              borderRadius: 14,
              padding: '16px 24px',
              textAlign: 'center',
              fontSize: 20,
              fontWeight: 700,
            }}
          >
            {frame < 78 ? 'Escribiendo consulta…' : '✓ Procesado por KairoDesk'}
          </div>
        </div>

        {/* Right: Live AI + RAG Output */}
        <div
          style={{
            backgroundColor: COLORS.surface,
            border: `2px solid ${COLORS.accentLine}`,
            borderRadius: 22,
            padding: 36,
            display: 'flex',
            flexDirection: 'column',
            gap: 20,
            opacity: resultAppear,
            transform: `translateY(${interpolate(resultAppear, [0, 1], [28, 0])}px)`,
            boxShadow: '0 10px 28px rgba(15, 110, 86, 0.08)',
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              borderBottom: `1px solid ${COLORS.line}`,
              paddingBottom: 16,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <span
                style={{
                  fontFamily: FONT_MONO,
                  fontSize: 18,
                  fontWeight: 700,
                  backgroundColor: COLORS.rail,
                  color: '#F5F4F0',
                  padding: '6px 12px',
                  borderRadius: 8,
                }}
              >
                SD-1011
              </span>
              <span style={{ fontSize: 20, fontWeight: 700 }}>
                Análisis Automático
              </span>
            </div>
            <span
              style={{
                fontFamily: FONT_MONO,
                fontSize: 15,
                color: COLORS.accentInk,
                backgroundColor: COLORS.accentSoft,
                padding: '6px 12px',
                borderRadius: 8,
                fontWeight: 600,
              }}
            >
              gemini-3.5-flash-lite · 95% conf.
            </span>
          </div>

          {/* Classification pills */}
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            {[
              { label: 'Categoría: Logística', bg: COLORS.accentSoft, color: COLORS.accentInk, border: COLORS.accentLine },
              { label: 'Prioridad: Media · SLA 12h', bg: COLORS.amberSoft, color: COLORS.amber, border: COLORS.amberLine },
              { label: 'Sentimiento: Insatisfacción', bg: COLORS.roseSoft, color: COLORS.rose, border: COLORS.roseLine },
              { label: 'Depto: Atención al Cliente', bg: COLORS.subtle, color: COLORS.ink, border: COLORS.line },
            ].map((pill) => (
              <span
                key={pill.label}
                style={{
                  backgroundColor: pill.bg,
                  color: pill.color,
                  border: `1px solid ${pill.border}`,
                  borderRadius: 10,
                  padding: '8px 14px',
                  fontSize: 16,
                  fontWeight: 600,
                }}
              >
                {pill.label}
              </span>
            ))}
          </div>

          {/* Mini-RAG Citation */}
          <div
            style={{
              opacity: ragAppear,
              transform: `translateY(${interpolate(ragAppear, [0, 1], [14, 0])}px)`,
              backgroundColor: COLORS.accentSoft,
              border: `1px solid ${COLORS.accentLine}`,
              borderRadius: 14,
              padding: '14px 18px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <div>
              <div
                style={{
                  fontFamily: FONT_MONO,
                  fontSize: 12,
                  fontWeight: 700,
                  color: COLORS.accentInk,
                  textTransform: 'uppercase',
                  letterSpacing: '0.08em',
                }}
              >
                BASE DE CONOCIMIENTO (MINI-RAG) CITADA
              </div>
              <div style={{ fontSize: 18, fontWeight: 700, color: COLORS.ink, marginTop: 4 }}>
                Política de Envíos y Demoras Logísticas
              </div>
            </div>
            <span
              style={{
                fontFamily: FONT_MONO,
                fontSize: 13,
                color: COLORS.accentInk,
                backgroundColor: COLORS.surface,
                padding: '6px 12px',
                borderRadius: 8,
                border: `1px solid ${COLORS.accentLine}`,
              }}
            >
              Regla: +5 días → Escalar + 10% OFF
            </span>
          </div>

          {/* Suggested Draft */}
          <div
            style={{
              opacity: draftAppear,
              transform: `translateY(${interpolate(draftAppear, [0, 1], [14, 0])}px)`,
              backgroundColor: COLORS.subtle,
              border: `1px solid ${COLORS.line}`,
              borderRadius: 14,
              padding: 20,
              flex: 1,
            }}
          >
            <div
              style={{
                fontFamily: FONT_MONO,
                fontSize: 12,
                fontWeight: 700,
                color: COLORS.inkMuted,
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
                marginBottom: 8,
              }}
            >
              BORRADOR SUGERIDO (PENDIENTE DE REVISIÓN HUMANA)
            </div>
            <p
              style={{
                fontSize: 18,
                lineHeight: 1.55,
                color: COLORS.ink,
                margin: 0,
              }}
            >
              Hola Martín, lamentamos la demora con tu pedido #4821. Según nuestra{' '}
              <strong>Política de Envíos</strong>, al cumplirse 5 días hábiles ya escalamos el caso al operador postal y te otorgamos un cupón del 10% para tu próxima compra.
              <br />
              <span style={{ color: COLORS.inkSecondary }}>
                — Equipo de Soporte · KairoDesk
              </span>
            </p>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
