import React from "react";
import { Composition, registerRoot } from "remotion";
import { Titanic, TOTAL } from "./titanic/Titanic";
import { dur, ESCENAS, FPS, Video } from "./Video";

const Raiz: React.FC = () => (
  <>
    <Composition id="Muestra" component={Video} fps={FPS} width={1920} height={1080}
      durationInFrames={ESCENAS.reduce((s, e) => s + dur(e), 0)} />
    <Composition id="Titanic" component={Titanic} fps={FPS} width={1920} height={1080} durationInFrames={TOTAL} />
  </>
);

registerRoot(Raiz);
