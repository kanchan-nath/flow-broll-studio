import React from "react";
import { Composition } from "remotion";
import { BRoll1 } from "./BRoll1";
import { BRoll8 } from "./BRoll8";

export const RemotionRoot = () => {
  return (
    <>
      <Composition
        id="BRoll1"
        component={BRoll1}
        durationInFrames={90}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="BRoll8"
        component={BRoll8}
        durationInFrames={150}
        fps={30}
        width={1920}
        height={1080}
      />
    </>
  );
};
