import React from 'react';
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { COLORS, FONT_MONO, FONT_SANS, KairoLogoSVG } from '../theme';

const STACK = [
  ['React 19 + Tailwind v4', 'Interfaz editorial + Recharts'],
  ['Python + FastAPI', 'API REST + OWASP LLM01 + RAG'],
  ['Google Gemini AI', 'Failover multimodelo + Demo Fallback'],
  ['MySQL 8.4 + SQLAlchemy', 'Persistencia + Seed automático'],
  ['n8n Workflows', 'Alertas SLA & Ingesta Omnicanal'],
  ['Docker Compose', 'Stack completo en 1 comando'],
];

export const SceneOutro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const logoSpring = spring({ frame, fps, config: { damping: 14 } });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.rail,
        fontFamily: FONT_SANS,
        color: '#F5F4F0',
        padding: '84px 110px',
        justifyContent: 'space-between',
      }}
    >
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage:
            'radial-gradient(rgba(230, 227, 220, 0.1) 1px, transparent 1px)',
          backgroundSize: '36px 36px',
        }}
      />

      {/* Top brand */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          zIndex: 1,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 20,
            transform: `scale(${logoSpring})`,
            transformOrigin: 'left center',
          }}
        >
          <KairoLogoSVG size={64} />
          <div>
            <div style={{ fontSize: 38, fontWeight: 800, letterSpacing: '-0.02em' }}>
              KairoDesk
            </div>
            <div style={{ fontSize: 18, color: '#A8A49B' }}>
              Stack Tecnológico Completo
            </div>
          </div>
        </div>

        <div
          style={{
            fontFamily: FONT_MONO,
            fontSize: 16,
            color: COLORS.accentBright,
            border: `1px solid ${COLORS.railLine}`,
            backgroundColor: COLORS.railElevated,
            padding: '10px 18px',
            borderRadius: 12,
          }}
        >
          100% Open Source · Ready for Production
        </div>
      </div>

      {/* 3x2 Stack Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: 24,
          zIndex: 1,
        }}
      >
        {STACK.map(([tech, desc], i) => {
          const itemSpring = spring({
            frame: frame - 10 - i * 6,
            fps,
            config: { damping: 14 },
          });
          return (
            <div
              key={tech}
              style={{
                backgroundColor: COLORS.railElevated,
                border: `1px solid ${COLORS.railLine}`,
                borderRadius: 18,
                padding: '28px 30px',
                transform: `translateY(${interpolate(itemSpring, [0, 1], [24, 0])}px)`,
                opacity: itemSpring,
              }}
            >
              <div
                style={{
                  width: 32,
                  height: 4,
                  borderRadius: 2,
                  backgroundColor: COLORS.accentBright,
                  marginBottom: 16,
                }}
              />
              <div style={{ fontSize: 24, fontWeight: 700, color: '#F5F4F0' }}>
                {tech}
              </div>
              <div style={{ fontSize: 17, color: '#A8A49B', marginTop: 8 }}>
                {desc}
              </div>
            </div>
          );
        })}
      </div>

      {/* CTA Footer */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderTop: `1px solid ${COLORS.railLine}`,
          paddingTop: 28,
          zIndex: 1,
        }}
      >
        <div style={{ fontSize: 24, fontWeight: 600, color: '#E6E3DC' }}>
          Probá el proyecto completo localmente en menos de 1 minuto
        </div>
        <div
          style={{
            fontFamily: FONT_MONO,
            fontSize: 22,
            fontWeight: 700,
            backgroundColor: COLORS.accent,
            color: '#FFFFFF',
            padding: '14px 28px',
            borderRadius: 14,
          }}
        >
          $ docker compose up --build
        </div>
      </div>
    </AbsoluteFill>
  );
};
