import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";

type Particle = {
  readonly x: number;
  readonly startY: number;
  readonly size: number;
  readonly speedY: number;
  readonly driftX: number;
  readonly phase: number;
  readonly maxOpacity: number;
};

const PARTICLES: readonly Particle[] = Array.from({ length: 28 }, (_, i) => {
  const seed = (i + 1) * 9301 + 49297;
  const r1 = (seed % 1000) / 1000;
  const r2 = ((seed * 3) % 1000) / 1000;
  const r3 = ((seed * 7) % 1000) / 1000;
  const r4 = ((seed * 13) % 1000) / 1000;
  return {
    x: 40 + r1 * 1840,
    startY: 120 + r2 * 960,
    size: 2.5 + r3 * 4.5,
    speedY: 0.25 + r4 * 0.45,
    driftX: 14 + r2 * 24,
    phase: r3 * Math.PI * 2,
    maxOpacity: 0.16 + r4 * 0.32,
  };
});

export const GoldenParticles: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill style={{ pointerEvents: "none", overflow: "hidden" }}>
      {PARTICLES.map((p, idx) => {
        const y = ((p.startY - frame * p.speedY) % 1120 + 1120) % 1120 - 20;
        const x = p.x + Math.sin(frame * 0.018 + p.phase) * p.driftX;
        const twinkle =
          0.55 + 0.45 * Math.sin(frame * 0.045 + p.phase * 1.7);
        const edgeFade = interpolate(y, [0, 120, 960, 1080], [0, 1, 1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });

        return (
          <div
            key={idx}
            style={{
              position: "absolute",
              left: x,
              top: y,
              width: p.size * 2.2,
              height: p.size * 2.2,
              borderRadius: "50%",
              background:
                "radial-gradient(circle, rgba(255,232,176,1) 0%, rgba(235,186,100,0.45) 45%, rgba(218,165,86,0) 75%)",
              opacity: p.maxOpacity * twinkle * edgeFade,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};
