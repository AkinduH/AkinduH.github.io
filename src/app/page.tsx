import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowUpRight, BookOpen, CalendarDays, Download, Github, GraduationCap, Heart, Linkedin, Mail, Trophy, Users } from "lucide-react";
import { Navigation } from "@/components/navigation";
import { HeroArt } from "@/components/hero-art";
import { Divider, Ribbon, Selection, Star } from "@/components/design";
import { Projects } from "@/components/projects";
import { SkillsStrip } from "@/components/skills-strip";
import { awards, profile, publications } from "@/lib/data";

export default function Home() {
  return <>
    <a className="skip-link" href="#main">Skip to content</a>
    <div className="hero-wrap" id="top">
      <Navigation />
      <main id="main">
        <div className="hero-frame">
        <section className="hero shell" aria-labelledby="hero-title">
          <div className="hero-copy">
            <h1 id="hero-title">Hi I&apos;m <Selection>Akindu</Selection><br />Himan<span className="name-period">.</span></h1>
            <p className="hero-description">An AI & software engineer turning complex problems<br className="desktop-break" /> into thoughtful, intelligent experiences.</p>
            <a className="button hero-download" href="/Akindu_Himan_CV.pdf" download>Download CV<Download size={15} /></a>
            <a href="#projects" className="hero-scroll"><span>Curious? Take a look around.</span><ArrowDown size={15} /></a>
          </div>
          <div className="hero-visual"><HeroArt /></div>
        </section>
        </div>
        <SkillsStrip />
        <section className="about-section section" id="about" aria-labelledby="about-title">
          <div className="shell">
            <h2 id="about-title" className="section-heading">Get to know <Selection label="Akindu">Me</Selection></h2>
            <p className="about-intro">I build AI-powered systems, RAG architectures, and agentic frameworks, connecting AI research with practical software engineering.</p>
            <div className="about-facts">
              <div className="fact-row about-fact-group"><h3><GraduationCap className="fact-icon gold" size={23} />Education</h3><div><h4>University of Moratuwa <span>2023 — Present</span></h4><p>B.Sc. Engineering (Hons), Computer Science & Engineering</p><p>Specialized in Data Science</p></div></div>
              <div className="fact-row about-fact-group"><h3><Users className="fact-icon mint" size={23} />Leadership</h3><div className="leadership-grid">
                <div className="leadership-org">
                  <h4>CSE Student Society (CSESS)</h4>
                  <p className="leadership-role">Executive Secretary<span className="role-dates">Jul 2026 - Present</span></p>
                  <p className="leadership-role">Director of Event Operations<span className="role-dates">Jul 2025 - Jun 2026</span></p>
                </div>
                <div className="leadership-org">
                  <h4>Computer Society, IEEE UoM Student Branch</h4>
                  <p className="leadership-role">Webmaster<span className="role-dates">Jan 2026 - Present</span></p>
                  <p className="leadership-role">Events Committee Member<span className="role-dates">Apr 2025 - Dec 2025</span></p>
                </div>
                <div className="leadership-org">
                  <h4>CSE Hit the Grounds 2026</h4>
                  <p className="leadership-role leadership-role-with-link">Chairperson<Link className="leadership-read" href="/thoughts/my-journey-with-cse-hit-the-grounds/">Read<ArrowUpRight size={14} aria-hidden="true" /><span className="sr-only"> about CSE Hit the Grounds</span></Link></p>
                </div>
                <div className="leadership-org">
                  <h4>Data Crunch by CSE Codejam 2024</h4>
                  <p className="leadership-role leadership-role-with-link">Competition Lead<Link className="leadership-read" href="/thoughts/behind-the-scenes-of-data-crunch-2025-turning-data-into-a-story/">Read<ArrowUpRight size={14} aria-hidden="true" /><span className="sr-only"> about Data Crunch</span></Link></p>
                </div>
              </div></div>
            </div>
          </div>
        </section>
        <Divider />
        <section className="experience-section section shell" id="experience" aria-labelledby="experience-title">
          <h2 className="section-heading" id="experience-title"><Ribbon>Experience</Ribbon></h2>
          <div className="experience-grid">
            <article className="experience-card">
              <div className="experience-meta"><span>Nov 2025 — Jun 2026</span></div>
              <h3>Software Engineering Intern</h3>
              <p className="experience-employer">Choreo Labs <span>(Formerly WSO2)</span></p>
              <p className="experience-company">IAM Business Unit · AI Team</p>
              <ul><li>Built the Agent Auth Playground to explore identity and access management for AI agents.</li><li>Developed a graph-based, multi-repo knowledge base and agents for engineering intelligence.</li><li>Contributed to secure Asgardeo + AI Gateway integrations.</li></ul>
              <div className="experience-links">
                <a className="text-link" href="https://www.npmjs.com/package/agent-auth-playground" target="_blank" rel="noreferrer">Explore Agent Auth Playground<ArrowUpRight size={15} /><span className="sr-only"> (opens in a new tab)</span></a>
                <a className="text-link" href="https://choreolabs.com/blogs/elevating-ai-gateway-security-and-control-llm-access-with-agentid/" target="_blank" rel="noreferrer">Read my AI Gateway security blog<ArrowUpRight size={15} /><span className="sr-only"> (opens in a new tab)</span></a>
              </div>
            </article>
            <article className="experience-card"><div className="experience-meta"><span>Teaching experience</span><GraduationCap size={24} className="mint" /></div><h3>Teaching Assistant</h3><p className="experience-employer">University of Moratuwa</p><p className="experience-company">Data Science Engineering Project</p><p className="teaching-description">Teaching Assistant for the Data Science Engineering Project course for Semester 5 students.</p></article>
          </div>
        </section>
        <Divider reverse />
        <section className="projects-section section shell" id="projects" aria-labelledby="projects-title">
          <h2 className="section-heading" id="projects-title">Some of the <Selection>projects</Selection> I&apos;ve built</h2>
          <p className="section-subtitle">Real problems. A little curiosity. A lot of building.</p>
          <Projects />
          <a className="more-work" href={profile.github} target="_blank" rel="noreferrer"><Github size={17} />There&apos;s more where that came from<ArrowUpRight size={16} /><span className="sr-only"> on GitHub (opens in a new tab)</span></a>
        </section>
        <Divider />
        <section className="research-section section shell" id="research" aria-labelledby="research-title">
          <h2 className="section-heading" id="research-title">A curious mind. <Selection>Published.</Selection></h2>
          <p className="section-subtitle">Exploring how language models can be more useful, and more reliable.</p>
          <div className="publications">{publications.map(paper => <a href={paper.href} key={paper.title} className="publication" target="_blank" rel="noreferrer"><span className="paper-icon"><BookOpen size={22} /></span><div><span className="publication-venue">{paper.venue}</span><h3>{paper.title}</h3><p>{paper.description}</p></div><ArrowUpRight className="publication-arrow" size={22} /><span className="sr-only"> (opens in a new tab)</span></a>)}</div>
          <div className="recognition"><div className="recognition-title"><Trophy size={25} /><h3>A few proud moments</h3></div><div className="awards">{awards.map(award => <div key={award.title}><span>{award.place}</span><h4>{award.title}</h4><p>{award.href ? <>{award.detail.slice(0, award.detail.lastIndexOf(" "))} <span className="award-link-tail">{award.detail.slice(award.detail.lastIndexOf(" ") + 1)} <a className="award-link" href={award.href} target="_blank" rel="noopener noreferrer" aria-label={`Read more about ${award.title} (opens in a new tab)`}><ArrowUpRight size={17} aria-hidden="true" /></a></span></> : award.detail}</p></div>)}</div></div>
        </section>
        <section className="contact-section shell" id="contact" aria-labelledby="contact-title">
          <div className="contact-star"><Star /></div>
          <h2 id="contact-title"><span>Have something in mind?</span><br />Let&apos;s build something meaningful.<br /><span>Or simply start with a hello.</span></h2>
          <a className="contact-email" href={`mailto:${profile.email}`}><span className="mail-icon"><Mail size={23} /><Heart size={10} fill="currentColor" /></span><span className="contact-email-address">{profile.email}</span><ArrowUpRight size={19} /></a>
          <div className="contact-booking"><a className="button" href="https://calendar.app.google/1FSYgRwGEWPKJrQx6" target="_blank" rel="noopener noreferrer"><CalendarDays size={18} aria-hidden="true" />Book a meeting<ArrowUpRight size={16} aria-hidden="true" /><span className="sr-only"> (opens in a new tab)</span></a></div>
          <div className="social-links" aria-label="Social profiles"><a href={profile.github} target="_blank" rel="noreferrer" aria-label="GitHub (opens in a new tab)"><Github size={23} /></a><a href={profile.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn (opens in a new tab)"><Linkedin size={22} /></a><a href={profile.kaggle} target="_blank" rel="noreferrer" aria-label="Kaggle (opens in a new tab)"><Image src="/brands/kaggle.png" alt="" width={24} height={24} unoptimized /></a><a href={profile.huggingface} target="_blank" rel="noreferrer" aria-label="Hugging Face (opens in a new tab)"><Image src="/brands/huggingface.svg" alt="" width={28} height={26} /></a></div>
          <p className="contact-location">Based in Sri Lanka. Thinking beyond borders.</p>
        </section>
      </main>
    </div>
    <footer className="site-footer shell"><span>© {new Date().getFullYear()} Akindu Himan</span><span>Made with intention <Star /></span><a href="#" aria-label="Back to top">Back to top <ArrowUpRight size={14} /></a></footer>
  </>;
}
