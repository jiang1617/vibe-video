import React from 'react';
import { Composition } from 'remotion';
import { BedtimeVideo } from './bedtime/BedtimeVideo';
import {
  BEDTIME_FPS,
  BEDTIME_HEIGHT,
  BEDTIME_TOTAL_FRAMES,
  BEDTIME_WIDTH,
} from './bedtime/constants';
import { BraessCover } from './braess/BraessCover';
import { BraessNewVideo } from './braess/BraessNewVideo';
import {
  BRAESS_FPS,
  BRAESS_HEIGHT,
  BRAESS_TOTAL_FRAMES,
  BRAESS_WIDTH,
} from './braess/constants';
import {
  ERGO_FPS,
  ERGO_HEIGHT,
  ERGO_TOTAL_FRAMES,
  ERGO_WIDTH,
} from './ergodicity/constants';
import { ErgodicityVideo } from './ergodicity/ErgodicityVideo';
import {
  RITUAL_FPS,
  RITUAL_HEIGHT,
  RITUAL_TOTAL_FRAMES,
  RITUAL_WIDTH,
} from './rituals/constants';
import { RitualsVideo } from './rituals/RitualsVideo';
import { KejuCover } from './keju/KejuCover';
import { KejuVideo } from './keju/KejuVideo';
import {
  KEJU_FPS,
  KEJU_HEIGHT,
  KEJU_TOTAL_FRAMES,
  KEJU_WIDTH,
} from './keju/constants';
import { SpringAutumnCover } from './spring_autumn/SpringAutumnCover';
import { SpringAutumnVideo } from './spring_autumn/SpringAutumnVideo';
import {
  SA_FPS,
  SA_HEIGHT,
  SA_TOTAL_FRAMES,
  SA_WIDTH,
} from './spring_autumn/constants';
import { EarthStopCover } from './earth_stop/EarthStopCover';
import { EarthStopVideo } from './earth_stop/EarthStopVideo';
import {
  ES_FPS,
  ES_HEIGHT,
  ES_TOTAL_FRAMES,
  ES_WIDTH,
} from './earth_stop/constants';
import { SupercontinentCover } from './supercontinent/SupercontinentCover';
import { SupercontinentVideo } from './supercontinent/SupercontinentVideo';
import {
  SC_FPS,
  SC_HEIGHT,
  SC_TOTAL_FRAMES,
  SC_WIDTH,
} from './supercontinent/constants';
import { ThreeMoonsCover } from './three_moons/ThreeMoonsCover';
import { ThreeMoonsVideo } from './three_moons/ThreeMoonsVideo';
import {
  TM_FPS,
  TM_HEIGHT,
  TM_TOTAL_FRAMES,
  TM_WIDTH,
} from './three_moons/constants';
import { QinCover } from './qin_dynasty/QinCover';
import { QinVideo } from './qin_dynasty/QinVideo';
import {
  QN_FPS,
  QN_HEIGHT,
  QN_TOTAL_FRAMES,
  QN_WIDTH,
} from './qin_dynasty/constants';
import { TibetCover } from './tibet_plain/TibetCover';
import { TibetVideo } from './tibet_plain/TibetVideo';
import {
  TP_FPS,
  TP_HEIGHT,
  TP_TOTAL_FRAMES,
  TP_WIDTH,
} from './tibet_plain/constants';
import { PacificCover } from './pacific_50m/PacificCover';
import { PacificVideo } from './pacific_50m/PacificVideo';
import {
  PF_FPS,
  PF_HEIGHT,
  PF_TOTAL_FRAMES,
  PF_WIDTH,
} from './pacific_50m/constants';
import { RiversSwapCover } from './rivers_swap/RiversSwapCover';
import { RiversSwapVideo } from './rivers_swap/RiversSwapVideo';
import {
  RS_FPS,
  RS_HEIGHT,
  RS_TOTAL_FRAMES,
  RS_WIDTH,
} from './rivers_swap/constants';
import { Day25hCover } from './day25h/Day25hCover';
import { Day25hVideo } from './day25h/Day25hVideo';
import {
  D25_FPS,
  D25_HEIGHT,
  D25_TOTAL_FRAMES,
  D25_WIDTH,
} from './day25h/constants';
import { SaharaForestCover } from './sahara_forest/SaharaForestCover';
import { SaharaForestVideo } from './sahara_forest/SaharaForestVideo';
import {
  SF_FPS,
  SF_HEIGHT,
  SF_TOTAL_FRAMES,
  SF_WIDTH,
} from './sahara_forest/constants';
import { GlacierMeltCover } from './glacier_melt/GlacierMeltCover';
import { GlacierMeltVideo } from './glacier_melt/GlacierMeltVideo';
import {
  GM_FPS,
  GM_HEIGHT,
  GM_TOTAL_FRAMES,
  GM_WIDTH,
} from './glacier_melt/constants';
import { QinlingVanishCover } from './qinling_vanish/QinlingVanishCover';
import { QinlingVanishVideo } from './qinling_vanish/QinlingVanishVideo';
import {
  QL_FPS,
  QL_HEIGHT,
  QL_TOTAL_FRAMES,
  QL_WIDTH,
} from './qinling_vanish/constants';
import {
  ZG_FPS,
  ZG_HEIGHT,
  ZG_TOTAL_FRAMES,
  ZG_WIDTH,
} from './zhuge_expedition/constants';
import { ZhugeExpeditionCover } from './zhuge_expedition/ZhugeExpeditionCover';
import { ZhugeExpeditionVideo } from './zhuge_expedition/ZhugeExpeditionVideo';
import {
  TR_FPS,
  TR_HEIGHT,
  TR_TOTAL_FRAMES,
  TR_WIDTH,
} from './time_reverse/constants';
import { TimeReverseCover } from './time_reverse/TimeReverseCover';
import { TimeReverseVideo } from './time_reverse/TimeReverseVideo';
import {
  LB_FPS,
  LB_HEIGHT,
  LB_TOTAL_FRAMES,
  LB_WIDTH,
} from './liubang_no_hanxin/constants';
import { LiubangNoHanxinCover } from './liubang_no_hanxin/LiubangNoHanxinCover';
import { LiubangNoHanxinVideo } from './liubang_no_hanxin/LiubangNoHanxinVideo';
import {
  XY_FPS,
  XY_HEIGHT,
  XY_TOTAL_FRAMES,
  XY_WIDTH,
} from './xiangyu_jiangdong/constants';
import { XiangyuJiangdongCover } from './xiangyu_jiangdong/XiangyuJiangdongCover';
import { XiangyuJiangdongVideo } from './xiangyu_jiangdong/XiangyuJiangdongVideo';
import { QingOpenCover } from './qing_open/QingOpenCover';
import { QingOpenVideo } from './qing_open/QingOpenVideo';
import {
  QO_FPS,
  QO_HEIGHT,
  QO_TOTAL_FRAMES,
  QO_WIDTH,
} from './qing_open/constants';
import { GuomanDemoCover } from './guoman_demo/GuomanDemoCover';
import { GuomanDemoVideo } from './guoman_demo/GuomanDemoVideo';
import {
  GUOMAN_FPS,
  GUOMAN_HEIGHT,
  GUOMAN_TOTAL_FRAMES,
  GUOMAN_WIDTH,
} from './guoman_demo/timeline';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="TimeReverseVertical"
        component={TimeReverseVideo}
        durationInFrames={TR_TOTAL_FRAMES}
        fps={TR_FPS}
        width={TR_WIDTH}
        height={TR_HEIGHT}
        defaultProps={{
          enableAudio: true,
        }}
      />
      <Composition
        id="TimeReverseCover9x16"
        component={TimeReverseCover}
        durationInFrames={1}
        fps={TR_FPS}
        width={TR_WIDTH}
        height={TR_HEIGHT}
        defaultProps={{
          variant: '9x16',
        }}
      />
      <Composition
        id="TimeReverseCover3x4"
        component={TimeReverseCover}
        durationInFrames={1}
        fps={TR_FPS}
        width={1080}
        height={1440}
        defaultProps={{
          variant: '3x4',
        }}
      />
      <Composition
        id="LiubangNoHanxinVertical"
        component={LiubangNoHanxinVideo}
        durationInFrames={LB_TOTAL_FRAMES}
        fps={LB_FPS}
        width={LB_WIDTH}
        height={LB_HEIGHT}
        defaultProps={{
          enableAudio: true,
        }}
      />
      <Composition
        id="LiubangNoHanxinCover9x16"
        component={LiubangNoHanxinCover}
        durationInFrames={1}
        fps={LB_FPS}
        width={LB_WIDTH}
        height={LB_HEIGHT}
        defaultProps={{
          variant: '9x16',
        }}
      />
      <Composition
        id="LiubangNoHanxinCover3x4"
        component={LiubangNoHanxinCover}
        durationInFrames={1}
        fps={LB_FPS}
        width={1080}
        height={1440}
        defaultProps={{
          variant: '3x4',
        }}
      />
      <Composition
        id="XiangyuJiangdongVertical"
        component={XiangyuJiangdongVideo}
        durationInFrames={XY_TOTAL_FRAMES}
        fps={XY_FPS}
        width={XY_WIDTH}
        height={XY_HEIGHT}
        defaultProps={{
          enableAudio: true,
        }}
      />
      <Composition
        id="XiangyuJiangdongCover9x16"
        component={XiangyuJiangdongCover}
        durationInFrames={1}
        fps={XY_FPS}
        width={XY_WIDTH}
        height={XY_HEIGHT}
        defaultProps={{
          variant: '9x16',
        }}
      />
      <Composition
        id="XiangyuJiangdongCover3x4"
        component={XiangyuJiangdongCover}
        durationInFrames={1}
        fps={XY_FPS}
        width={1080}
        height={1440}
        defaultProps={{
          variant: '3x4',
        }}
      />
      <Composition
        id="ZhugeExpeditionVertical"
        component={ZhugeExpeditionVideo}
        durationInFrames={ZG_TOTAL_FRAMES}
        fps={ZG_FPS}
        width={ZG_WIDTH}
        height={ZG_HEIGHT}
        defaultProps={{
          enableAudio: true,
        }}
      />
      <Composition
        id="ZhugeExpeditionCover9x16"
        component={ZhugeExpeditionCover}
        durationInFrames={1}
        fps={ZG_FPS}
        width={ZG_WIDTH}
        height={ZG_HEIGHT}
        defaultProps={{
          variant: '9x16',
        }}
      />
      <Composition
        id="ZhugeExpeditionCover3x4"
        component={ZhugeExpeditionCover}
        durationInFrames={1}
        fps={ZG_FPS}
        width={1080}
        height={1440}
        defaultProps={{
          variant: '3x4',
        }}
      />
      <Composition
        id="QinlingVanishVertical"
        component={QinlingVanishVideo}
        durationInFrames={QL_TOTAL_FRAMES}
        fps={QL_FPS}
        width={QL_WIDTH}
        height={QL_HEIGHT}
        defaultProps={{
          enableAudio: true,
        }}
      />
      <Composition
        id="QinlingVanishCover9x16"
        component={QinlingVanishCover}
        durationInFrames={1}
        fps={QL_FPS}
        width={QL_WIDTH}
        height={QL_HEIGHT}
        defaultProps={{
          variant: '9x16',
        }}
      />
      <Composition
        id="QinlingVanishCover3x4"
        component={QinlingVanishCover}
        durationInFrames={1}
        fps={QL_FPS}
        width={1080}
        height={1440}
        defaultProps={{
          variant: '3x4',
        }}
      />
      <Composition
        id="GlacierMeltVertical"
        component={GlacierMeltVideo}
        durationInFrames={GM_TOTAL_FRAMES}
        fps={GM_FPS}
        width={GM_WIDTH}
        height={GM_HEIGHT}
        defaultProps={{
          enableAudio: true,
        }}
      />
      <Composition
        id="GlacierMeltCover9x16"
        component={GlacierMeltCover}
        durationInFrames={1}
        fps={GM_FPS}
        width={GM_WIDTH}
        height={GM_HEIGHT}
        defaultProps={{
          variant: '9x16',
        }}
      />
      <Composition
        id="GlacierMeltCover3x4"
        component={GlacierMeltCover}
        durationInFrames={1}
        fps={GM_FPS}
        width={1080}
        height={1440}
        defaultProps={{
          variant: '3x4',
        }}
      />
      <Composition
        id="SaharaForestVertical"
        component={SaharaForestVideo}
        durationInFrames={SF_TOTAL_FRAMES}
        fps={SF_FPS}
        width={SF_WIDTH}
        height={SF_HEIGHT}
        defaultProps={{
          enableAudio: true,
        }}
      />
      <Composition
        id="SaharaForestCover9x16"
        component={SaharaForestCover}
        durationInFrames={1}
        fps={SF_FPS}
        width={SF_WIDTH}
        height={SF_HEIGHT}
        defaultProps={{
          variant: '9x16',
        }}
      />
      <Composition
        id="SaharaForestCover3x4"
        component={SaharaForestCover}
        durationInFrames={1}
        fps={SF_FPS}
        width={1080}
        height={1440}
        defaultProps={{
          variant: '3x4',
        }}
      />
      <Composition
        id="Day25hVertical"
        component={Day25hVideo}
        durationInFrames={D25_TOTAL_FRAMES}
        fps={D25_FPS}
        width={D25_WIDTH}
        height={D25_HEIGHT}
        defaultProps={{
          enableAudio: true,
        }}
      />
      <Composition
        id="Day25hCover9x16"
        component={Day25hCover}
        durationInFrames={1}
        fps={D25_FPS}
        width={D25_WIDTH}
        height={D25_HEIGHT}
        defaultProps={{
          variant: '9x16',
        }}
      />
      <Composition
        id="Day25hCover3x4"
        component={Day25hCover}
        durationInFrames={1}
        fps={D25_FPS}
        width={1080}
        height={1440}
        defaultProps={{
          variant: '3x4',
        }}
      />
      <Composition
        id="RiversSwapVertical"
        component={RiversSwapVideo}
        durationInFrames={RS_TOTAL_FRAMES}
        fps={RS_FPS}
        width={RS_WIDTH}
        height={RS_HEIGHT}
        defaultProps={{
          enableAudio: true,
        }}
      />
      <Composition
        id="RiversSwapCover9x16"
        component={RiversSwapCover}
        durationInFrames={1}
        fps={RS_FPS}
        width={RS_WIDTH}
        height={RS_HEIGHT}
        defaultProps={{
          variant: '9x16',
        }}
      />
      <Composition
        id="RiversSwapCover3x4"
        component={RiversSwapCover}
        durationInFrames={1}
        fps={RS_FPS}
        width={1080}
        height={1440}
        defaultProps={{
          variant: '3x4',
        }}
      />
      <Composition
        id="PacificRise50m"
        component={PacificVideo}
        durationInFrames={PF_TOTAL_FRAMES}
        fps={PF_FPS}
        width={PF_WIDTH}
        height={PF_HEIGHT}
        defaultProps={{
          enableAudio: true,
        }}
      />
      <Composition
        id="PacificCover16x9"
        component={PacificCover}
        durationInFrames={1}
        fps={PF_FPS}
        width={PF_WIDTH}
        height={PF_HEIGHT}
        defaultProps={{
          variant: '16x9',
        }}
      />
      <Composition
        id="PacificCover3x4"
        component={PacificCover}
        durationInFrames={1}
        fps={PF_FPS}
        width={1080}
        height={1440}
        defaultProps={{
          variant: '3x4',
        }}
      />
      <Composition
        id="QingOpenWorld"
        component={QingOpenVideo}
        durationInFrames={QO_TOTAL_FRAMES}
        fps={QO_FPS}
        width={QO_WIDTH}
        height={QO_HEIGHT}
        defaultProps={{
          enableAudio: true,
        }}
      />
      <Composition
        id="QingOpenCover16x9"
        component={QingOpenCover}
        durationInFrames={1}
        fps={QO_FPS}
        width={QO_WIDTH}
        height={QO_HEIGHT}
        defaultProps={{
          variant: '16x9',
        }}
      />
      <Composition
        id="QingOpenCover3x4"
        component={QingOpenCover}
        durationInFrames={1}
        fps={QO_FPS}
        width={1080}
        height={1440}
        defaultProps={{
          variant: '3x4',
        }}
      />
      <Composition
        id="TibetPlainWorld"
        component={TibetVideo}
        durationInFrames={TP_TOTAL_FRAMES}
        fps={TP_FPS}
        width={TP_WIDTH}
        height={TP_HEIGHT}
        defaultProps={{
          enableAudio: true,
        }}
      />
      <Composition
        id="TibetPlainCover16x9"
        component={TibetCover}
        durationInFrames={1}
        fps={TP_FPS}
        width={TP_WIDTH}
        height={TP_HEIGHT}
        defaultProps={{
          variant: '16x9',
        }}
      />
      <Composition
        id="TibetPlainCover3x4"
        component={TibetCover}
        durationInFrames={1}
        fps={TP_FPS}
        width={1080}
        height={1440}
        defaultProps={{
          variant: '3x4',
        }}
      />
      <Composition
        id="QinNeverFell"
        component={QinVideo}
        durationInFrames={QN_TOTAL_FRAMES}
        fps={QN_FPS}
        width={QN_WIDTH}
        height={QN_HEIGHT}
        defaultProps={{
          enableAudio: true,
        }}
      />
      <Composition
        id="QinCover16x9"
        component={QinCover}
        durationInFrames={1}
        fps={QN_FPS}
        width={QN_WIDTH}
        height={QN_HEIGHT}
        defaultProps={{
          variant: '16x9',
        }}
      />
      <Composition
        id="QinCover3x4"
        component={QinCover}
        durationInFrames={1}
        fps={QN_FPS}
        width={1080}
        height={1440}
        defaultProps={{
          variant: '3x4',
        }}
      />
      <Composition
        id="ThreeMoonsEarth"
        component={ThreeMoonsVideo}
        durationInFrames={TM_TOTAL_FRAMES}
        fps={TM_FPS}
        width={TM_WIDTH}
        height={TM_HEIGHT}
        defaultProps={{
          enableAudio: true,
        }}
      />
      <Composition
        id="ThreeMoonsCover16x9"
        component={ThreeMoonsCover}
        durationInFrames={1}
        fps={TM_FPS}
        width={TM_WIDTH}
        height={TM_HEIGHT}
        defaultProps={{
          variant: '16x9',
        }}
      />
      <Composition
        id="ThreeMoonsCover3x4"
        component={ThreeMoonsCover}
        durationInFrames={1}
        fps={TM_FPS}
        width={1080}
        height={1440}
        defaultProps={{
          variant: '3x4',
        }}
      />
      <Composition
        id="SupercontinentWorld"
        component={SupercontinentVideo}
        durationInFrames={SC_TOTAL_FRAMES}
        fps={SC_FPS}
        width={SC_WIDTH}
        height={SC_HEIGHT}
        defaultProps={{
          enableAudio: true,
        }}
      />
      <Composition
        id="SupercontinentCover16x9"
        component={SupercontinentCover}
        durationInFrames={1}
        fps={SC_FPS}
        width={SC_WIDTH}
        height={SC_HEIGHT}
        defaultProps={{
          variant: '16x9',
        }}
      />
      <Composition
        id="SupercontinentCover3x4"
        component={SupercontinentCover}
        durationInFrames={1}
        fps={SC_FPS}
        width={1080}
        height={1440}
        defaultProps={{
          variant: '3x4',
        }}
      />
      <Composition
        id="EarthStopSpinning"
        component={EarthStopVideo}
        durationInFrames={ES_TOTAL_FRAMES}
        fps={ES_FPS}
        width={ES_WIDTH}
        height={ES_HEIGHT}
        defaultProps={{
          enableAudio: true,
        }}
      />
      <Composition
        id="EarthStopCover16x9"
        component={EarthStopCover}
        durationInFrames={1}
        fps={ES_FPS}
        width={ES_WIDTH}
        height={ES_HEIGHT}
        defaultProps={{
          variant: '16x9',
        }}
      />
      <Composition
        id="EarthStopCover3x4"
        component={EarthStopCover}
        durationInFrames={1}
        fps={ES_FPS}
        width={1080}
        height={1440}
        defaultProps={{
          variant: '3x4',
        }}
      />
      <Composition
        id="ImperialExamination"
        component={KejuVideo}
        durationInFrames={KEJU_TOTAL_FRAMES}
        fps={KEJU_FPS}
        width={KEJU_WIDTH}
        height={KEJU_HEIGHT}
        defaultProps={{
          enableAudio: true,
        }}
      />
      <Composition
        id="ImperialExamCover16x9"
        component={KejuCover}
        durationInFrames={1}
        fps={KEJU_FPS}
        width={KEJU_WIDTH}
        height={KEJU_HEIGHT}
        defaultProps={{
          variant: '16x9',
        }}
      />
      <Composition
        id="ImperialExamCover3x4"
        component={KejuCover}
        durationInFrames={1}
        fps={KEJU_FPS}
        width={1080}
        height={1440}
        defaultProps={{
          variant: '3x4',
        }}
      />
      <Composition
        id="SpringAutumnWarringStates"
        component={SpringAutumnVideo}
        durationInFrames={SA_TOTAL_FRAMES}
        fps={SA_FPS}
        width={SA_WIDTH}
        height={SA_HEIGHT}
        defaultProps={{
          enableAudio: true,
        }}
      />
      <Composition
        id="SpringAutumnCover16x9"
        component={SpringAutumnCover}
        durationInFrames={1}
        fps={SA_FPS}
        width={SA_WIDTH}
        height={SA_HEIGHT}
        defaultProps={{
          variant: '16x9',
        }}
      />
      <Composition
        id="SpringAutumnCover3x4"
        component={SpringAutumnCover}
        durationInFrames={1}
        fps={SA_FPS}
        width={1080}
        height={1440}
        defaultProps={{
          variant: '3x4',
        }}
      />
      <Composition
        id="BedtimeProcrastination"
        component={BedtimeVideo}
        durationInFrames={BEDTIME_TOTAL_FRAMES}
        fps={BEDTIME_FPS}
        width={BEDTIME_WIDTH}
        height={BEDTIME_HEIGHT}
        defaultProps={{
          enableAudio: true,
        }}
      />
      <Composition
        id="UniversalRituals"
        component={RitualsVideo}
        durationInFrames={RITUAL_TOTAL_FRAMES}
        fps={RITUAL_FPS}
        width={RITUAL_WIDTH}
        height={RITUAL_HEIGHT}
        defaultProps={{
          enableAudio: true,
        }}
      />
      <Composition
        id="ErgodicityParadox"
        component={ErgodicityVideo}
        durationInFrames={ERGO_TOTAL_FRAMES}
        fps={ERGO_FPS}
        width={ERGO_WIDTH}
        height={ERGO_HEIGHT}
        defaultProps={{
          enableAudio: true,
        }}
      />
      <Composition
        id="BraessParadox"
        component={BraessNewVideo}
        durationInFrames={BRAESS_TOTAL_FRAMES}
        fps={BRAESS_FPS}
        width={BRAESS_WIDTH}
        height={BRAESS_HEIGHT}
        defaultProps={{
          enableAudio: true,
        }}
      />
      <Composition
        id="BraessCover16x9"
        component={BraessCover}
        durationInFrames={1}
        fps={BRAESS_FPS}
        width={BRAESS_WIDTH}
        height={BRAESS_HEIGHT}
        defaultProps={{
          variant: '16x9',
        }}
      />
      <Composition
        id="BraessCover3x4"
        component={BraessCover}
        durationInFrames={1}
        fps={BRAESS_FPS}
        width={1080}
        height={1440}
        defaultProps={{
          variant: '3x4',
        }}
      />
      <Composition
        id="GuomanDemoVertical"
        component={GuomanDemoVideo}
        durationInFrames={GUOMAN_TOTAL_FRAMES}
        fps={GUOMAN_FPS}
        width={GUOMAN_WIDTH}
        height={GUOMAN_HEIGHT}
        defaultProps={{
          enableAudio: true,
        }}
      />
      <Composition
        id="GuomanDemoCover9x16"
        component={GuomanDemoCover}
        durationInFrames={1}
        fps={GUOMAN_FPS}
        width={GUOMAN_WIDTH}
        height={GUOMAN_HEIGHT}
      />
    </>
  );
};
