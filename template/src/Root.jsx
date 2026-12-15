import React from "react";
import { Composition } from "remotion";
import { BRoll8 } from "./BRoll8";

export const RemotionRoot = () => {
  return (
    <Composition
      id="BRoll8"
      component={BRoll8}
      durationInFrames={150}
      fps={30}
      width={1920}
      height={1080}
    />
  );
};
