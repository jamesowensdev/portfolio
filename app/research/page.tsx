"use client";

import { motion } from "framer-motion";
import ScrollIndicator from "@/components/ui/ScrollIndicator";
import StepSelectionViewer from "@/components/simulations/StepSelectionViewer";
import StateDiagram from "@/components/simulations/StateDiagram";
import Equation from "@/components/ui/Equation";
import GeographicProfiling from "@/components/simulations/GeographicProfiling";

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
                criminal&apos;s anchor point (home, workplace, etc.).<br></br>
                <br></br>
                The method is based on a few key concepts:
              </p>
              <ul className="text-sm md:text-base text-white/75 leading-relaxed mb-4 space-y-4">
                <li>
                  <em className="text-yellow-300">
                    Principle of Least Effort{" "}
                  </em>
                  - Excluding other external variables, an individual will
                  choose to commit an act at the minimum distance required to
                  reach a target
                </li>
                <li>
                  <em className="text-yellow-300">Buffer Zone</em> - The area
                  immediately surrounding the anchor point has a low probability
                  of incident due to the avoidance of “fouling the nest”, rather
                  than a lack of ability or opportunity.
                </li>
                <li>
                  <em className="text-yellow-300">Decay Distance</em>- The
                  probability of an incident decreases with distance from the
                  anchor point.
                </li>
              </ul>
              <p className="text-sm md:text-base text-white/75 leading-relaxed">
                Ultimately, these three principles intersect to form a
                predictive mathematical surface that transforms scattered
                incident data into a highly targeted search area.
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

            <GeographicProfiling />

            <div className="mt-6 md:mt-8 grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6 text-sm text-white/75 font-light">
              <div className="bg-black/25 backdrop-blur-md border border-white/10 rounded-sm p-4 md:p-5 shadow-xl hover:border-indigo-400/30 transition-colors">
                <h4 className="text-xs tracking-wide text-indigo-400 mb-1 md:mb-2">
                  The Buffer Zone (B)
                </h4>
                <p className="leading-relaxed text-[12px]">
                  Notice the hollow &quot;donut hole&quot; at the centre of the
                  probability cluster. This represents the biological buffer
                  zone. Central place foragers rarely hunt immediately outside
                  their dens to avoid attracting predators to their vulnerable
                  young.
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
        <section className="min-h-[100dvh] w-full snap-start flex flex-col justify-start md:justify-center px-6 pt-24 pb-16 md:py-24 relative">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="w-full"
          >
            <h2 className="text-xl md:text-2xl font-semibold tracking-tight mb-6 md:mb-8 bg-clip-text text-transparent bg-gradient-to-r from-indigo-200 to-purple-200 inline-block">
              3. Bridging the ecological gap
            </h2>

            <div className="bg-black/25 backdrop-blur-md border border-white/10 rounded-sm p-6 md:p-8 shadow-2xl prose prose-invert max-w-none">
              <p className="text-lg md:text-xl leading-relaxed text-orange-400 font-light mb-6">
                Turning crime fighting methods into conservation tools
              </p>
              <p className="text-sm md:text-base text-white/75 leading-relaxed mb-4">
                The same principles which make GP such a powerful tool for
                spatial analysis in criminology can also be applied to ecology.
                Most obviously, in the case of central place foragers (CPF).
                These CPF are species which are tethered to a specific anchor
                point to which it must return. Most commonly, these anchor
                points are the locations of roosts or nest sites, but they can
                also be linked to breeding sites and food caches.
              </p>
              <p className="text-sm md:text-base text-white/75 leading-relaxed mb-6">
                The spatial ecology of CPF species is altered due to the
                constraint of being tethered to a specific anchor point, and as
                such their foraging patterns can be considered comparatively
                with Rossmo&apos;s original concepts.
              </p>
              <ul className="text-sm md:text-base text-white/75 leading-relaxed mb-4 space-y-4">
                <li>
                  <em className="text-yellow-300">
                    Principle of Least Effort{" "}
                  </em>
                  - Excluding other external variables, an animal will choose to
                  forage at the minimum distance required to reach a suitable
                  habitat
                </li>
                <li>
                  <em className="text-yellow-300">Buffer Zone</em> - The area
                  immediately surrounding the anchor point has a lower
                  probability of foraging due to the avoidance alerting
                  predators as to their nest location. Particularly poignant in
                  the case of mothers with young offspring.
                </li>
                <li>
                  <em className="text-yellow-300">Decay Distance</em>- The
                  probability of foraging decreases with distance from the
                  anchor point. In an ecological context, Marginal Value Theorem
                  states that an individual must balance the energetic cost of
                  travel with the resource density of a foraging patch. In the
                  case of single-load foragers such as raptors, this dictates
                  that as distance from the nest increases, the quality of the
                  prey must increase to justify the return journey.
                </li>
              </ul>
            </div>
          </motion.div>
          <div className="hidden md:block">
            <ScrollIndicator />
          </div>
        </section>

        {/* =========================================
            SNAP SECTION 05: AGENT BASED MODELING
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
              4. Agent-based modelling
            </h2>

            <div className="bg-black/25 backdrop-blur-md border border-white/10 rounded-sm p-6 md:p-8 shadow-2xl prose prose-invert max-w-none">
              <p className="text-lg md:text-xl leading-relaxed text-orange-400 font-light mb-6">
                How can we test the breaking point of GP models?
              </p>
              <p className="text-sm md:text-base text-white/75 leading-relaxed mb-4">
                While GP models are powerful, and have been used successfully in
                ecological applications, current methods have their limitations,
                they are strictly spatial tools which do not see the ecological
                big picture.
              </p>
              <p className="text-sm md:text-base text-white/75 leading-relaxed mb-4">
                Animals do not move arbitrarily through their landscape, rather
                there are a multitude of factors which impact their behaviour.
                These can vary from avoidance of anthropogenic factors, to being
                drawn to specific habitats types to feed. Therefore, where
                current GP models may predict an anchor point may be skewed as a
                result of sighting density in favoured habitats, rather than
                considering the spatial distribution of resources in their
                priors.
              </p>
              <p className="text-sm md:text-base text-white/75 leading-relaxed">
                In order to test the robustness of these models, we must first
                have sightings data across multiple species, landscapes and
                sampling methods. This will allow us to evaluate how well the
                models generalise to unseen data. However, in reality such
                datasets are often limited by the availability of data and the
                cost of collecting it. In order to overcome these limitations,
                and to allow us to replicate movement consistently, we are using
                an agent-based modelling approach to generate synthetic movement
                tracks from which we can take our samples.
              </p>
            </div>
          </motion.div>
          <div className="hidden md:block">
            <ScrollIndicator />
          </div>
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
              The model sits within central-place foraging theory (Orians &amp;
              Pearson 1979) and pairs it with a resource-selection movement
              rule. At every time step the animal chooses its next heading from
              a small set of candidates using a stochastic, utility-weighted
              rule, rather than moving at random or always taking the single
              best option. This is the same family as step-selection functions
              in the movement ecology literature (Fortin et al. 2005; Forester
              et al. 2009; Avgar et al. 2016), adapted here to a fixed set of
              headings instead of a step-length and turning-angle distribution
              fitted to telemetry data.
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
              circle. Each heading θ is given a utility, and the heading
              actually taken is drawn with probability proportional to exp(
              <Em>U</Em>): a multinomial logit, or softmax, rule as used in
              discrete-choice resource selection. It is deliberately not an
              argmax. The path is a sample from a distribution over headings,
              which gives genuinely stochastic, individually varying
              trajectories under fixed parameters.
            </P>
            <div className="my-5 lg:my-3 rounded-sm border border-white/10 bg-black/30 px-4 py-4 lg:py-3 space-y-4 lg:space-y-2 text-base md:text-lg lg:text-base">
              <Equation tex={EQ_UTILITY} />
              <Equation tex={EQ_SOFTMAX} />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-4 lg:gap-y-3 text-sm lg:text-xs text-white/75 leading-relaxed lg:leading-snug">
              <Term
                tex={String.raw`\gamma\cos(\theta-\phi)`}
                title="Persistence"
              >
                Tendency to keep the current heading φ. γ is larger in transit
                (broader, more directed travel) than in a patch (tighter, more
                tortuous movement).
              </Term>
              <Term
                tex={String.raw`\beta_{\text{bias}}\cos(\theta-\psi)`}
                title="Goal attraction"
              >
                A constant-strength pull towards a bearing ψ to a goal location,
                independent of local habitat. Explained in section 10.
              </Term>
              <Term
                tex={String.raw`\beta_{h}\,s(\theta)\,a`}
                title="Habitat selection"
              >
                Suitability sampled one step ahead in direction θ, scaled by an
                activity factor a that is lower when ranging.
              </Term>
              <Term
                tex={String.raw`\beta_{t}\max(0,\,d(\theta)-R)`}
                title="Central-place constraint"
              >
                A soft penalty (β<sub>t</sub> &lt; 0) on distance beyond an
                operational radius R from the nest: a soft boundary rather than
                a hard one.
              </Term>
              <Term
                tex={String.raw`\beta_{u}\,r(\theta)`}
                title="Barrier repulsion"
              >
                Active only under a “full landscape” setting with barrier
                layers, which this project does not use.
              </Term>
            </div>
            <p className="mt-5 lg:mt-3 text-xs md:text-sm lg:text-xs text-white/60 leading-relaxed">
              Candidates that would land outside the domain take a large utility
              penalty. A step that would still leave the domain is reflected, in
              both position and heading, so momentum is kept rather than
              discarded at the edge.
            </p>
          </Panel>
        </Section>

        {/* =========================================
            SECTION 09: ARS AND ENERGY
        ========================================= */}
        <Section title="9. Area-restricted search and energy" indicator={false} fit>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 lg:items-start">
            <Panel className="lg:p-6">
              <h3 className="text-base md:text-lg font-semibold text-white mb-3">
                Area-restricted search
              </h3>
              <P>
                Foragers are widely reported to move fast and directly through
                unproductive ground, and slower and more tortuously once they
                start to find resources (Kareiva &amp; Odell 1987; Benhamou
                1992; Fauchald &amp; Tveraa 2003). Here that is an exponentially
                weighted average of suitability at the animal’s own recently
                visited cells, passed through a logistic switch:
              </P>
              <div className="my-4 rounded-sm border border-white/10 bg-black/30 px-4 py-3 text-sm md:text-base">
                <Equation tex={EQ_ARS} />
              </div>
              <P last>
                θ<sub>0</sub> is the same threshold used to enter Foraging, so
                “good enough to forage” and “good enough to stop treating this
                as transit” share one definition. τ scales step length (up to
                1.5× at τ = 1) and resets at the start of each trip. It is
                purely local: it depends only on cells the animal has already
                occupied, not on any landscape-wide information.
              </P>
            </Panel>
            <Panel className="lg:p-6">
              <h3 className="text-base md:text-lg font-semibold text-white mb-3">
                Energetic constraints
              </h3>
              <P>
                The animal carries a scalar energy budget, spent on movement
                (scaled by terrain friction where it applies) and, for an animal
                provisioning young, on a separate offspring energy pool with its
                own decay and delivery dynamics.
              </P>
              <P last>
                At every step in every outbound state a hard check is made: if
                the remaining energy would not cover the straight-line return
                plus a fixed safety margin, the animal switches to Returning,
                overriding whatever the movement rule would have chosen. It is a
                simple, deterministic stand-in for avoiding starvation, not a
                learned or optimised stopping rule.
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
            <P>
              The habitat term is proportional to local suitability. On a
              landscape where good habitat covers only a small fraction of the
              domain, it is effectively zero once the animal is any distance
              from a patch. The path is then governed almost entirely by
              persistence, an unbiased correlated random walk, with long,
              undirected excursions through unsuitable ground and nothing to
              correct them. A bias of the biased correlated random walk form
              (Bovet &amp; Benhamou 1988) fixes this, because it does not vanish
              under the same conditions.
            </P>
            <P last>
              What the bias points towards is the question. Each version below
              was replaced because of a specific failure found by inspecting
              simulated tracks, not by reasoning in advance.
            </P>
          </Panel>
          <div className="mt-4 md:mt-6 grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6 text-sm text-white/75 font-light">
            <Card tone="indigo" title="Why the mean fails">
              The suitability-weighted mean of a symmetric, multi-peaked surface
              is its centre of symmetry. On L4 that is the nest, so the bias
              term is zero. The failure is structural, not a rare accident: a
              mean is not robust to multimodality.
            </Card>
            <Card tone="orange" title="Why “nearest” fails">
              It fixes symmetry but is a fixed function of position, so the
              animal visits the same patch on every trip. It also needed extra
              parameters (a patch-detection threshold, a distance scale, a
              jitter radius) tuned on the benchmark set, which raises concerns
              about other landscapes.
            </Card>
            <Card tone="yellow" title="Current approach">
              Draw the goal from the grid with probability proportional to h(x)
              <sup>p</sup> (here p = 8). Draws land near one mode or another,
              and a fresh draw each trip alternates between patches. There is no
              distance term: the distance penalty and energy budget already stop
              trips to very distant draws.
            </Card>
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
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {LANDSCAPES.map((l) => (
                <div
                  key={l.id}
                  className="rounded-sm border border-white/10 bg-white/5 p-3"
                >
                  <div className="font-semibold text-white">{l.id}</div>
                  <div className="text-xs text-white/55">{l.design}</div>
                  <div className="mt-1 text-xs text-white/75 leading-snug">
                    {l.blurb}
                  </div>
                </div>
              ))}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-5 mt-6 lg:mt-4">
              <div>
                <h3 className="text-base md:text-lg font-semibold text-white mb-2">
                  Four stylised landscapes
                </h3>
                <P last>
                  They cross habitat concentration (one dominant region versus
                  several smaller ones) with spatial contiguity (one connected
                  region versus several). They are benchmark cases, not attempts
                  at realism: each stresses a different part of the movement and
                  goal-selection logic, so errors show up on simple,
                  interpretable cases before the model meets real, empirically
                  derived landscapes.
                </P>
              </div>
              <div>
                <h3 className="text-base md:text-lg font-semibold text-white mb-2">
                  What the first test measures
                </h3>
                <P last>
                  As a simulated run gets longer, how much of the domain does
                  the track cover? For one parameterisation and a fixed seed,
                  runs of 20,000 to 100,000 steps are made on each landscape,
                  and the fraction of cells visited is recorded over the whole
                  domain and over suitable habitat only. Coverage is measured
                  along the continuous path, since a step can exceed one cell,
                  and an elbow heuristic finds where extra simulation stops
                  adding coverage.
                </P>
              </div>
            </div>
            <p className="mt-6 lg:mt-4 text-sm md:text-base text-yellow-300 leading-relaxed">
              My current work is focussed around integrating ecological rasters
              with the animal’s movement model, allowing for avoidance of
              ecological obstacles and a greater affinity for suitable habitat
              when in a foraging state.
            </p>
            <div className="mt-6 lg:mt-4 pt-4 lg:pt-3 border-t border-white/10 text-xs text-white/50 leading-relaxed">
              <p className="font-semibold text-white/65 mb-1">References</p>
              <p>
                Avgar et al. (2016) <em>Methods Ecol Evol</em>. Benhamou (1992){" "}
                <em>J Theor Biol</em>. Bovet &amp; Benhamou (1988){" "}
                <em>J Theor Biol</em>. Fauchald &amp; Tveraa (2003){" "}
                <em>Ecology</em>. Forester et al. (2009) <em>Ecology</em>.
                Fortin et al. (2005) <em>Ecology</em>. Kareiva &amp; Odell
                (1987) <em>Am Nat</em>. Orians &amp; Pearson (1979) in{" "}
                <em>Analysis of Ecological Systems</em>.
              </p>
            </div>
          </Panel>
        </Section>
      </div>
    </main>
  );
}

// ---------------------------------------------------------------------------
// Equations
// ---------------------------------------------------------------------------

const LANDSCAPES = [
  {
    id: "L1",
    design: "High skew, high contiguity",
    blurb: "A single off-centre Gaussian peak",
  },
  {
    id: "L2",
    design: "High skew, low contiguity",
    blurb: "Twelve small, irregularly scattered peaks",
  },
  {
    id: "L3",
    design: "Low skew, high contiguity",
    blurb: "One broad, centrally located plateau",
  },
  {
    id: "L4",
    design: "Low skew, low contiguity",
    blurb: "Four peaks placed symmetrically around the nest",
  },
];

const EQ_UTILITY = String.raw`U(\theta)=\gamma\cos(\theta-\phi)+\beta_{\text{bias}}\cos(\theta-\psi)+\beta_{h}\,s(\theta)\,a+\beta_{u}\,r(\theta)+\beta_{t}\max\bigl(0,\,d(\theta)-R\bigr)`;
const EQ_SOFTMAX = String.raw`P(\theta_k)=\dfrac{e^{U(\theta_k)}}{\sum_{j=1}^{K}e^{U(\theta_j)}},\qquad K=16`;
const EQ_ARS = String.raw`\bar{s}_t=(1-\alpha)\,\bar{s}_{t-1}+\alpha\,s_t,\qquad \tau_t=\dfrac{1}{1+\exp\bigl[k(\bar{s}_t-\theta_0)\bigr]}`;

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

const TONES = {
  indigo: { hover: "hover:border-indigo-400/30", title: "text-indigo-300" },
  orange: { hover: "hover:border-orange-400/30", title: "text-orange-300" },
  yellow: { hover: "hover:border-yellow-300/30", title: "text-yellow-300" },
} as const;

function Card({
  tone,
  title,
  children,
}: {
  tone: keyof typeof TONES;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className={`bg-black/25 backdrop-blur-md border border-white/10 rounded-sm p-4 md:p-5 shadow-xl transition-colors ${TONES[tone].hover}`}
    >
      <h4 className={`text-xs tracking-wide mb-1 md:mb-2 ${TONES[tone].title}`}>
        {title}
      </h4>
      <p className="leading-relaxed text-[12px]">{children}</p>
    </div>
  );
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

function Term({
  tex,
  title,
  children,
}: {
  tex: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div className="flex flex-wrap items-baseline gap-x-3">
        <span className="font-semibold text-white">{title}</span>
        <span className="text-white/80 text-sm">
          <Equation tex={tex} display={false} className="inline-block" />
        </span>
      </div>
      <p className="mt-1 text-white/70">{children}</p>
    </div>
  );
}
