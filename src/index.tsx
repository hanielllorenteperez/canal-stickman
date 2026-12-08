import React from "react";
import { Composition, registerRoot } from "remotion";
import { Logo, Portada } from "./titanic/Canal";
import { Miniatura } from "./titanic/Miniatura";
import { Titanic, TOTAL } from "./titanic/Titanic";
import { dur, ESCENAS, FPS, Video } from "./Video";
import { Quiz, tiempos } from "./quiz/Quiz";
import muestra1 from "./quiz/muestra-1.json";
import { LogoQuiz, PortadaQuiz } from "./quiz/CanalQuiz";

const Raiz: React.FC = () => (
  <>
    <Composition id="Muestra" component={Video} fps={FPS} width={1920} height={1080}
      durationInFrames={ESCENAS.reduce((s, e) => s + dur(e), 0)} />
    <Composition id="Titanic" component={Titanic} fps={FPS} width={1920} height={1080} durationInFrames={TOTAL} />
    <Composition id="MiniaturaTitanic" component={Miniatura} fps={FPS} width={1920} height={1080} durationInFrames={30} />
    <Composition id="Logo" component={Logo} fps={FPS} width={800} height={800} durationInFrames={30} />
    <Composition id="Portada" component={Portada} fps={FPS} width={2048} height={1152} durationInFrames={30} />
    <Composition id="QuizMuestra" component={Quiz} fps={30} width={1080} height={1920}
      durationInFrames={tiempos(muestra1 as any).total} defaultProps={{ d: muestra1 as any }} />
    <Composition id="QuizAuto" component={Quiz} fps={30} width={1080} height={1920}
      durationInFrames={tiempos(muestra1 as any).total} defaultProps={{ d: muestra1 as any }}
      calculateMetadata={({ props }) => ({ durationInFrames: tiempos((props as any).d).total })} />
    <Composition id="LogoQuiz" component={LogoQuiz} fps={30} width={800} height={800} durationInFrames={30} />
    <Composition id="PortadaQuiz" component={PortadaQuiz} fps={30} width={2048} height={1152} durationInFrames={30} />
  </>
);

registerRoot(Raiz);
