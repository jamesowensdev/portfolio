"use client";

import { motion } from "framer-motion";
import ScrollIndicator from "@/components/ui/ScrollIndicator";
import StepSelectionViewer from "@/components/simulations/StepSelectionViewer";
import StateDiagram from "@/components/simulations/StateDiagram";
import Equation from "@/components/ui/Equation";
import GeographicProfilingDiagram from "@/components/simulations/GeographicProfilingDiagram";
import {
  ArsFigure,
  EnergyFigure,
  PrinciplesFigure,
  ResearchPipeline,
  UtilityFigure,
} from "@/components/simulations/ConceptFigures";
import {
  BenchmarkLandscapes,
  CoverageChart,
  GoalLegend,
  GoalSelectionMaps,
} from "@/components/simulations/ModelFigures";

export default function ResearchPage() {
  return (
    <main className="h-[100dvh] w-full overflow-y-auto snap-y snap-proximity md:snap-mandatory text-[#ECF0F1] relative selection:bg-orange-500/30 scroll-smooth">
      <div className="max-w-5xl mx-auto relative z-10 w-full">
        {/* =========================================
            SNAP SECTION 01: HEADER & OVERVIEW
        ========================================= */}

        <section className="min-h-[100dvh] w-full snap-start flex flex-col justify-start md:justify-center px-6 pt-24 pb-16 md:py-24 relative">
          <header className="mb-6 md:mb-8">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="flex items-center gap-4 mb-4"
            >
              <div className="h-px w-8 md:w-12 bg-orange-500" />
              <span className="text-xs md:text-xs tracking-wide text-orange-300">
                Research
              </span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-4xl sm:text-5xl md:text-7xl font-bold tracking-tighter"
            >
              Geographic Profiling for Wildlife Ecology
            </motion.h1>
          </header>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="w-full"
          >
            <div className="bg-black/25 backdrop-blur-md border border-white/10 rounded-sm p-6 md:p-8 shadow-2xl prose prose-invert max-w-none">
              <p className="text-lg md:text-xl leading-relaxed text-yellow-300 font-light mb-6">
                My core research investigates using geographic profiling (GP)
                methods to identify wildlife breeding sites from sighting data
                and assessing their efficacy across species and landscapes.
              </p>
              <p className="text-sm md:text-base text-white/75 leading-relaxed mb-8">
                By assessing the performance of current Bayesian GP models using
                simulated data, my aim is to find the breaking point at which
                the models&apos; accuracy fails when applied to real-world
                ecological data. This analysis will then act as a springboard
                for further research into developing GP models specially for
                ecological data analysis.
              </p>

              <p className="text-lg md:text-xl leading-relaxed text-indigo-400 font-light mb-0">
                From spatial models to ecological models
              </p>
            </div>
          </motion.div>
          <div className="hidden md:block">
            <ScrollIndicator />
          </div>
        </section>

        {/* =========================================
            SNAP SECTION 02: GP INTRODUCTION
        ========================================= */}
        <section className="min-h-[100dvh] w-full snap-start flex flex-col justify-start md:justify-center px-6 pt-24 pb-16 md:py-24 relative">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="w-full"
          >
            <h2 className="text-xl md:text-2xl font-semibold tracking-tight mb-6 md:mb-8 bg-clip-text text-transparent bg-gradient-to-r from-indigo-200 to-purple-200 inline-block">
              1. What is geographic profiling?
            </h2>

            <div className="bg-black/25 backdrop-blur-md border border-white/10 rounded-sm p-6 md:p-8 shadow-2xl prose prose-invert max-w-none">
              <p className="text-lg md:text-xl leading-relaxed text-orange-400 font-light mb-6">
                Theoretical Background
              </p>
              <p className="text-sm md:text-base text-white/75 leading-relaxed mb-4">
                Geographic profiling is a technique developed in Criminology by
                Dr Kim Rossmo to help deal with the information overload
                associated with serial crimes. It allows law enforcement to more
                accurately focus investigation efforts by estimating a
                criminal&apos;s anchor point (home, workplace, etc.).
              </p>
              <p className="text-sm md:text-base text-white/75 leading-relaxed">
                The method rests on three ideas:{" "}
                <em className="text-yellow-300">least effort</em> (offenders act
                at the minimum distance needed), a{" "}
                <em className="text-yellow-300">buffer zone</em> around the
                anchor point, and{" "}
                <em className="text-yellow-300">distance decay</em> (fewer
                incidents the further away). Together they form a predictive
                surface that turns scattered incident data into a highly
                targeted search area.
              </p>
            </div>
          </motion.div>
          <div className="hidden md:block">
            <ScrollIndicator />
          </div>
        </section>

        {/* =========================================
            SNAP SECTION 03: GEO PROFILING WIDGET
        ========================================= */}
        <section className="min-h-[100dvh] w-full snap-start flex flex-col justify-start md:justify-center px-6 pt-24 pb-16 md:py-24 relative">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="w-full"
          >
            <h2 className="text-xl md:text-2xl font-semibold tracking-tight mb-6 md:mb-8 bg-clip-text text-transparent bg-gradient-to-r from-purple-200 to-indigo-200 inline-block">
              2. Geographic profiling in action
            </h2>

            <GeographicProfilingDiagram />

            <div className="mt-6 md:mt-8 grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6 text-sm text-white/75 font-light">
              <div className="bg-black/25 backdrop-blur-md border border-white/10 rounded-sm p-4 md:p-5 shadow-xl hover:border-indigo-400/30 transition-colors">
                <h4 className="text-xs tracking-wide text-indigo-400 mb-1 md:mb-2">
                  The Buffer Zone (B)
                </h4>
                <p className="leading-relaxed text-[12px]">
                  Notice the hollow &quot;donut hole&quot; at the centre of the
                  ring around each sighting. This represents the biological
                  buffer zone. Central place foragers rarely hunt immediately
                  outside their dens to avoid attracting predators to their
                  vulnerable young.
                </p>
              </div>

              <div className="bg-black/25 backdrop-blur-md border border-white/10 rounded-sm p-4 md:p-5 shadow-xl hover:border-orange-400/30 transition-colors">
                <h4 className="text-xs tracking-wide text-orange-400 mb-1 md:mb-2">
                  Distance Decay (f & g)
                </h4>
                <p className="leading-relaxed text-[12px]">
                  These parameters dictate the steepness of the probability
                  drop-off. Parameter{" "}
                  <span className="italic text-orange-300">f</span> controls how
                  quickly probability fades outside the buffer, while{" "}
                  <span className="italic text-red-400">g</span> controls the
                  sharp decline inside the buffer zone.
                </p>
              </div>

              <div className="bg-black/25 backdrop-blur-md border border-white/10 rounded-sm p-4 md:p-5 shadow-xl hover:border-yellow-300/30 transition-colors">
                <h4 className="text-xs tracking-wide text-yellow-300 mb-1 md:mb-2">
                  Spatial Certainty
                </h4>
                <p className="leading-relaxed text-[12px]">
                  Rather than a simple sample size metric, certainty is
                  calculated using the inverse spatial variance (Hit Score
                  Area). If the high-probability &quot;hotzone&quot; is smeared
                  across the entire map, confidence is low. A sharp, dense
                  mathematical peak results in high confidence.
                </p>
              </div>
            </div>
          </motion.div>
          <div className="hidden md:block">
            <ScrollIndicator />
          </div>
        </section>

        {/* =========================================
            SNAP SECTION 04: ECOLOGICAL GP APPLICATION
        ========================================= */}
        <section className="min-h-[100dvh] w-full snap-start flex flex-col justify-start md:justify-center px-6 pt-24 pb-16 md:py-24 lg:pt-20 lg:pb-6 relative">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="w-full"
          >
            <h2 className="text-xl md:text-2xl font-semibold tracking-tight mb-6 md:mb-8 lg:mb-4 bg-clip-text text-transparent bg-gradient-to-r from-indigo-200 to-purple-200 inline-block">
              3. Bridging the ecological gap
            </h2>

            <div className="bg-black/25 backdrop-blur-md border border-white/10 rounded-sm p-6 md:p-8 shadow-2xl prose prose-invert max-w-none">
              <p className="text-lg md:text-xl leading-relaxed text-orange-400 font-light mb-6">
                Turning crime fighting methods into conservation tools
              </p>
              <p className="text-sm md:text-base text-white/75 leading-relaxed">
                The same principles apply to central place foragers (CPF):
                species tethered to an anchor point they must return to, such as
                a roost, nest site, breeding site or food cache. That tether
                shapes where and how they forage, so their movement can be read
                against Rossmo&apos;s original concepts.
              </p>
            </div>

            <div className="mt-6 md:mt-8">
              <PrinciplesFigure />
            </div>
          </motion.div>
        </section>

        {/* =========================================
            SNAP SECTION 05: AGENT BASED MODELING
        ========================================= */}
        <section className="min-h-[100dvh] w-full snap-start flex flex-col justify-start md:justify-center px-6 pt-24 pb-16 md:py-24 lg:pt-20 lg:pb-6 relative">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="w-full"
          >
            <h2 className="text-xl md:text-2xl font-semibold tracking-tight mb-6 md:mb-8 lg:mb-4 bg-clip-text text-transparent bg-gradient-to-r from-indigo-200 to-purple-200 inline-block">
              4. Agent-based modelling
            </h2>

            <div className="bg-black/25 backdrop-blur-md border border-white/10 rounded-sm p-6 md:p-8 shadow-2xl prose prose-invert max-w-none">
              <p className="text-lg md:text-xl leading-relaxed text-orange-400 font-light mb-6">
                How can we test the breaking point of GP models?
              </p>
              <p className="text-sm md:text-base text-white/75 leading-relaxed mb-4">
                Current GP models are strictly spatial tools, and animals do not
                move arbitrarily: habitat draws them in and disturbance pushes
                them away. Sightings can pile up in favoured habitat, skewing
                where the model places the anchor point.
              </p>
              <p className="text-sm md:text-base text-white/75 leading-relaxed">
                Testing how robust the models are needs sightings across many
                species, landscapes and sampling methods, which real data rarely
                provides. So an agent-based model generates synthetic movement
                tracks with a known nest, and we sample from those.
              </p>
            </div>

            <div className="mt-6 md:mt-8">
              <ResearchPipeline />
            </div>
          </motion.div>
        </section>

        {/* =========================================
            SECTION 05: THE MODEL
        ========================================= */}
        <Section title="5. A central-place forager, simulated" indicator>
          <Panel>
            <Lead>
              An individual-based model of an animal that repeatedly leaves a
              fixed home site, forages in a patchy landscape, and returns to
              deliver what it finds.
            </Lead>
            <P>
              The model sits within central-place foraging theory and pairs it
              with a resource-selection movement rule. At every time step the
              animal chooses its next heading from a small set of candidates
              using a stochastic, utility-weighted rule, rather than moving at
              random or always taking the single best option. This is the same
              family as step-selection functions in the movement ecology
              literature, adapted here to a fixed set of headings instead of a
              step-length and turning-angle distribution fitted to telemetry
              data.
            </P>
            <P>
              The environment is a static raster: a habitat suitability surface
              between 0 and 1, with optional friction and barrier layers. The
              animal’s state (position, heading, energy and behavioural mode)
              advances by exactly one time step per model iteration, and nothing
              happens outside that update rule.
            </P>
            <P last>
              Below, a recorded run of the model shows how each step is chosen
              as the animal leaves its nest, searches, forages and returns.
            </P>
          </Panel>
        </Section>

        {/* =========================================
            SECTION 06: RECORDED RUN
        ========================================= */}
        <Section
          title="6. Watching the model choose a step"
          indicator={false}
          fit
        >
          <StepSelectionViewer />
        </Section>

        {/* =========================================
            SECTION 07: BEHAVIOURAL STATES
        ========================================= */}
        <Section title="7. Five behavioural states" indicator={false} fit>
          <Panel className="lg:p-6">
            <div className="lg:grid lg:grid-cols-2 lg:gap-8 lg:items-center">
              <div>
                <StateDiagram labels className="w-full max-w-2xl mx-auto" />
                <p className="mt-2 mb-6 lg:mb-0 text-xs md:text-sm text-white/60 leading-relaxed max-w-2xl mx-auto text-center">
                  Transitions are deterministic functions of the animal’s energy
                  or what it encounters. All of the randomness lives in the
                  movement rule. A hard energy constraint can force a return
                  from any outbound state at any time.
                </p>
              </div>
              <dl className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-1 gap-x-8 gap-y-4 lg:gap-y-3 text-sm md:text-base lg:text-sm text-white/75 leading-relaxed">
                <State name="Resting" colour="#94a3b8">
                  At the nest, where energy recovers at a fixed rate. The animal
                  leaves once its energy (or, for an animal provisioning
                  dependent young, its own or the brood’s) falls below a hunger
                  threshold.
                </State>
                <State name="Ranging" colour="#a5b4fc">
                  Exploratory, low-motivation movement for self-provisioning
                  animals above the hunger threshold. Habitat attraction is
                  active but downweighted. Provisioning animals skip this state,
                  since every trip is driven by need.
                </State>
                <State name="Searching" colour="#7aa2ff">
                  Directed, motivated movement towards finding a resource, with
                  habitat selection at full strength.
                </State>
                <State name="Foraging" colour="#fb923c">
                  Starts once local suitability passes an entry threshold.
                  Movement becomes slower and tighter (area-restricted search)
                  while the animal repeatedly attempts extraction. Success has a
                  fixed probability per attempt, independent of suitability:
                  suitability decides whether a patch is acceptable, the
                  probability sets how efficiently it is exploited. A lower exit
                  threshold avoids flickering between states at the boundary.
                </State>
                <State name="Returning" colour="#f472b6">
                  Direct movement to the nest, not governed by the stochastic
                  rule: a laden animal’s route home is assumed not to be a
                  resource-selection decision.
                </State>
              </dl>
            </div>
          </Panel>
        </Section>

        {/* =========================================
            SECTION 08: THE MOVEMENT RULE
        ========================================= */}
        <Section title="8. Choosing each step" indicator={false} fit>
          <Panel className="lg:p-6">
            <P>
              In every state except Returning, the animal chooses among{" "}
              <Em>K</Em> = 16 candidate headings evenly spaced around the
              circle. Each heading θ is given a utility, and the heading taken
              is drawn with probability proportional to exp(<Em>U</Em>): a
              softmax rule, deliberately not an argmax, which gives genuinely
              stochastic, individually varying trajectories under fixed
              parameters.
            </P>
            <div className="my-5 lg:my-3 rounded-sm border border-white/10 bg-black/30 px-4 py-4 lg:py-3 space-y-4 lg:space-y-2 text-base md:text-lg lg:text-base">
              <Equation tex={EQ_UTILITY} />
              <Equation tex={EQ_SOFTMAX} />
            </div>
            <UtilityFigure />
            <p className="mt-4 lg:mt-3 text-xs text-white/60 leading-relaxed">
              The utility also includes a soft penalty beyond an operational
              radius from the nest, and barrier repulsion (not used in this
              project). Steps that would leave the domain are penalised, then
              reflected so momentum is kept.
            </p>
          </Panel>
        </Section>

        {/* =========================================
            SECTION 09: ARS AND ENERGY
        ========================================= */}
        <Section
          title="9. Area-restricted search and energy"
          indicator={false}
          fit
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
            <Panel className="lg:p-6">
              <h3 className="text-base md:text-lg font-semibold text-white mb-3">
                Area-restricted search
              </h3>
              <ArsFigure />
              <P last>
                Foragers move fast and directly through poor ground, then slower
                and tighter once they find resources. τ scales step length (up
                to 1.5×) and resets each trip. It uses only cells the animal has
                already visited, and θ₀ is the same threshold that starts
                Foraging.
              </P>
            </Panel>
            <Panel className="lg:p-6">
              <h3 className="text-base md:text-lg font-semibold text-white mb-3">
                Energetic constraints
              </h3>
              <EnergyFigure />
              <P last>
                Movement spends a scalar energy budget (and, for an animal
                provisioning young, a separate offspring pool). At every step a
                hard check switches the animal to Returning if its energy would
                not cover the straight-line return plus a safety margin,
                overriding the movement rule. It is a simple, deterministic
                stand-in for avoiding starvation.
              </P>
            </Panel>
          </div>
        </Section>

        {/* =========================================
            SECTION 10: GOAL ATTRACTION
        ========================================= */}
        <Section title="10. Choosing where to head" indicator={false} fit>
          <Panel className="lg:p-6">
            <Lead>
              The least standard part of the model is a constant pull towards a
              goal location, and how that goal is chosen took three attempts.
            </Lead>
            <P last>
              Habitat attraction fades to nothing far from a patch, leaving an
              unbiased random walk. A constant bias fixes that, but what it
              points at is the question. Each version was replaced because of a
              failure found by inspecting simulated tracks, not by reasoning in
              advance.
            </P>
          </Panel>
          <div className="mt-4 md:mt-6 lg:mt-4">
            <GoalSelectionMaps />
            <GoalLegend />
          </div>
        </Section>

        {/* =========================================
            SECTION 11: BENCHMARKS AND MEASUREMENT
        ========================================= */}
        <Section
          title="11. Benchmark landscapes and what is measured"
          indicator={false}
          fit
        >
          <Panel className="lg:p-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8 lg:items-start">
              <div>
                <h3 className="text-base md:text-lg font-semibold text-white mb-2">
                  Four stylised landscapes
                </h3>
                <p className="mb-3 text-sm text-white/75 leading-relaxed">
                  Skew (one dominant region or several) crossed with contiguity
                  (connected or not). Benchmark cases, not realism: each
                  stresses a different part of the movement and goal-selection
                  logic.
                </p>
                <BenchmarkLandscapes />
              </div>
              <div>
                <h3 className="text-base md:text-lg font-semibold text-white mb-2">
                  What the first test measures
                </h3>
                <p className="mb-3 text-sm text-white/75 leading-relaxed">
                  As a run gets longer, how much of the domain does the track
                  cover? Runs of 20,000 to 100,000 steps (one parameterisation,
                  fixed seed) record the share of habitat visited, and an elbow
                  heuristic finds where extra simulation stops adding coverage.
                </p>
                <CoverageChart />
              </div>
            </div>
            <p className="mt-6 lg:mt-4 text-sm md:text-base text-yellow-300 leading-relaxed">
              My current work is focussed around integrating ecological rasters
              with the animal’s movement model, allowing for avoidance of
              ecological obstacles and a greater affinity for suitable habitat
              when in a foraging state.
            </p>
          </Panel>
        </Section>
      </div>
    </main>
  );
}

// ---------------------------------------------------------------------------
// Equations
// ---------------------------------------------------------------------------

const EQ_UTILITY = String.raw`U(\theta)=\gamma\cos(\theta-\phi)+\beta_{\text{bias}}\cos(\theta-\psi)+\beta_{h}\,s(\theta)\,a+\beta_{u}\,r(\theta)+\beta_{t}\max\bigl(0,\,d(\theta)-R\bigr)`;
const EQ_SOFTMAX = String.raw`P(\theta_k)=\dfrac{e^{U(\theta_k)}}{\sum_{j=1}^{K}e^{U(\theta_j)}},\qquad K=16`;

// ---------------------------------------------------------------------------
// Layout helpers for the model sections
// ---------------------------------------------------------------------------

function Section({
  title,
  indicator = true,
  fit = false,
  children,
}: {
  title: string;
  indicator?: boolean;
  /** tighter vertical padding so a tall widget fits in one snapped view */
  fit?: boolean;
  children: React.ReactNode;
}) {
  return (
    <section
      className={`min-h-[100dvh] w-full snap-start flex flex-col justify-start md:justify-center px-6 pt-24 pb-16 relative ${
        fit ? "lg:pt-20 lg:pb-6" : "md:py-24"
      }`}
    >
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
        className="w-full"
      >
        <h2
          className={`text-xl md:text-2xl font-semibold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-indigo-200 to-purple-200 inline-block ${
            fit ? "mb-6 lg:mb-3" : "mb-6 md:mb-8"
          }`}
        >
          {title}
        </h2>
        {children}
      </motion.div>
      {indicator && (
        <div className="hidden md:block">
          <ScrollIndicator />
        </div>
      )}
    </section>
  );
}

function Panel({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`bg-black/25 backdrop-blur-md border border-white/10 rounded-sm p-6 md:p-8 shadow-2xl ${className}`}
    >
      {children}
    </div>
  );
}

function Lead({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-lg md:text-xl leading-relaxed text-orange-400 font-light mb-6">
      {children}
    </p>
  );
}

function P({
  children,
  last = false,
}: {
  children: React.ReactNode;
  last?: boolean;
}) {
  return (
    <p
      className={`text-sm md:text-base text-white/75 leading-relaxed ${last ? "" : "mb-4"}`}
    >
      {children}
    </p>
  );
}

function Em({ children }: { children: React.ReactNode }) {
  return <em className="text-yellow-300 not-italic font-medium">{children}</em>;
}

function State({
  name,
  colour,
  children,
}: {
  name: string;
  colour: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <dt className="font-semibold text-white flex items-center gap-2">
        <i
          className="inline-block w-2.5 h-2.5 rounded-full"
          style={{ background: colour }}
        />
        {name}
      </dt>
      <dd className="m-0 text-white/70 text-sm leading-snug">{children}</dd>
    </div>
  );
}
