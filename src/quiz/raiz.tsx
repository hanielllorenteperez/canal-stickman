// Entrada solo para la fábrica del quiz (no depende de los vídeos de historia).
import React from "react";
import { Composition, registerRoot } from "remotion";
import { Quiz, tiempos } from "./Quiz";
import muestra1 from "./muestra-1.json";

const Raiz: React.FC = () => (
  <Composition id="QuizAuto" component={Quiz} fps={30} width={1080} height={1920}
    durationInFrames={tiempos(muestra1 as any).total} defaultProps={{ d: muestra1 as any }}
    calculateMetadata={({ props }) => ({ durationInFrames: tiempos((props as any).d).total })} />
);

registerRoot(Raiz);
