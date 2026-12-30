import React from 'react';
import { AbsoluteFill, Sequence } from 'remotion';
import { GlobalFonts } from './theme';
import { SceneIntro } from './scenes/SceneIntro';
import { SceneArchitecture } from './scenes/SceneArchitecture';
import { SceneLiveDemo } from './scenes/SceneLiveDemo';
import { SceneSecurityAndN8n } from './scenes/SceneSecurityAndN8n';
import { SceneDashboard } from './scenes/SceneDashboard';
import { SceneOutro } from './scenes/SceneOutro';

export const FPS = 30;
export const TOTAL_FRAMES = 1020; // 34 seconds @ 30fps

export const KairoDeskShowcase: React.FC = () => {
  return (
    <AbsoluteFill>
      <GlobalFonts />
      <Sequence from={0} durationInFrames={135}>
        <SceneIntro />
      </Sequence>
      <Sequence from={135} durationInFrames={180}>
        <SceneArchitecture />
      </Sequence>
      <Sequence from={315} durationInFrames={210}>
        <SceneLiveDemo />
      </Sequence>
      <Sequence from={525} durationInFrames={180}>
        <SceneSecurityAndN8n />
      </Sequence>
      <Sequence from={705} durationInFrames={180}>
        <SceneDashboard />
      </Sequence>
      <Sequence from={885} durationInFrames={135}>
        <SceneOutro />
      </Sequence>
    </AbsoluteFill>
  );
};
