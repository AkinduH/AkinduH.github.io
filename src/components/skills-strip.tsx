"use client";

import { useState } from "react";
import { Pause, Play } from "lucide-react";
import { technologies } from "@/lib/data";
import { Star } from "./design";

export function SkillsStrip() {
  const [paused, setPaused] = useState(false);
  return <div className="skills-strip" data-paused={paused}>
    <div className="skills-scroll" role="region" aria-label="Technical skills; scroll horizontally for more" tabIndex={0}>
      <div className="skills-track">
        {[false, true].map(duplicate => <ul className="skills-group" key={String(duplicate)} aria-hidden={duplicate || undefined}>
          {technologies.map(tech => <li className="skill-item" key={tech}>{tech}<Star /></li>)}
        </ul>)}
      </div>
    </div>
    <button type="button" className="skills-toggle" aria-label={paused ? "Play skills animation" : "Pause skills animation"} aria-pressed={paused} onClick={() => setPaused(!paused)}>
      {paused ? <Play size={17} /> : <Pause size={17} />}
    </button>
  </div>;
}
