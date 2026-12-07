"use client";

import { motion } from "framer-motion";
import ScrollIndicator from "@/components/ui/ScrollIndicator";
import StepSelectionViewer from "@/components/simulations/StepSelectionViewer";
import StateDiagram from "@/components/simulations/StateDiagram";
import FractalRuns from "@/components/simulations/FractalRuns";
import Equation from "@/components/ui/Equation";
import GeographicProfilingDiagram from "@/components/simulations/GeographicProfilingDiagram";
import {
  GoalFigure,
  HeadingOutFigure,
  PrinciplesFigure,
  ResearchPipeline,
  StateChanceFigure,
  StepChoiceFigure,
} from "@/components/simulations/ConceptFigures";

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
                My core research investigates the use of geographic profiling
                (GP) methods to identify wildlife breeding sites from sighting
                data, and assesses how well they work across species and
                landscapes.
              </p>
              <p className="text-sm md:text-base text-white/75 leading-relaxed mb-8">
                By assessing the performance of current Bayesian GP models using
                simulated data, my aim is to find the breaking point at which
                the models&rsquo; accuracy fails when applied to real-world
                ecological data. This analysis will then act as a springboard
                for further research into developing GP models designed
                specifically for ecological data.
              </p>

              <p className="text-lg md:text-xl leading-relaxed text-indigo-400 font-light mb-0">
                From purely spatial to ecologically informed geographic
                profiling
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
                Theoretical background
              </p>
              <p className="text-sm md:text-base text-white/75 leading-relaxed mb-4">
                Geographic profiling is a technique developed in criminology by
                Dr Kim Rossmo to help police cope with the information overload
                that comes with serial crimes. Given the locations of a linked
                series of crimes, it estimates where the offender is most likely
                to be based: their anchor point, such as a home or workplace.
                Instead of naming a single spot, it produces a probability map
                that ranks every location in the area, so investigators can
                search the most likely places first.
              </p>
              <p className="text-sm md:text-base text-white/75 leading-relaxed">
                It works because offenders tend to behave in predictable ways.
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
                  The buffer zone (B)
                </h4>
                <p className="leading-relaxed text-[12px]">
                  The hole at the centre of each ring is the buffer zone:
                  offenders tend to avoid acting right next to their own base,
                  so the anchor point is unlikely to be very close to any single
                  incident.
                </p>
              </div>

              <div className="bg-black/25 backdrop-blur-md border border-white/10 rounded-sm p-4 md:p-5 shadow-xl hover:border-orange-400/30 transition-colors">
                <h4 className="text-xs tracking-wide text-orange-400 mb-1 md:mb-2">
                  Distance decay (f and g)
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
                  Spatial certainty
                </h4>
                <p className="leading-relaxed text-[12px]">
                  Rather than a simple sample-size metric, certainty is
                  calculated using the inverse spatial variance (Hit Score
                  Area). If the high-probability &ldquo;hotzone&rdquo; is
                  smeared across the entire map, confidence is low. A sharp,
                  dense peak results in high confidence.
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
                Turning crime-fighting methods into conservation tools
              </p>
              <p className="text-sm md:text-base text-white/75 leading-relaxed">
                The same principles apply to central-place foragers (CPF):
                species tethered to an anchor point they must return to, such as
                a roost, nest site, breeding site or food cache. That tether
                shapes where and how they forage, so their movement can be read
                against Rossmo&rsquo;s original concepts.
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
                To test how robust the models are, we need sightings across many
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
              fixed home site, forages in a patchy landscape and returns to
              deliver what it finds.
            </Lead>
            <P>
              The model sits within central-place foraging theory and pairs it
              with a step-selection movement rule. At every step the animal
              draws a set of candidate moves and picks one with probability
              proportional to exp(score), rather than moving at random or always
              taking the single best option. This is the generative model behind
              integrated step selection analysis, so a fit to GPS tracks
              estimates exactly the process simulated here.
            </P>
            <P>
              The environment is a static raster: a foraging-habitat suitability
              surface between 0 and 1, scoring how good each location is for
              foraging. There is no energy budget or territory, and the only
              spatial limit is a maximum foraging radius around the nest. All
              behaviour is set by a file of named parameters in real units
              (metres and seconds), so a species is a parameter file. A trip can
              also be given a goal location (section 11).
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
          id="step-viewer"
          title="6. How does the model choose a step?"
          indicator={false}
          fit
        >
          <StepSelectionViewer />
        </Section>

        {/* =========================================
            SECTION 07: BEHAVIOURAL STATES
        ========================================= */}
        <Section title="7. Four behavioural states" indicator={false} fit>
          <Panel className="lg:p-6">
            <div className="lg:grid lg:grid-cols-[1.2fr_1fr] lg:gap-8 lg:items-center">
              <div>
                <StateDiagram labels className="w-full max-w-2xl mx-auto" />
                <p className="mt-2 mb-6 lg:mb-0 text-xs md:text-sm text-white/60 leading-relaxed max-w-2xl mx-auto text-center">
                  Every change of state is a random event, a chance on each
                  step, not a fixed threshold or timer.
                </p>
              </div>
              <dl className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-1 gap-x-8 gap-y-4 lg:gap-y-3 text-sm md:text-base lg:text-sm text-white/75 leading-relaxed">
                <State name="Resting" colour="#94a3b8">
                  At the nest for a random rest time, then off in a random
                  direction (or roughly towards the trip goal, if there is one).
                </State>
                <State name="Outbound" colour="#a5b4fc">
                  Smoothly curving movement that prefers heading away from the
                  nest, favours better habitat and, if the trip has a goal, is
                  pulled towards it. Each step has a chance of starting to
                  forage, which rises with the habitat score.
                </State>
                <State name="Foraging" colour="#fb923c">
                  Short, regular, tightly curving steps with a strong habitat
                  weight, so the animal is drawn into a patch and works its
                  richer parts. If it slips below a high score it tries to turn
                  back to the last good place.
                </State>
                <State name="Returning" colour="#f472b6">
                  Step selection with the nest as the goal and a strong pull
                  towards it, ignoring the landscape. It rests on arrival.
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
              At every step the animal draws <Em>K</Em> = 32 candidate moves
              from its movement kernel (a random step length and a turn near its
              recent curve), scores each by adding up named terms, and draws one
              with probability proportional to exp(score): a softmax rule,
              deliberately not an argmax, so tracks are stochastic and differ
              between individuals under fixed parameters.
            </P>
            <div className="my-5 lg:my-3 rounded-sm border border-white/10 bg-black/30 px-4 py-4 lg:py-3 space-y-4 lg:space-y-2 text-base md:text-lg lg:text-base">
              <Equation tex={EQ_SCORE} />
              <Equation tex={EQ_SOFTMAX} />
            </div>
            <StepChoiceFigure />
            <p className="mt-4 lg:mt-3 text-xs text-white/60 leading-relaxed">
              Not every term is on in every state: patch return applies only
              while foraging, and the goal term is the pull home while returning
              (or the pull towards the trip goal, if there is one). The habitat
              weight is 0 when returning. Candidates that would leave the map
              are excluded.
            </p>
          </Panel>
        </Section>

        {/* =========================================
            SECTION 09: RANDOM STATE CHANGES AND THE RANGE EDGE
        ========================================= */}
        <Section
          title="9. Random state changes and the edge of the range"
          indicator={false}
          fit
        >
          <Panel className="lg:p-6">
            <P>
              Nothing switches on a fixed threshold. Each change of state is a
              chance on a step, shaped by the habitat score where the animal is.
            </P>
            <StateChanceFigure />
          </Panel>
        </Section>

        {/* =========================================
            SECTION 10: HEADING OUT
        ========================================= */}
        <Section
          title="10. How does an outbound animal head out?"
          indicator={false}
          fit
        >
          <Panel className="lg:p-6">
            <Lead>By default an outbound animal has no destination.</Lead>
            <P last>
              It finds habitat through smooth, persistent turning, a steady push
              away from the nest and habitat selection, so trips are exploratory
              searches rather than direct journeys. The only strong pull towards
              a place is the pull home while returning, unless the trip is given
              a goal.
            </P>
          </Panel>
          <div className="mt-4 md:mt-6 lg:mt-4">
            <HeadingOutFigure />
          </div>
        </Section>

        {/* =========================================
            SECTION 11: THE TRIP GOAL
        ========================================= */}
        <Section title="11. Giving a trip a goal" indicator={false} fit>
          <Panel className="lg:p-6">
            <Lead>A goal gives the outbound leg a direction.</Lead>
            <P last>
              The goal is a single target point, drawn once at the start of each
              trip. It sets the animal&rsquo;s first heading (towards the goal,
              with a little random spread; with no goal the direction is random)
              and then adds a constant pull on every step. Unlike habitat
              attraction, the pull does not fade in poor habitat. It is off by
              default. Optionally, the animal&rsquo;s knowledge of the habitat
              can be blurred and recently used patches avoided, so it does not
              return to the same place on every trip.
            </P>
          </Panel>
          <div className="mt-4 md:mt-6 lg:mt-4">
            <GoalFigure />
          </div>
          <p className="mt-3 lg:mt-3 text-sm md:text-base text-yellow-300 leading-relaxed">
            My current work is focused on integrating ecological rasters with
            the animal&rsquo;s movement model, allowing for avoidance of
            ecological obstacles and a greater affinity for suitable habitat
            when in a foraging state.
          </p>
        </Section>

        {/* =========================================
            SECTION 12: NEXT STEPS
        ========================================= */}
        <Section id="next-steps" title="12. Next steps" indicator={false} fit>
          <Panel className="lg:p-6">
            <Lead>Where do the current Bayesian GP models break down?</Lead>
            <P last>
              This current iteration of the model is being used for preliminary
              assessment of the shortcomings of the 2 most recent Bayesian
              implementations of Rossmo&rsquo;s GP formula, utilising an array
              of simulated landscapes varying across habitat fraction,
              aggregation and barycentre skew.
            </P>
            <p className="mt-4 text-sm md:text-base text-yellow-300 leading-relaxed">
              Using the results from this testing, development will begin on an
              ecologically focused Bayesian GP model.
            </p>
          </Panel>
          <div className="mt-4 md:mt-6 lg:mt-4">
            <FractalRuns />
          </div>
        </Section>
      </div>
    </main>
  );
}

// ---------------------------------------------------------------------------
// Equations
// ---------------------------------------------------------------------------

const EQ_SCORE = String.raw`S_k=w\,\beta_h\,h(x_k)+\beta_r\max\bigl(0,\,d_k-R\bigr)+\beta_p\cos(\theta_k-\theta_{\text{patch}})+f\,\beta_o\cos(\theta_k-\theta_{\text{away}})+\beta_g\cos(\theta_k-\theta_{\text{goal}})`;
const EQ_SOFTMAX = String.raw`P_k=\dfrac{e^{S_k}}{\sum_{j=1}^{K}e^{S_j}},\qquad K=32`;

// ---------------------------------------------------------------------------
// Layout helpers for the model sections
// ---------------------------------------------------------------------------

function Section({
  id,
  title,
  indicator = true,
  fit = false,
  children,
}: {
  id?: string;
  title: string;
  indicator?: boolean;
  /** tighter vertical padding so a tall widget fits in one snapped view */
  fit?: boolean;
  children: React.ReactNode;
}) {
  return (
    <section
      id={id}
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
