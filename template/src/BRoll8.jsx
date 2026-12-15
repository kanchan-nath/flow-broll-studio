import React from "react";
import { Audio, Sequence, staticFile } from "remotion";
import { loadFont as loadPlayfair } from "@remotion/google-fonts/PlayfairDisplay";
import { loadFont as loadNunito } from "@remotion/google-fonts/Nunito";
import { BlueprintStage } from "./primitives/BlueprintStage";
import { HeroProp } from "./primitives/HeroProp";
import { KineticText } from "./primitives/KineticText";

const { fontFamily: playfairFamily } = loadPlayfair("italic", {
  weights: ["700"],
  subsets: ["latin"],
});

const { fontFamily: nunitoFamily } = loadNunito("normal", {
  weights: ["600"],
  subsets: ["latin"],
});

export const BRoll8 = () => {
  return (
    <BlueprintStage baseColor="#D8D8D8" gridColor="#CCCCCC" gridSize={36} holdStartSec={4.4}>
      {/* Sound Design: 114 BPM light instrumental pulse + timed SFX */}
      <Audio src={staticFile("audio/bgm_114bpm.wav")} volume={0.45} />
      {/* airy_whoosh at ~0.05s (frame 2 at 30fps) on the ring draw */}
      <Sequence from={2} durationInFrames={16}>
        <Audio src={staticFile("audio/airy_whoosh.wav")} volume={0.75} />
      </Sequence>
      {/* tick_counter from 1.85s (frame 55) to 3.05s (36 frames) during count-up */}
      <Sequence from={55} durationInFrames={37}>
        <Audio src={staticFile("audio/tick_counter.wav")} volume={0.55} />
      </Sequence>

      <KineticText
        statFont={nunitoFamily}
        captionFont={playfairFamily}
        leftX="29%"
        statY="39%"
        captionY="61%"
        statStartSec={1.85}
        statEndSec={2.98}
        holdStartSec={4.4}
      />
      <HeroProp
        assetPath="assets/cinema_film_reel.png"
        centerX="72%"
        centerY="50%"
        ringDiameter={410}
        propSize={450}
        holdStartSec={4.4}
      />
    </BlueprintStage>
  );
};
