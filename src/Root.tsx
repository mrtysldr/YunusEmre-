import React from "react";
import { Composition } from "remotion";
import { MANIFEST, YunusEmreDocumentary } from "./YunusEmreDocumentary";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="YunusEmreDertliDolap"
        component={YunusEmreDocumentary}
        durationInFrames={MANIFEST.totalFrames}
        fps={MANIFEST.fps}
        width={MANIFEST.width}
        height={MANIFEST.height}
      />
    </>
  );
};
