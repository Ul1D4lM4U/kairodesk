import React from 'react';
import { Composition } from 'remotion';
import { KairoDeskShowcase, TOTAL_FRAMES, FPS } from './KairoDeskShowcase';

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="KairoDeskShowcase"
      component={KairoDeskShowcase}
      durationInFrames={TOTAL_FRAMES}
      fps={FPS}
      width={1920}
      height={1080}
    />
  );
};
