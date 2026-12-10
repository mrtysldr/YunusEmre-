import React from "react";
import { Audio } from "@remotion/media";
import {
  AbsoluteFill,
  Easing,
  Img,
  OffthreadVideo,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { BODY_FONT, DISPLAY_FONT, QUOTE_FONT } from "../fonts";
import type { CaptionCue, SceneData } from "../types";
import { GoldenParticles } from "./GoldenParticles";

const AnimatedBackdrop: React.FC<{
  readonly image: string;
  readonly video?: string;
  readonly extraImages?: readonly string[];
  readonly clips?: SceneData["clips"];
  readonly kenBurns: SceneData["kenBurns"];
  readonly durationInFrames: number;
}> = ({ image, video, extraImages, clips, kenBurns, durationInFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const progress = interpolate(frame, [0, durationInFrames], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const scale = interpolate(
    progress,
    [0, 1],
    [kenBurns.startScale, kenBurns.endScale],
  );
  const tx = interpolate(progress, [0, 1], [kenBurns.startX, kenBurns.endX]);
  const ty = interpolate(progress, [0, 1], [kenBurns.startY, kenBurns.endY]);

  const fadeFrames = Math.round(0.75 * fps); // 18 frames smooth crossfade

  const renderClips = () => {
    const items = clips ?? [];
    const slotLen = durationInFrames / items.length;

    return (
      <>
        {items.map((item, idx) => {
          const slotStart =
            idx === 0 ? 0 : Math.max(0, Math.floor(idx * slotLen - fadeFrames));
          const slotEnd =
            idx === items.length - 1
              ? durationInFrames
              : Math.ceil((idx + 1) * slotLen);
          const slotDur = Math.max(1, slotEnd - slotStart);
          const slotDurSec = slotDur / fps;

          const fadeIn =
            idx === 0
              ? 1
              : interpolate(
                  frame,
                  [slotStart, slotStart + fadeFrames],
                  [0, 1],
                  { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
                );
          const fadeOut =
            idx === items.length - 1
              ? 1
              : interpolate(
                  frame,
                  [slotEnd - fadeFrames, slotEnd],
                  [1, 0],
                  { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
                );

          const localP = interpolate(frame, [slotStart, slotEnd], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
          const dir = idx % 2 === 0 ? 1 : -1;
          const s = interpolate(
            localP,
            [0, 1],
            dir > 0 ? [1.0, 1.07] : [1.07, 1.0],
          );
          const x = interpolate(localP, [0, 1], [-14 * dir, 14 * dir]);

          // 10s AI clips: slow gently if slot > 9.9s so it never freezes or loops
          const rate =
            slotDurSec > 9.9 ? Math.max(0.65, 9.9 / slotDurSec) : 1;

          return (
            <Sequence
              key={`${item.src}-${idx}`}
              from={slotStart}
              durationInFrames={slotDur}
              layout="none"
            >
              <AbsoluteFill style={{ opacity: fadeIn * fadeOut }}>
                {item.type === "video" ? (
                  <OffthreadVideo
                    src={staticFile(item.src)}
                    muted
                    playbackRate={rate}
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                    }}
                  />
                ) : (
                  <Img
                    src={staticFile(item.src)}
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                      scale: String(s),
                      translate: `${x}px 0px`,
                    }}
                  />
                )}
              </AbsoluteFill>
            </Sequence>
          );
        })}
      </>
    );
  };

  const hasClips = Boolean(clips && clips.length > 0);
  const hasSequence = Boolean(video && extraImages && extraImages.length > 0);
  const videoFrames = Math.round(9.8 * fps);

  const renderSequence = () => {
    const imgs = extraImages ?? [];
    const remaining = Math.max(1, durationInFrames - videoFrames);
    const slotLen = remaining / imgs.length;

    const videoOpacity = interpolate(
      frame,
      [videoFrames - fadeFrames, videoFrames],
      [1, 0],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
    );

    return (
      <>
        {imgs.map((imgPath, idx) => {
          const slotStart = videoFrames - fadeFrames + idx * slotLen;
          const slotEnd =
            idx === imgs.length - 1
              ? durationInFrames
              : videoFrames + (idx + 1) * slotLen;

          if (frame < slotStart - 2 || frame > slotEnd + fadeFrames + 2) {
            return null;
          }

          const fadeIn = interpolate(
            frame,
            [slotStart, slotStart + fadeFrames],
            [0, 1],
            { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
          );
          const fadeOut =
            idx === imgs.length - 1
              ? 1
              : interpolate(
                  frame,
                  [slotEnd - fadeFrames, slotEnd],
                  [1, 0],
                  { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
                );
          const localP = interpolate(frame, [slotStart, slotEnd], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
          const dir = idx % 2 === 0 ? 1 : -1;
          const s = interpolate(
            localP,
            [0, 1],
            dir > 0 ? [1.0, 1.07] : [1.07, 1.0],
          );
          const x = interpolate(localP, [0, 1], [-14 * dir, 14 * dir]);

          return (
            <AbsoluteFill
              key={`${imgPath}-${idx}`}
              style={{ opacity: fadeIn * fadeOut }}
            >
              <Img
                src={staticFile(imgPath)}
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  scale: String(s),
                  translate: `${x}px 0px`,
                }}
              />
            </AbsoluteFill>
          );
        })}

        {frame <= videoFrames + 2 ? (
          <AbsoluteFill style={{ opacity: videoOpacity }}>
            <OffthreadVideo
              src={staticFile(video!)}
              muted
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
              }}
            />
          </AbsoluteFill>
        ) : null}
      </>
    );
  };

  return (
    <AbsoluteFill style={{ overflow: "hidden", backgroundColor: "#0E0B08" }}>
      {hasClips ? (
        renderClips()
      ) : hasSequence ? (
        renderSequence()
      ) : video ? (
        <OffthreadVideo
          src={staticFile(video)}
          muted
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
          }}
        />
      ) : (
        <Img
          src={staticFile(image)}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            scale: String(scale),
            translate: `${tx}px ${ty}px`,
          }}
        />
      )}
      {/* Warm cinema vignette + readable bottom & top scrims */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse at 50% 44%, rgba(18,12,7,0.02) 38%, rgba(12,8,5,0.58) 100%)",
        }}
      />
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(180deg, rgba(12,9,6,0.68) 0%, rgba(12,9,6,0.08) 26%, rgba(12,9,6,0.06) 62%, rgba(10,7,5,0.88) 100%)",
        }}
      />
    </AbsoluteFill>
  );
};

const OpeningTitleCard: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cardOpacity = interpolate(
    frame,
    [0, 0.9 * fps, 4.6 * fps, 5.8 * fps],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  if (cardOpacity <= 0.005) {
    return null;
  }

  const lineWidth = interpolate(frame, [0.3 * fps, 1.5 * fps], [0, 260], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });

  const titleY = interpolate(frame, [0, 1.2 * fps], [24, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });

  return (
    <AbsoluteFill
      style={{
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "rgba(10, 7, 5, 0.56)",
        opacity: cardOpacity,
        padding: "0 120px",
      }}
    >
      <div
        style={{
          textAlign: "center",
          translate: `0px ${titleY}px`,
        }}
      >
        <div
          style={{
            fontFamily: BODY_FONT,
            fontSize: 22,
            letterSpacing: "0.34em",
            textTransform: "uppercase",
            color: "#E4C17B",
            fontWeight: 600,
            marginBottom: 18,
          }}
        >
          NEZİHE ARAZ’IN ESERİNDEN
        </div>
        <div
          style={{
            fontFamily: DISPLAY_FONT,
            fontSize: 128,
            fontWeight: 700,
            color: "#FDF6E7",
            letterSpacing: "0.06em",
            lineHeight: 1.02,
            textShadow: "0 10px 40px rgba(0,0,0,0.65)",
          }}
        >
          DERTLİ DOLAP
        </div>
        <div
          style={{
            width: lineWidth,
            height: 2,
            background:
              "linear-gradient(90deg, rgba(228,193,123,0) 0%, rgba(228,193,123,0.95) 50%, rgba(228,193,123,0) 100%)",
            margin: "24px auto",
          }}
        />
        <div
          style={{
            fontFamily: QUOTE_FONT,
            fontStyle: "italic",
            fontSize: 44,
            color: "#F3DEC0",
            letterSpacing: "0.02em",
            textShadow: "0 4px 20px rgba(0,0,0,0.7)",
          }}
        >
          Manevi Önder Yunus Emre’nin Hayat Hikâyesi
        </div>
      </div>
    </AbsoluteFill>
  );
};

const ClosingTributeCard: React.FC<{ readonly durationInFrames: number }> = ({
  durationInFrames,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const start = durationInFrames - Math.round(3.6 * fps);
  const opacity = interpolate(frame, [start, start + 1.1 * fps], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  if (opacity <= 0.005) {
    return null;
  }

  return (
    <AbsoluteFill
      style={{
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "rgba(9, 7, 5, 0.72)",
        opacity,
        padding: "0 140px",
      }}
    >
      <div style={{ textAlign: "center" }}>
        <div
          style={{
            fontFamily: QUOTE_FONT,
            fontStyle: "italic",
            fontSize: 58,
            color: "#FBF1DE",
            lineHeight: 1.32,
            textShadow: "0 6px 26px rgba(0,0,0,0.75)",
          }}
        >
          “Sevelim, sevilelim, dünya kimseye kalmaz.”
        </div>
        <div
          style={{
            width: 220,
            height: 2,
            margin: "28px auto",
            background:
              "linear-gradient(90deg, rgba(228,193,123,0) 0%, rgba(228,193,123,0.9) 50%, rgba(228,193,123,0) 100%)",
          }}
        />
        <div
          style={{
            fontFamily: DISPLAY_FONT,
            fontSize: 36,
            fontWeight: 600,
            color: "#E4C17B",
            letterSpacing: "0.08em",
          }}
        >
          YUNUS EMRE (1240 – 1320)
        </div>
        <div
          style={{
            fontFamily: BODY_FONT,
            fontSize: 21,
            color: "rgba(248, 238, 218, 0.82)",
            marginTop: 12,
            letterSpacing: "0.08em",
          }}
        >
          Nezihe Araz • Dertli Dolap (1961) — Rahmet ve Saygıyla
        </div>
      </div>
    </AbsoluteFill>
  );
};

const SceneHeader: React.FC<{
  readonly index: number;
  readonly chapter: string;
  readonly title: string;
  readonly subtitleYear: string;
  readonly isFirstScene: boolean;
  readonly isLastScene: boolean;
  readonly durationInFrames: number;
}> = ({
  index,
  chapter,
  title,
  subtitleYear,
  isFirstScene,
  isLastScene,
  durationInFrames,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const appearDelay = isFirstScene ? 5.6 * fps : 0.4 * fps;
  const fadeIn = interpolate(
    frame,
    [appearDelay, appearDelay + 0.9 * fps],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  const fadeOut = isLastScene
    ? interpolate(
        frame,
        [durationInFrames - 4.2 * fps, durationInFrames - 3.3 * fps],
        [1, 0],
        { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
      )
    : 1;
  const opacity = fadeIn * fadeOut;

  const slideX = interpolate(
    frame,
    [appearDelay, appearDelay + 0.9 * fps],
    [-22, 0],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.bezier(0.22, 1, 0.36, 1),
    },
  );

  const ruleWidth = interpolate(
    frame,
    [appearDelay + 0.2 * fps, appearDelay + 1.2 * fps],
    [0, 96],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.bezier(0.22, 1, 0.36, 1),
    },
  );

  return (
    <div
      style={{
        position: "absolute",
        top: 56,
        left: 84,
        right: 84,
        display: "flex",
        justifyContent: "space-between",
        alignItems: "flex-start",
        opacity,
      }}
    >
      <div style={{ translate: `${slideX}px 0px`, maxWidth: 1120 }}>
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 12,
            padding: "6px 16px",
            borderRadius: 999,
            backgroundColor: "rgba(18, 13, 8, 0.62)",
            border: "1px solid rgba(228, 193, 123, 0.45)",
            fontFamily: BODY_FONT,
            fontSize: 17,
            fontWeight: 600,
            letterSpacing: "0.2em",
            color: "#E8C782",
          }}
        >
          {chapter}
        </div>
        <div
          style={{
            fontFamily: DISPLAY_FONT,
            fontSize: 58,
            fontWeight: 700,
            color: "#FDF7EA",
            marginTop: 12,
            lineHeight: 1.08,
            textShadow: "0 4px 24px rgba(0, 0, 0, 0.78)",
          }}
        >
          {title}
        </div>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 14,
            marginTop: 10,
          }}
        >
          <div
            style={{
              width: ruleWidth,
              height: 2,
              backgroundColor: "#DFB86B",
            }}
          />
          <div
            style={{
              fontFamily: BODY_FONT,
              fontSize: 20,
              color: "rgba(247, 236, 214, 0.88)",
              letterSpacing: "0.04em",
              textShadow: "0 2px 12px rgba(0,0,0,0.8)",
            }}
          >
            {subtitleYear}
          </div>
        </div>
      </div>

      {/* Minimalist chapter counter top-right */}
      <div
        style={{
          fontFamily: DISPLAY_FONT,
          fontSize: 26,
          fontWeight: 600,
          color: "rgba(232, 199, 130, 0.86)",
          letterSpacing: "0.14em",
          padding: "8px 18px",
          borderRadius: 8,
          backgroundColor: "rgba(14, 10, 7, 0.5)",
          border: "1px solid rgba(228, 193, 123, 0.25)",
        }}
      >
        {String(index).padStart(2, "0")} / 10
      </div>
    </div>
  );
};

const PoeticQuoteCard: React.FC<{
  readonly quote: string;
  readonly quoteSource: string;
  readonly quoteSide?: "left" | "right";
  readonly durationInFrames: number;
  readonly isFirstScene: boolean;
  readonly isLastScene: boolean;
}> = ({
  quote,
  quoteSource,
  quoteSide = "right",
  durationInFrames,
  isFirstScene,
  isLastScene,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enterStart = isFirstScene ? 8.2 * fps : 5.0 * fps;
  const exitEnd = isLastScene
    ? durationInFrames - 4.0 * fps
    : durationInFrames - 2.2 * fps;
  const exitStart = Math.max(enterStart + 3 * fps, exitEnd - 1.1 * fps);

  const opacity = interpolate(
    frame,
    [enterStart, enterStart + 1.0 * fps, exitStart, exitEnd],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  if (opacity <= 0.005) {
    return null;
  }

  const floatY = interpolate(
    frame,
    [enterStart, enterStart + 1.1 * fps],
    [18, 0],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.bezier(0.22, 1, 0.36, 1),
    },
  );

  const lines = quote.split("\n");
  const horizontalPos =
    quoteSide === "left" ? { left: 84 } : { right: 84 };

  return (
    <div
      style={{
        position: "absolute",
        ...horizontalPos,
        top: 268,
        maxWidth: 560,
        padding: "28px 34px",
        borderRadius: 14,
        backgroundColor: "rgba(16, 11, 7, 0.68)",
        borderLeft: "3px solid #E4C17B",
        borderTop: "1px solid rgba(228, 193, 123, 0.22)",
        borderRight: "1px solid rgba(228, 193, 123, 0.14)",
        borderBottom: "1px solid rgba(228, 193, 123, 0.18)",
        boxShadow: "0 18px 48px rgba(0, 0, 0, 0.48)",
        opacity,
        translate: `0px ${floatY}px`,
      }}
    >
      <div
        style={{
          fontFamily: QUOTE_FONT,
          fontStyle: "italic",
          fontSize: 33,
          fontWeight: 600,
          color: "#FBF2DF",
          lineHeight: 1.4,
        }}
      >
        {lines.map((line, i) => {
          if (line.trim() === "") {
            return <div key={i} style={{ height: 10 }} />;
          }
          const lineFade = interpolate(
            frame,
            [enterStart + i * 9, enterStart + i * 9 + 16],
            [0, 1],
            { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
          );
          return (
            <div key={i} style={{ opacity: lineFade }}>
              {line}
            </div>
          );
        })}
      </div>
      <div
        style={{
          fontFamily: BODY_FONT,
          fontSize: 16,
          letterSpacing: "0.14em",
          textTransform: "uppercase",
          color: "#E4C17B",
          marginTop: 14,
          textAlign: "right",
        }}
      >
        — {quoteSource}
      </div>
    </div>
  );
};

const SubtitleBar: React.FC<{
  readonly captions: readonly CaptionCue[];
  readonly durationInFrames: number;
  readonly isLastScene: boolean;
}> = ({ captions, durationInFrames, isLastScene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (isLastScene && frame > durationInFrames - 3.6 * fps) {
    return null;
  }

  const active = captions.find(
    (c) => frame >= c.startFrame - 3 && frame <= c.endFrame + 8,
  );
  if (!active) {
    return null;
  }

  const fade = interpolate(
    frame,
    [
      active.startFrame - 3,
      active.startFrame + 6,
      active.endFrame,
      active.endFrame + 8,
    ],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  return (
    <div
      style={{
        position: "absolute",
        bottom: 62,
        left: 140,
        right: 140,
        display: "flex",
        justifyContent: "center",
        opacity: fade,
      }}
    >
      <div
        style={{
          backgroundColor: "rgba(12, 9, 6, 0.78)",
          border: "1px solid rgba(228, 193, 123, 0.28)",
          borderRadius: 12,
          padding: "16px 32px",
          maxWidth: 1460,
          textAlign: "center",
          fontFamily: BODY_FONT,
          fontSize: 33,
          fontWeight: 500,
          color: "#FCF6E9",
          lineHeight: 1.4,
          letterSpacing: "0.01em",
          textShadow: "0 2px 10px rgba(0, 0, 0, 0.85)",
          boxShadow: "0 10px 30px rgba(0, 0, 0, 0.45)",
        }}
      >
        {active.text}
      </div>
    </div>
  );
};

export const DocumentaryScene: React.FC<{
  readonly scene: SceneData;
  readonly isFirstScene: boolean;
  readonly isLastScene: boolean;
}> = ({ scene, isFirstScene, isLastScene }) => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#0E0B08" }}>
      <AnimatedBackdrop
        image={scene.image}
        video={scene.video}
        extraImages={scene.extraImages}
        clips={scene.clips}
        kenBurns={scene.kenBurns}
        durationInFrames={scene.durationInFrames}
      />
      <GoldenParticles />

      {/* Subtle top-left title & chapter pill */}
      <SceneHeader
        index={scene.index}
        chapter={scene.chapter}
        title={scene.title}
        subtitleYear={scene.subtitleYear}
        isFirstScene={isFirstScene}
        isLastScene={isLastScene}
        durationInFrames={scene.durationInFrames}
      />

      {/* Featured Yunus Emre verse card */}
      <PoeticQuoteCard
        quote={scene.quote}
        quoteSource={scene.quoteSource}
        quoteSide={scene.quoteSide}
        durationInFrames={scene.durationInFrames}
        isFirstScene={isFirstScene}
        isLastScene={isLastScene}
      />

      {/* Synchronized Turkish narration subtitles */}
      <SubtitleBar
        captions={scene.captions}
        durationInFrames={scene.durationInFrames}
        isLastScene={isLastScene}
      />

      {/* Opening title overlay on Scene 1 */}
      {isFirstScene ? <OpeningTitleCard /> : null}

      {/* Closing tribute card on Scene 10 */}
      {isLastScene ? (
        <ClosingTributeCard durationInFrames={scene.durationInFrames} />
      ) : null}

      {/* Turkish narration audio */}
      <Audio
        src={staticFile(scene.audio)}
        from={scene.audioStartFrame}
        volume={1}
      />
    </AbsoluteFill>
  );
};
