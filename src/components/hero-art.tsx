"use client";

import { motion, useReducedMotion } from "framer-motion";
import Image from "next/image";
import { BrainCircuit, ChartNoAxesCombined, Code2, Network } from "lucide-react";
import portrait from "../../public/images/Image-Me.png";

export function HeroArt() {
  const reduceMotion = useReducedMotion();
  return <motion.div className="hero-art portrait-art" initial={false} animate={reduceMotion ? { y: 0 } : { y: [8, 0] }} transition={{ duration: 1, ease: "easeOut" }}>
    <div className="portrait-backplate" aria-hidden="true" />
    <div className="portrait-crop">
      <Image
        src={portrait}
        alt="Akindu Himan"
        sizes="(max-width: 700px) 140vw, (max-width: 1000px) 70vw, 750px"
        preload
        className="portrait-image"
      />
    </div>
    <span className="portrait-label portrait-label-ai"><BrainCircuit size={19} aria-hidden="true" />AI Engineering</span>
    <span className="portrait-label portrait-label-ml"><Network size={19} aria-hidden="true" />Machine Learning</span>
    <span className="portrait-label portrait-label-data"><ChartNoAxesCombined size={19} aria-hidden="true" />Data Science</span>
    <span className="portrait-label portrait-label-software"><Code2 size={19} aria-hidden="true" />Software Engineering</span>
  </motion.div>;
}
