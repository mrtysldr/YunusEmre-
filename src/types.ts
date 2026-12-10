export type CaptionCue = {
  readonly text: string;
  readonly startFrame: number;
  readonly endFrame: number;
};

export type KenBurnsConfig = {
  readonly startScale: number;
  readonly endScale: number;
  readonly startX: number;
  readonly endX: number;
  readonly startY: number;
  readonly endY: number;
};

export type ClipItem = {
  readonly type: "video" | "image";
  readonly src: string;
};

export type SceneData = {
  readonly id: string;
  readonly index: number;
  readonly chapter: string;
  readonly title: string;
  readonly subtitleYear: string;
  readonly image: string;
  readonly video?: string;
  readonly extraImages?: readonly string[];
  readonly clips?: readonly ClipItem[];
  readonly audio: string;
  readonly quote: string;
  readonly quoteSource: string;
  readonly quoteSide?: "left" | "right";
  readonly kenBurns: KenBurnsConfig;
  readonly audioStartFrame: number;
  readonly audioDurationSec: number;
  readonly durationInFrames: number;
  readonly durationSec: number;
  readonly captions: readonly CaptionCue[];
};

export type DocumentaryManifest = {
  readonly fps: number;
  readonly width: number;
  readonly height: number;
  readonly transitionFrames: number;
  readonly totalFrames: number;
  readonly totalDurationSec: number;
  readonly musicFile: string;
  readonly scenes: readonly SceneData[];
};
