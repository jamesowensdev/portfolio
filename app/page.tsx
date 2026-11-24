"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import ScrollIndicator from "@/components/ui/ScrollIndicator";

export default function PortfolioPage() {
  return (
    <main className="h-[100dvh] w-full overflow-y-auto snap-y snap-proximity md:snap-mandatory text-[#ECF0F1] relative selection:bg-yellow-300 selection:text-black scroll-smooth">
      {/* =========================================
          SECTION 1: HERO
      ========================================= */}
      <section className="min-h-[100dvh] w-full snap-start relative flex flex-col items-center justify-center z-10 px-6">
        <div className="text-center mt-16 md:mt-0">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="text-5xl sm:text-7xl md:text-9xl font-bold tracking-tighter mb-4"
          >
            James Owens
          </motion.h1>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5, duration: 1 }}
            className="text-sm md:text-lg text-purple-950 font-semibold tracking-wide"
          >
            PhD Researcher & Spatial Ecologist
          </motion.p>
        </div>

        <div className="hidden md:block">
          <ScrollIndicator className="bottom-4" />
        </div>
      </section>

      {/* =========================================
          SECTION 2: DIRECTORY
      ========================================= */}
      <section className="min-h-[100dvh] w-full snap-start relative flex flex-col justify-start md:justify-center z-10 px-6 pt-24 pb-16 md:py-0">
        <div className="max-w-6xl w-full mx-auto grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
          {/* CARD 01: ABOUT */}
          <Link
            href="/about"
            className="group relative p-8 h-87.5 md:h-112.5 bg-black/25 backdrop-blur-xl border border-white/10 transition-all duration-500 hover:bg-black/40"
          >
            <div className="absolute top-0 left-0 w-full h-0.5 bg-indigo-500/50 group-hover:bg-indigo-400 transition-colors" />

            <div className="absolute top-0 left-0 w-4 h-4 border-t border-l border-white/10 group-hover:border-indigo-400/50 transition-colors" />
            <div className="absolute bottom-0 right-0 w-4 h-4 border-b border-r border-white/10 group-hover:border-indigo-400/50 transition-colors" />

            <div className="relative z-10 h-full flex flex-col">
              <div className="flex justify-between items-start text-xs text-indigo-400">
                <span>Background</span>
              </div>
              <h3 className="mt-8 md:mt-12 text-3xl md:text-4xl font-bold tracking-tighter">
                About Me
              </h3>
              <p className="mt-3 md:mt-4 text-xs md:text-sm text-white/75 leading-relaxed font-light">
                My background, training and career so far.
              </p>
              <div className="mt-auto pt-4 flex items-center gap-3 text-xs text-white/60 group-hover:text-indigo-400 transition-colors">
                <div className="h-px w-8 bg-white/10 group-hover:bg-indigo-400 transition-all" />
                <span>More about me</span>
              </div>
            </div>
          </Link>

          {/* CARD 02: RESEARCH */}
          <Link
            href="/research"
            className="group relative p-8 h-87.5 md:h-112.5 bg-black/25 backdrop-blur-xl border border-white/10 transition-all duration-500 hover:bg-black/40"
          >
            <div className="absolute top-0 left-0 w-full h-0.5 bg-orange-500/50 group-hover:bg-orange-500 transition-colors" />
            <div className="absolute top-0 left-0 w-4 h-4 border-t border-l border-white/10 group-hover:border-orange-500/50 transition-colors" />
            <div className="absolute bottom-0 right-0 w-4 h-4 border-b border-r border-white/10 group-hover:border-orange-500/50 transition-colors" />

            <div className="relative z-10 h-full flex flex-col">
              <div className="flex justify-between items-start text-xs text-orange-500">
                <span>Current work</span>
              </div>
              <h3 className="mt-8 md:mt-12 text-3xl md:text-4xl font-bold tracking-tighter">
                Research
              </h3>
              <p className="mt-3 md:mt-4 text-xs md:text-sm text-white/75 leading-relaxed font-light">
                Geographic profiling and movement models for wildlife ecology.
              </p>
              <div className="mt-auto pt-4 flex items-center gap-3 text-xs text-white/60 group-hover:text-orange-500 transition-colors">
                <div className="h-px w-8 bg-white/10 group-hover:bg-orange-500 transition-all" />
                <span>Read about my research</span>
              </div>
            </div>
          </Link>

          {/* CARD 03: PROJECTS */}
          <Link
            href="/projects"
            className="group relative p-8 h-87.5 md:h-112.5 bg-black/25 backdrop-blur-xl border border-white/10 transition-all duration-500 hover:bg-black/40"
          >
            <div className="absolute top-0 left-0 w-full h-0.5 bg-yellow-500/50 group-hover:bg-yellow-300 transition-colors" />
            <div className="absolute top-0 left-0 w-4 h-4 border-t border-l border-white/10 group-hover:border-yellow-300/50 transition-colors" />
            <div className="absolute bottom-0 right-0 w-4 h-4 border-b border-r border-white/10 group-hover:border-yellow-300/50 transition-colors" />

            <div className="relative z-10 h-full flex flex-col">
              <div className="flex justify-between items-start text-xs text-yellow-300">
                <span>Software</span>
              </div>
              <h3 className="mt-8 md:mt-12 text-3xl md:text-4xl font-bold tracking-tighter">
                Projects
              </h3>
              <p className="mt-3 md:mt-4 text-xs md:text-sm text-white/75 leading-relaxed font-light">
                Insights into technical projects, both personal and academic
              </p>
              <div className="mt-auto pt-4 flex items-center gap-3 text-xs text-white/60 group-hover:text-yellow-300 transition-colors">
                <div className="h-px w-8 bg-white/10 group-hover:bg-yellow-300 transition-all" />
                <span>Browse projects</span>
              </div>
            </div>
          </Link>
        </div>
      </section>

      {/* =========================================
          SECTION 3: CONTACT
      ========================================= */}
      <section className="min-h-[100dvh] w-full snap-start relative flex flex-col justify-start md:justify-center z-10 px-6 pt-24 pb-16 md:py-0 bg-linear-to-t from-black/60 to-transparent">
        <div className="max-w-4xl w-full mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            <span className="text-xs text-orange-500 tracking-wide mb-4 block">
              Available for Collaboration
            </span>
            <h2 className="text-4xl md:text-7xl font-bold mb-6 md:mb-8 tracking-tighter">
              Get in Touch
            </h2>

            <a
              href="mailto:jamesowenswildlife@gmail.com"
              className="text-xl sm:text-2xl md:text-4xl font-light text-white/80 hover:text-yellow-300 transition-colors duration-300 underline underline-offset-8 decoration-white/10 hover:decoration-yellow-300/50 break-all"
            >
              jamesowenswildlife@gmail.com
            </a>

            <div className="flex flex-wrap justify-center gap-6 md:gap-12 mt-12 md:mt-16">
              {[
                {
                  name: "LinkedIn",
                  url: "https://www.linkedin.com/in/james-owens-91b731168/",
                  hover: "hover:text-indigo-400",
                },
                {
                  name: "GitHub",
                  url: "https://github.com/jamesowensdev",
                  hover: "hover:text-purple-400",
                },
                {
                  name: "ResearchGate",
                  url: "https://www.researchgate.net/profile/James-Owens-7",
                  hover: "hover:text-yellow-300",
                },
              ].map((social) => (
                <a
                  key={social.name}
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`text-xs md:text-xs tracking-wide text-white/50 transition-all duration-300 ${social.hover}`}
                >
                  {social.name}
                </a>
              ))}
            </div>

            <div className="mt-16 md:mt-24 pt-8 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-4 text-xs md:text-xs text-white/40 tracking-wide">
              <p>© 2026 James Owens</p>
              <p>Belfast, Northern Ireland</p>
            </div>
          </motion.div>
        </div>
      </section>
    </main>
  );
}
