import React from "react";
import { Composition } from "remotion";
import { BRoll1 } from "./BRoll1";
import { BRollDemo1 } from "./BRollDemo1";
import { BRoll2 } from "./BRoll2";
import { BRoll3 } from "./BRoll3";
import { BRoll4 } from "./BRoll4";
import { BRoll8 } from "./BRoll8";
import { BRollTestIconify } from "./BRollTestIconify";
import { ChapterTransition } from "./ChapterTransition";
import { Batch_Timeline_1_SilenceCut_2_1 } from "./Batch_Timeline_1_SilenceCut_2_1";
import { Batch_Timeline_1_SilenceCut_2_2 } from "./Batch_Timeline_1_SilenceCut_2_2";
import { Batch_Timeline_1_SilenceCut_2_3 } from "./Batch_Timeline_1_SilenceCut_2_3";
import { Batch_Timeline_1_SilenceCut_2_4 } from "./Batch_Timeline_1_SilenceCut_2_4";
import { Batch_Timeline_1_SilenceCut_2_5 } from "./Batch_Timeline_1_SilenceCut_2_5";
import { Batch_Timeline_1_SilenceCut_2_6 } from "./Batch_Timeline_1_SilenceCut_2_6";
import { Batch_Timeline_1_SilenceCut_2_7 } from "./Batch_Timeline_1_SilenceCut_2_7";
import { Batch_Timeline_1_SilenceCut_2_8 } from "./Batch_Timeline_1_SilenceCut_2_8";
import { Batch_Timeline_1_SilenceCut_2_9 } from "./Batch_Timeline_1_SilenceCut_2_9";
import { Batch_Timeline_1_SilenceCut_2_10 } from "./Batch_Timeline_1_SilenceCut_2_10";
import { Batch_Timeline_1_SilenceCut_2_11 } from "./Batch_Timeline_1_SilenceCut_2_11";
import { Batch_Timeline_1_SilenceCut_2_12 } from "./Batch_Timeline_1_SilenceCut_2_12";
import { Batch_Timeline_1_SilenceCut_2_13 } from "./Batch_Timeline_1_SilenceCut_2_13";
import { Batch_Timeline_1_SilenceCut_2_14 } from "./Batch_Timeline_1_SilenceCut_2_14";
import { Batch_Timeline_1_SilenceCut_2_15 } from "./Batch_Timeline_1_SilenceCut_2_15";
import { Batch_Timeline_1_SilenceCut_2_16 } from "./Batch_Timeline_1_SilenceCut_2_16";
import { Batch7_01_100Applications } from "./Batch7_01_100Applications";
import { Batch7_02_95Ignored } from "./Batch7_02_95Ignored";
import { Batch7_03_AssignmentDone } from "./Batch7_03_AssignmentDone";
import { Batch7_04_StillGhosted } from "./Batch7_04_StillGhosted";
import { Batch7_05_StopPlatforms } from "./Batch7_05_StopPlatforms";
import { Batch7_06_LinkedInColdDms } from "./Batch7_06_LinkedInColdDms";
import { Batch7_07_RecruiterNaukri } from "./Batch7_07_RecruiterNaukri";
import { Batch7_08_UnstopIndeedEmail } from "./Batch7_08_UnstopIndeedEmail";
import { Batch7_09_GetShortlisted } from "./Batch7_09_GetShortlisted";
import { Batch7_10_DmTemplateReplies } from "./Batch7_10_DmTemplateReplies";
import { RemainingBRoll } from "./remaining/RemainingBRoll";
import { StudeQShort } from "./StudeQShort";

export const RemotionRoot = () => {
  return (
    <>
      <Composition
        id="RemainingBRoll"
        component={RemainingBRoll}
        durationInFrames={120}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{
          id: 101,
          style: "Reel_Kinetic_Cream_Black",
          variant: "M7",
          duration: 4,
          fps: 25,
          headline: "CATEGORY 5: CREATORS",
          accentWord: "CREATORS",
          propKey: "profile_card",
          popSec: 1.2,
        }}
        calculateMetadata={({ props }) => {
          const fps = Number(props.fps || 30);
          const duration = Number(props.duration || 4);
          return {
            durationInFrames: Math.round(duration * fps),
            fps,
            width: 1920,
            height: 1080,
          };
        }}
      />
      <Composition id="Batch7-01" component={Batch7_01_100Applications} durationInFrames={90} fps={30} width={1080} height={1920} />
      <Composition id="Batch7-02" component={Batch7_02_95Ignored} durationInFrames={75} fps={25} width={1080} height={1920} />
      <Composition id="Batch7-03" component={Batch7_03_AssignmentDone} durationInFrames={90} fps={30} width={1080} height={1920} />
      <Composition id="Batch7-04" component={Batch7_04_StillGhosted} durationInFrames={75} fps={25} width={1080} height={1920} />
      <Composition id="Batch7-05" component={Batch7_05_StopPlatforms} durationInFrames={90} fps={30} width={1080} height={1920} />
      <Composition id="Batch7-06" component={Batch7_06_LinkedInColdDms} durationInFrames={75} fps={25} width={1080} height={1920} />
      <Composition id="Batch7-07" component={Batch7_07_RecruiterNaukri} durationInFrames={90} fps={30} width={1080} height={1920} />
      <Composition id="Batch7-08" component={Batch7_08_UnstopIndeedEmail} durationInFrames={75} fps={25} width={1080} height={1920} />
      <Composition id="Batch7-09" component={Batch7_09_GetShortlisted} durationInFrames={90} fps={30} width={1080} height={1920} />
      <Composition id="Batch7-10" component={Batch7_10_DmTemplateReplies} durationInFrames={75} fps={25} width={1080} height={1920} />
      <Composition
        id="Batch-Timeline-1-SilenceCut-2-16"
        component={Batch_Timeline_1_SilenceCut_2_16}
        durationInFrames={120}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="Batch-Timeline-1-SilenceCut-2-15"
        component={Batch_Timeline_1_SilenceCut_2_15}
        durationInFrames={100}
        fps={25}
        width={1920}
        height={1080}
      />
      <Composition
        id="Batch-Timeline-1-SilenceCut-2-14"
        component={Batch_Timeline_1_SilenceCut_2_14}
        durationInFrames={120}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="Batch-Timeline-1-SilenceCut-2-13"
        component={Batch_Timeline_1_SilenceCut_2_13}
        durationInFrames={150}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="Batch-Timeline-1-SilenceCut-2-12"
        component={Batch_Timeline_1_SilenceCut_2_12}
        durationInFrames={100}
        fps={25}
        width={1920}
        height={1080}
      />
      <Composition
        id="Batch-Timeline-1-SilenceCut-2-11"
        component={Batch_Timeline_1_SilenceCut_2_11}
        durationInFrames={240}
        fps={60}
        width={1920}
        height={1080}
      />
      <Composition
        id="Batch-Timeline-1-SilenceCut-2-10"
        component={Batch_Timeline_1_SilenceCut_2_10}
        durationInFrames={90}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="Batch-Timeline-1-SilenceCut-2-9"
        component={Batch_Timeline_1_SilenceCut_2_9}
        durationInFrames={75}
        fps={25}
        width={1920}
        height={1080}
      />
      <Composition
        id="Batch-Timeline-1-SilenceCut-2-8"
        component={Batch_Timeline_1_SilenceCut_2_8}
        durationInFrames={120}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="Batch-Timeline-1-SilenceCut-2-7"
        component={Batch_Timeline_1_SilenceCut_2_7}
        durationInFrames={240}
        fps={60}
        width={1920}
        height={1080}
      />
      <Composition
        id="Batch-Timeline-1-SilenceCut-2-6"
        component={Batch_Timeline_1_SilenceCut_2_6}
        durationInFrames={150}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="Batch-Timeline-1-SilenceCut-2-5"
        component={Batch_Timeline_1_SilenceCut_2_5}
        durationInFrames={90}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="Batch-Timeline-1-SilenceCut-2-4"
        component={Batch_Timeline_1_SilenceCut_2_4}
        durationInFrames={120}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="Batch-Timeline-1-SilenceCut-2-3"
        component={Batch_Timeline_1_SilenceCut_2_3}
        durationInFrames={240}
        fps={60}
        width={1920}
        height={1080}
      />
      <Composition
        id="Batch-Timeline-1-SilenceCut-2-2"
        component={Batch_Timeline_1_SilenceCut_2_2}
        durationInFrames={75}
        fps={25}
        width={1920}
        height={1080}
      />
      <Composition
        id="Batch-Timeline-1-SilenceCut-2-1"
        component={Batch_Timeline_1_SilenceCut_2_1}
        durationInFrames={90}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="BRoll1"
        component={BRoll1}
        durationInFrames={90}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="BRollDemo1"
        component={BRollDemo1}
        durationInFrames={90}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="BRoll2"
        component={BRoll2}
        durationInFrames={75}
        fps={25}
        width={1920}
        height={1080}
      />
      <Composition
        id="BRoll3"
        component={BRoll3}
        durationInFrames={240}
        fps={60}
        width={1920}
        height={1080}
      />
      <Composition
        id="BRoll4"
        component={BRoll4}
        durationInFrames={120}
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
      <Composition
        id="BRollTestIconify"
        component={BRollTestIconify}
        durationInFrames={90}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="ChapterTransition"
        component={ChapterTransition}
        durationInFrames={75}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{
          chapterNumber: "03",
          label: "CHAPTER 03",
          title: "Clone & Edit",
          subtitle: "Turning raw footage into a clean cut",
          currentChapter: 3,
          totalChapters: 5,
          accentColor: "#FF4D2E",
          includeBgm: false,
        }}
      />
      <Composition
        id="StudeQShort"
        component={StudeQShort}
        durationInFrames={1350}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{
          durationSec: 45,
          fps: 30,
          theme: {
            bg: "#fbfaf6",
            surface: "#ffffff",
            surfaceMuted: "#f3efe6",
            lavenderTint: "#efe9fd",
            butter: "#fff4cb",
            primary: "#7c3aed",
            primaryHover: "#6d28d9",
            primaryEdge: "#5b21b6",
            inkHeading: "#1c1926",
            inkBody: "#3e3a47",
            inkMuted: "#686274",
            borderSubtle: "#e9e4d9",
            borderLavender: "#d9ccf8",
            papercutRed: "#D22836",
          },
          package: {
            first_frame_text: "STOP REREADING",
            beats: [
              { start_sec: 0, end_sec: 4, visual_type: "HOOK_CARD", on_screen: "STOP REREADING" },
              { start_sec: 4, end_sec: 22, visual_type: "STOCK_AND_STAT", stat_big: "55%", on_screen: "Passive Study Trap" },
              { start_sec: 22, end_sec: 38, visual_type: "KINETIC_CARD", stat_big: "2X", on_screen: "Test Recall Daily" },
              { start_sec: 38, end_sec: 45, visual_type: "STUDEQ_CTA", on_screen: "Try StudeQ Free" },
            ],
          },
          stockFiles: [],
          words: [],
        }}
        calculateMetadata={({ props }) => {
          const fps = Number(props.fps || 30);
          const durationSec = Number(props.durationSec || 45);
          return {
            durationInFrames: Math.max(30, Math.round(durationSec * fps)),
            fps,
            width: 1080,
            height: 1920,
          };
        }}
      />
    </>
  );
};
