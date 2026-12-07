"use client";

import { useRef, useSyncExternalStore, type KeyboardEvent } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import ScrollIndicator from "@/components/ui/ScrollIndicator";

type Project = {
  id: string;
  title: string;
  type: string;
  year: string;
  color: string;
  accent: string;
  border: string;
  bgHover: string;
  arrowHover: string;
  repoPrivate: boolean;
  /** shown in place of the GitHub link when the repository is private */
  privateNote?: string;
  repo: string;
  description: string;
  techStack: string[];
  features: string[];
  image: string;
  imageAlt: string;
  /** link to the matching part of the research page */
  see?: { label: string; href: string };
};

// The site's own public contact address (also on the home page)
const CONTACT = "jamesowenswildlife@gmail.com";

// --- PROJECT DATA ---
const PROJECTS: Project[] = [
  {
    id: "01",
    title: "Central Place Forager Model",
    type: "Ecological modelling",
    year: "2025",
    color: "from-purple-400 to-indigo-400",
    accent: "text-indigo-400",
    border: "border-indigo-500",
    bgHover: "hover:bg-indigo-500/10",
    arrowHover: "group-hover:text-indigo-400",
    repoPrivate: false,
    description:
      "An individual/agent-based model simulating movement behaviour of a central place foraging (CPF) species in a dynamic ecosystem.",
    techStack: ["R", "terra", "tidyverse", "R6", "sf"],
    repo: "https://github.com/jamesowensdev/cpf_simulation",
    features: [
      "Multistate model simulating CPF movement behaviour through correlated random walks.",
      "The agent interacts with the environment, reading in raster data to determine the forage quality in a given location.",
      "Simulates camera trap array monitoring, with imperfect reverse sigmoid detection chance.",
    ],
    image: "/barn_owl.jpg",
    imageAlt: "A barn owl",
    see: { label: "See the model in action", href: "/research#step-viewer" },
  },
  {
    id: "02",
    title: "Geographic Profiling Analysis",
    type: "Data-modelling pipeline",
    year: "2026",
    color: "from-orange-500 to-yellow-400",
    accent: "text-orange-400",
    border: "border-orange-500",
    bgHover: "hover:bg-orange-500/10",
    arrowHover: "group-hover:text-orange-400",
    repoPrivate: true,
    privateNote: "Protected pending paper submission.",
    description:
      "A complete cross-language modelling pipeline for geographic profiling analysis.",
    techStack: [
      "Python",
      "pandas",
      "numpy",
      "rasterio",
      "matplotlib",
      "R",
      "tidyverse",
      "sf",
      "terra",
    ],
    repo: "https://github.com/jamesowensdev/phd_gp_eval",
    features: [
      "Agent based model written in Python, with agent interactions and environmental raster data.",
      "Multiple sampling methods to simulate a variety of detection methods along agent paths.",
      "Bayesian geographic profiling analysis in R using the `tidyverse` and `sf` packages.",
      "Hit Score comparisons to evaluate model performance for different detection methods.",
    ],
    image: "/projects/gp-landscapes.jpg",
    imageAlt:
      "Three simulated landscapes, each with a nest, a home range ring and an animal's track",
    see: { label: "See the simulated runs", href: "/research#next-steps" },
  },
  {
    id: "03",
    title: "Interactive Research Portfolio",
    type: "Web development",
    year: "2026",
    color: "from-yellow-300 to-orange-500",
    accent: "text-yellow-300",
    border: "border-yellow-400",
    bgHover: "hover:bg-yellow-400/10",
    arrowHover: "group-hover:text-yellow-300",
    repoPrivate: false,
    description: "The website you are currently viewing!",
    techStack: [
      "Next.js",
      "React",
      "TypeScript",
      "Tailwind CSS",
      "Framer Motion",
      "Canvas API",
    ],
    repo: "https://github.com/jamesowensdev/portfolio",
    features: [
      "Algorithmically driven Canvas and SVG animations calculating spatial dynamics at 60fps.",
      "Responsive design with a scroll-driven sky that moves from sunset to night, and a canvas flock of starlings that scatters from the cursor.",
    ],
    image: "/projects/portfolio.jpg",
    imageAlt:
      "The portfolio home page: a murmuration of starlings over a sunset sky",
  },
  {
    id: "04",
    title: "Autonomous Research Pipeline",
    type: "RAG ingestion engine",
    year: "2026",
    color: "from-teal-300 to-emerald-400",
    accent: "text-teal-300",
    border: "border-teal-400",
    bgHover: "hover:bg-teal-400/10",
    arrowHover: "group-hover:text-teal-300",
    repoPrivate: true,
    privateNote: "Pending some tidying and base feature additions.",
    description:
      "Autonomous research pipeline to parse, tag and summarise academic papers using locally hosted LLMs.",
    techStack: [
      "Rust",
      "Tauri",
      "Svelte",
      "TypeScript",
      "Gemma-4",
      "LM Studio",
      "Obsidian",
      "Tokio",
      "Reqwest",
      "Serde",
    ],
    repo: "https://github.com/jamesowensdev/phd-research-pipeline",
    features: [
      "Event-driven ingestion engine: utilises a multi-threaded Rust notify watcher to create a low-latency drop-zone architecture.",
      "PDF-to-Markdown pipeline: implements TextPipeline to solve the multi-column layout problem inherent in academic PDFs, and prepares the text for ingestion into the RAG system.",
      "RAG ingestion engine: ingests md content into a local vector database for efficient retrieval and summarisation.",
      "Private edge-AI orchestration: a local-only inference loop using Gemma-4 models on NVIDIA Blackwell hardware.",
    ],
    image: "/rust.png",
    imageAlt: "The Rust logo",
  },
];

// The selected project lives in the URL hash (#project=02), so a project can be
// linked to and the choice survives a refresh.
const subscribeHash = (cb: () => void) => {
  window.addEventListener("hashchange", cb);
  return () => window.removeEventListener("hashchange", cb);
};
const readHash = () => window.location.hash;
const serverHash = () => "";

function selectProject(id: string) {
  window.history.replaceState(null, "", `#project=${id}`);
  window.dispatchEvent(new Event("hashchange"));
}

function ArrowIcon({ className }: { className: string }) {
  return (
    <svg
      className={className}
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2"
        d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
      />
    </svg>
  );
}

export default function ProjectsPage() {
  const hash = useSyncExternalStore(subscribeHash, readHash, serverHash);
  const wanted = /project=(\d+)/.exec(hash)?.[1];
  const activeProject = PROJECTS.find((p) => p.id === wanted) ?? PROJECTS[0];
  const activeProjectId = activeProject.id;

  const scrollRef = useRef<HTMLElement>(null);
  const viewerRef = useRef<HTMLElement>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const openProject = (id: string) => {
    selectProject(id);
    viewerRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  // arrow keys, Home and End move between the tabs
  const onTabKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const i = PROJECTS.findIndex((p) => p.id === activeProjectId);
    let next = i;
    if (e.key === "ArrowDown" || e.key === "ArrowRight") {
      next = (i + 1) % PROJECTS.length;
    } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
      next = (i - 1 + PROJECTS.length) % PROJECTS.length;
    } else if (e.key === "Home") {
      next = 0;
    } else if (e.key === "End") {
      next = PROJECTS.length - 1;
    } else {
      return;
    }
    e.preventDefault();
    selectProject(PROJECTS[next].id);
    tabRefs.current[next]?.focus();
  };

  return (
    <main
      ref={scrollRef}
      className="h-[100dvh] w-full overflow-y-auto snap-y snap-proximity md:snap-mandatory text-[#ECF0F1] relative selection:bg-orange-500/30 scroll-smooth"
    >
      <style
        dangerouslySetInnerHTML={{
          __html: `
        .viewer-scroll::-webkit-scrollbar { width: 6px; }
        .viewer-scroll::-webkit-scrollbar-track { background: rgba(255, 255, 255, 0.02); border-radius: 4px; }
        .viewer-scroll::-webkit-scrollbar-thumb { background: rgba(255, 255, 255, 0.1); border-radius: 4px; }
        .viewer-scroll::-webkit-scrollbar-thumb:hover { background: rgba(249, 115, 22, 0.5); }
      `,
        }}
      />

      <div className="max-w-6xl mx-auto relative z-10 w-full">
        {/* =========================================
            SNAP SECTION 01: HEADER
        ========================================= */}
        <section className="min-h-[100dvh] w-full snap-start flex flex-col justify-start md:justify-center px-6 pt-24 pb-16 md:pt-20 md:pb-24 relative">
          <header className="mb-6 md:mb-8">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5 }}
              className="flex items-center gap-4 mb-4"
            >
              <div className="h-px w-8 md:w-12 bg-yellow-400" />
              <span className="text-xs md:text-xs tracking-wide text-yellow-300">
                Projects
              </span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="text-4xl sm:text-5xl md:text-7xl font-bold tracking-tighter "
            >
              Technical Projects
            </motion.h1>
          </header>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="w-full"
          >
            <div className="bg-black/25 backdrop-blur-md border border-white/10 rounded-sm p-6 md:p-8 shadow-2xl prose prose-invert max-w-none">
              <p className="text-lg md:text-xl leading-relaxed font-light mb-6 text-orange-500">
                Bridging the gap between ecology and technology
              </p>
              <p className="text-sm md:text-base text-white/75 leading-relaxed mb-0">
                Below is a collection of technical projects I have completed
                recently. These were made as part of my PhD research, to learn
                new skills, or simply to make my day-to-day or research workflow
                more efficient. <br></br> <br></br>
                Select a project to see its details.
              </p>
            </div>
          </motion.div>

          {/* a preview of each project, so the first screen isn't empty */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="mt-6 md:mt-8 grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 w-full"
          >
            {PROJECTS.map((project) => (
              <button
                key={project.id}
                type="button"
                onClick={() => openProject(project.id)}
                aria-label={`View ${project.title}`}
                className="group text-left rounded-sm border border-white/10 bg-black/25 backdrop-blur-md overflow-hidden shadow-xl transition-colors duration-300 hover:border-white/30 cursor-none"
              >
                <div className="relative aspect-[21/9] overflow-hidden">
                  <Image
                    src={project.image}
                    alt=""
                    fill
                    sizes="(min-width: 768px) 20vw, 45vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
                <div className="p-3">
                  <span
                    className={`block text-xs tracking-wide ${project.accent}`}
                  >
                    {project.type}
                  </span>
                  <span className="mt-0.5 block text-sm font-medium tracking-tight text-white">
                    {project.title}
                  </span>
                </div>
              </button>
            ))}
          </motion.div>

          <div className="hidden md:block">
            <ScrollIndicator />
          </div>
        </section>

        {/* =========================================
            SNAP SECTION 02: THE SPLIT-PANE VIEWER
        ========================================= */}
        <section
          ref={viewerRef}
          className="min-h-[100dvh] w-full snap-start flex flex-col justify-start md:justify-center px-6 pt-24 pb-16 md:py-24 relative"
        >
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ root: scrollRef, once: true, margin: "-50px" }}
            transition={{ duration: 0.6 }}
            className="w-full md:h-[650px] bg-black/25 backdrop-blur-md border border-white/10 rounded-sm overflow-hidden flex flex-col md:flex-row shadow-2xl"
          >
            {/* LEFT PANE: PROJECT TABS */}
            <nav
              aria-label="Projects"
              className="w-full md:w-[30%] shrink-0 border-b md:border-b-0 md:border-r border-white/10 bg-white/[0.02] flex flex-col"
            >
              <div className="p-4 md:p-6 border-b border-white/10 bg-black/10">
                <span className="text-sm font-semibold tracking-wide text-white/80">
                  Selected projects
                </span>
              </div>

              <div
                role="tablist"
                aria-label="Projects"
                onKeyDown={onTabKeyDown}
                className="flex flex-row md:flex-col overflow-x-auto md:overflow-x-hidden viewer-scroll p-2 md:p-4 gap-2"
              >
                {PROJECTS.map((project, i) => {
                  const isActive = activeProjectId === project.id;
                  return (
                    <button
                      key={project.id}
                      ref={(el) => {
                        tabRefs.current[i] = el;
                      }}
                      type="button"
                      role="tab"
                      id={`tab-${project.id}`}
                      aria-selected={isActive}
                      aria-controls="project-panel"
                      tabIndex={isActive ? 0 : -1}
                      onClick={() => selectProject(project.id)}
                      className={`
                        text-left flex flex-col p-4 rounded-sm transition-all duration-300 min-w-[200px] md:min-w-0 cursor-none
                        ${isActive ? `bg-white/10 border-l-2 md:border-b-0 border-b-2 md:border-l-2 ${project.border}` : `hover:bg-white/5 border-l-2 border-transparent`}
                      `}
                    >
                      <span
                        className={`text-xs tracking-wide mb-1 transition-colors duration-300 ${isActive ? project.accent : "text-white/55"}`}
                      >
                        {project.type}
                      </span>
                      <span
                        className={`font-medium tracking-tight transition-colors duration-300 ${isActive ? "text-white" : "text-white/70"}`}
                      >
                        {project.title}
                      </span>
                    </button>
                  );
                })}
              </div>
            </nav>

            {/* RIGHT PANE: CONTENT VIEWER */}
            <div
              role="tabpanel"
              id="project-panel"
              aria-labelledby={`tab-${activeProjectId}`}
              tabIndex={0}
              className="w-full md:w-[70%] md:h-full relative md:overflow-y-auto viewer-scroll bg-[#050214]"
            >
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeProject.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.3 }}
                  className="p-6 md:p-10"
                >
                  <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
                    <div>
                      <h2
                        className={`text-sm font-medium tracking-wide mb-2 bg-clip-text text-transparent bg-gradient-to-r ${activeProject.color} inline-block`}
                      >
                        {activeProject.type}
                      </h2>
                      <h3 className="text-3xl md:text-5xl font-bold tracking-tighter text-white">
                        {activeProject.title}
                      </h3>
                    </div>
                    <span className="text-xs text-white/60 tracking-wide border border-white/15 px-3 py-1 rounded-full">
                      {activeProject.year}
                    </span>
                  </div>

                  <div className="relative w-full aspect-video md:aspect-[21/9] mb-10 overflow-hidden rounded-sm border border-white/10 group">
                    <Image
                      src={activeProject.image}
                      alt={activeProject.imageAlt}
                      fill
                      sizes="(min-width: 768px) 45vw, 100vw"
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050214]/60 via-transparent to-transparent"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
                    <div className="md:col-span-8 prose prose-invert">
                      <p className="text-sm md:text-base text-white/75 leading-relaxed font-light mb-8">
                        {activeProject.description}
                      </p>

                      <h4
                        className={`text-xs tracking-wide mb-4 ${activeProject.accent}`}
                      >
                        Key features
                      </h4>
                      <ul className="space-y-3 text-xs md:text-sm text-white/75 list-none pl-0">
                        {activeProject.features.map((feature, idx) => (
                          <li key={idx} className="flex gap-3">
                            <span className={activeProject.accent}>+</span>
                            {feature}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="md:col-span-4 space-y-8 border-t md:border-t-0 md:border-l border-white/10 pt-8 md:pt-0 md:pl-6">
                      <div>
                        <h4 className="text-xs text-white/60 tracking-wide mb-4">
                          Technologies
                        </h4>
                        <div className="flex flex-wrap gap-2">
                          {activeProject.techStack.map((tech, idx) => (
                            <span
                              key={idx}
                              className="text-xs text-white/75 bg-white/5 border border-white/10 px-2 py-1 rounded-sm"
                            >
                              {tech}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="space-y-3 pt-4">
                        {activeProject.see && (
                          <Link
                            href={activeProject.see.href}
                            className={`flex items-center justify-between w-full p-3 border border-white/10 transition-colors duration-300 cursor-none group ${activeProject.bgHover}`}
                          >
                            <span className="text-xs tracking-wide text-white/75 group-hover:text-white">
                              {activeProject.see.label}
                            </span>
                            <span
                              aria-hidden="true"
                              className={`text-sm text-white/50 ${activeProject.arrowHover} transition-colors`}
                            >
                              →
                            </span>
                          </Link>
                        )}

                        {activeProject.repoPrivate ? (
                          <div className="w-full p-3 border border-dashed border-white/20">
                            <span className="block text-xs tracking-wide text-white/75">
                              Private repository
                            </span>
                            {activeProject.privateNote && (
                              <span className="block mt-1 text-xs text-white/60">
                                {activeProject.privateNote}
                              </span>
                            )}
                            <a
                              href={`mailto:${CONTACT}?subject=${encodeURIComponent(
                                `Repository access: ${activeProject.title}`,
                              )}`}
                              className={`mt-2 inline-block text-xs tracking-wide underline-offset-4 hover:underline cursor-none ${activeProject.accent}`}
                            >
                              Request access
                            </a>
                          </div>
                        ) : (
                          <a
                            href={activeProject.repo}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={`flex items-center justify-between w-full p-3 border border-white/10 transition-colors duration-300 cursor-none group ${activeProject.bgHover}`}
                          >
                            <span className="text-xs tracking-wide text-white/75 group-hover:text-white">
                              View on GitHub
                              <span className="sr-only">
                                {" "}
                                (opens in a new tab)
                              </span>
                            </span>
                            <ArrowIcon
                              className={`w-3 h-3 text-white/50 ${activeProject.arrowHover} transition-colors`}
                            />
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </motion.div>
        </section>
      </div>
    </main>
  );
}
