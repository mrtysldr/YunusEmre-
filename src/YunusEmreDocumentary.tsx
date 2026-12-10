import React from "react";
import { Audio } from "@remotion/media";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import {
  AbsoluteFill,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { DocumentaryScene } from "./components/DocumentaryScene";
import rawManifest from "./data/scenes.json";
import type { DocumentaryManifest } from "./types";

export const MANIFEST = rawManifest as DocumentaryManifest;

const ProgressBar: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const widthPct = interpolate(frame, [0, durationInFrames - 1], [0, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        position: "absolute",
        bottom: 0,
        left: 0,
        right: 0,
        height: 4,
        backgroundColor: "rgba(255, 240, 210, 0.14)",
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          height: "100%",
          width: `${widthPct}%`,
          background:
            "linear-gradient(90deg, #B68A44 0%, #ECCB84 70%, #FFF2CC 100%)",
          boxShadow: "0 0 12px rgba(236, 203, 132, 0.7)",
        }}
      />
    </div>
  );
};

const AmbientMusicTrack: React.FC<{ readonly src: string }> = ({ src }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const volume = interpolate(
    frame,
    [
      0,
      2.2 * fps,
      5.5 * fps,
      durationInFrames - 5 * fps,
      durationInFrames - 1.5 * fps,
      durationInFrames,
    ],
    [0, 0.15, 0.12, 0.12, 0.15, 0],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    },
  );

  return <Audio src={staticFile(src)} volume={volume} />;
};

export const YunusEmreDocumentary: React.FC = () => {
  const scenes = MANIFEST.scenes;
  const transitionFrames = MANIFEST.transitionFrames;

  return (
    <AbsoluteFill style={{ backgroundColor: "#0E0B08" }}>
      <TransitionSeries>
        {scenes.map((scene, i) => (
          <React.Fragment key={scene.id}>
            <TransitionSeries.Sequence
              name={`${String(scene.index).padStart(2, "0")} - ${scene.title}`}
              durationInFrames={scene.durationInFrames}
            >
              <DocumentaryScene
                scene={scene}
                isFirstScene={i === 0}
                isLastScene={i === scenes.length - 1}
              />
            </TransitionSeries.Sequence>
            {i < scenes.length - 1 ? (
              <TransitionSeries.Transition
                presentation={fade()}
                timing={linearTiming({ durationInFrames: transitionFrames })}
              />
            ) : null}
          </React.Fragment>
        ))}
      </TransitionSeries>

      {/* Subtle continuous Sufi-inspired ambient soundtrack */}
      <AmbientMusicTrack src={MANIFEST.musicFile} />

      {/* Cinema timeline hairline at the very bottom */}
      <ProgressBar />
    </AbsoluteFill>
  );
};
