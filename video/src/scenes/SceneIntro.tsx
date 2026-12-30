import React from 'react';
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { COLORS, FONT_MONO, FONT_SANS, KairoLogoSVG } from '../theme';

export const SceneIntro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const logoScale = spring({ frame, fps, config: { damping: 14, stiffness: 120 } });
  const titleY = interpolate(
    spring({ frame: frame - 10, fps, config: { damping: 16 } }),
    [0, 1],
    [32, 0]
  );
  const titleOpacity = interpolate(frame, [10, 26], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const subOpacity = interpolate(frame, [24, 42], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const pillsOpacity = interpolate(frame, [42, 60], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const exitOpacity = interpolate(frame, [118, 135], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const pillars = [
    'Gemini AI + Mini-RAG',
    'Automatización n8n & SLA',
    'Seguridad OWASP LLM01',
    'Human-in-the-Loop',
  ];

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.rail,
        fontFamily: FONT_SANS,
        color: '#F5F4F0',
        justifyContent: 'center',
        alignItems: 'center',
        opacity: exitOpacity,
      }}
    >
      {/* Subtle architectural dot grid */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage:
            'radial-gradient(rgba(230, 227, 220, 0.12) 1px, transparent 1px)',
          backgroundSize: '36px 36px',
        }}
      />

      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          zIndex: 1,
          maxWidth: 1200,
          padding: '0 64px',
        }}
      >
        <div
          style={{
            transform: `scale(${logoScale})`,
            marginBottom: 32,
            padding: 10,
            borderRadius: 24,
            border: `1px solid ${COLORS.railLine}`,
            backgroundColor: COLORS.railElevated,
          }}
        >
          <KairoLogoSVG size={88} />
        </div>

        <div
          style={{
            fontFamily: FONT_MONO,
            fontSize: 18,
            letterSpacing: '0.18em',
            textTransform: 'uppercase',
            color: COLORS.accentBright,
            marginBottom: 18,
            opacity: titleOpacity,
          }}
        >
          PORTFOLIO PROJECT · FULL-STACK + AI AUTOMATION
        </div>

        <h1
          style={{
            fontSize: 112,
            fontWeight: 800,
            letterSpacing: '-0.03em',
            margin: 0,
            lineHeight: 1.02,
            transform: `translateY(${titleY}px)`,
            opacity: titleOpacity,
          }}
        >
          KairoDesk
        </h1>

        <p
          style={{
            fontSize: 32,
            color: '#A8A49B',
            marginTop: 22,
            marginBottom: 46,
            fontWeight: 500,
            maxWidth: 920,
            lineHeight: 1.35,
            opacity: subOpacity,
          }}
        >
          Sistema inteligente de triage, SLA y automatización de consultas empresariales
        </p>

        <div
          style={{
            display: 'flex',
            gap: 16,
            flexWrap: 'wrap',
            justifyContent: 'center',
            opacity: pillsOpacity,
          }}
        >
          {pillars.map((item, i) => {
            const pSpring = spring({
              frame: frame - 42 - i * 6,
              fps,
              config: { damping: 14 },
            });
            return (
              <div
                key={item}
                style={{
                  transform: `translateY(${interpolate(pSpring, [0, 1], [16, 0])}px)`,
                  padding: '12px 22px',
                  borderRadius: 12,
                  border: `1px solid ${COLORS.railLine}`,
                  backgroundColor: COLORS.railElevated,
                  fontFamily: FONT_MONO,
                  fontSize: 18,
                  color: '#E6E3DC',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                }}
              >
                <span
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: 99,
                    backgroundColor: COLORS.accentBright,
                  }}
                />
                {item}
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};
