"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, X } from "lucide-react";
import { projects, type Project } from "@/lib/data";

function ProjectDialog({ project, close }: { project: Project; close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const reduceMotion = useReducedMotion();
  useEffect(() => {
    const element = dialog.current;
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    element?.showModal();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      element?.close();
      document.body.style.overflow = previousOverflow;
      previousFocus?.focus({ preventScroll: true });
    };
  }, []);
  return createPortal(<dialog ref={dialog} className="project-dialog" aria-labelledby="project-dialog-title" onCancel={event => { event.preventDefault(); close(); }} onClick={event => { if (event.target === event.currentTarget) close(); }} onKeyDown={event => {
    if (event.key !== "Tab") return;
    const targets = event.currentTarget.querySelectorAll<HTMLElement>('button:not([disabled]), a[href]');
    const first = targets[0];
    const last = targets[targets.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last?.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first?.focus();
    }
  }}>
    <div className="dialog-toolbar">
      <button className="dialog-close icon-button" onClick={close} aria-label="Close project details" autoFocus><X size={21} /></button>
    </div>
    <motion.div className="dialog-inner" initial={reduceMotion ? false : { opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }}>
      <span className="dialog-category">{project.category}</span>
      <h2 id="project-dialog-title">{project.title}</h2>
      <p>{project.details}</p>
      <h3>My contribution</h3>
      <ul className="contributions">{project.contribution.map(item => <li key={item}><Check size={17} /><span>{item}</span></li>)}</ul>
      <div className="dialog-tags">{project.tags.map(tag => <span key={tag}>{tag}</span>)}</div>
      {project.links.length ? <div className="dialog-links">{project.links.map(link => <a key={link.href} href={link.href} target="_blank" rel="noreferrer" className="button">{link.label}<ArrowUpRight size={16} /><span className="sr-only"> (opens in a new tab)</span></a>)}</div> : <p className="project-research-note">Research in progress. A public repository is not available yet.</p>}
    </motion.div>
  </dialog>, document.body);
}

export function Projects() {
  const [selected, setSelected] = useState<Project | null>(null);
  const track = useRef<HTMLDivElement>(null);
  const [canGoBack, setCanGoBack] = useState(false);
  const [canGoForward, setCanGoForward] = useState(true);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const element = track.current;
    if (!element) return;
    const updateControls = () => {
      const startInset = parseFloat(getComputedStyle(element).paddingLeft) || 0;
      setCanGoBack(element.scrollLeft > startInset + 2);
      setCanGoForward(element.scrollLeft + element.clientWidth < element.scrollWidth - 2);
    };
    updateControls();
    element.addEventListener("scroll", updateControls, { passive: true });
    const observer = new ResizeObserver(updateControls);
    observer.observe(element);
    return () => {
      element.removeEventListener("scroll", updateControls);
      observer.disconnect();
    };
  }, []);

  function scrollProjects(direction: -1 | 1) {
    const element = track.current;
    if (!element) return;
    const cardWidth = element.firstElementChild?.getBoundingClientRect().width ?? element.clientWidth;
    const gap = parseFloat(getComputedStyle(element).columnGap) || 0;
    element.scrollBy({ left: direction * (cardWidth + gap), behavior: reduceMotion ? "instant" : "smooth" });
  }

  return <>
    <div className="project-carousel-controls">
      <p>Scroll to explore the projects</p>
      <div className="project-carousel-buttons">
        <button type="button" className="icon-button" aria-label="Previous projects" aria-controls="project-carousel" disabled={!canGoBack} onClick={() => scrollProjects(-1)}><ArrowLeft size={20} /></button>
        <button type="button" className="icon-button" aria-label="Next projects" aria-controls="project-carousel" disabled={!canGoForward} onClick={() => scrollProjects(1)}><ArrowRight size={20} /></button>
      </div>
    </div>
    <div className="project-grid" id="project-carousel" ref={track} role="region" aria-label="Selected projects; scroll horizontally to explore" tabIndex={0}>{projects.map(project => <button key={project.id} className={`project-card project-${project.color}`} onClick={() => setSelected(project)} aria-label={`Explore ${project.title}`}>
      <div className="project-card-copy"><div className="project-card-topline"><span>{project.category}</span><span className="project-arrow"><ArrowUpRight size={20} /></span></div><h3>{project.cardTitle ?? project.title}</h3><p>{project.description}</p><div className="project-tags">{project.tags.map(tag => <span key={tag}>{tag}</span>)}</div></div>
      <span className="project-action">Explore project <ArrowUpRight size={15} /></span>
    </button>)}</div>
    <AnimatePresence>{selected ? <ProjectDialog key={selected.id} project={selected} close={() => setSelected(null)} /> : null}</AnimatePresence>
  </>;
}
