import { useRef, useState } from "react";
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { PackagePlus, ShoppingBag, Users, TrendingUp } from "lucide-react";
import { GlowBackdrop, Reveal } from "./LandingUI";

const WORKFLOW_STEPS = [
  {
    step: "01",
    title: "Add products",
    desc: "Build a catalog with prices, variants, and stock thresholds so nothing goes untracked.",
    Icon: PackagePlus,
  },
  {
    step: "02",
    title: "Receive orders",
    desc: "Log incoming orders from DMs or links and keep fulfillment statuses updated in real time.",
    Icon: ShoppingBag,
  },
  {
    step: "03",
    title: "Track customers",
    desc: "Build an automatic directory of buyer histories, repeat shoppers, and order preferences.",
    Icon: Users,
  },
  {
    step: "04",
    title: "Review revenue",
    desc: "Monitor payouts, spot top-selling items, and catch low-stock alerts before they cost sales.",
    Icon: TrendingUp,
  },
];

function stepIndexForProgress(progress) {
  if (progress >= 0.78) return 3;
  if (progress >= 0.52) return 2;
  if (progress >= 0.25) return 1;
  return 0;
}

/**
 * 4-step Workflow section matching navbar's #workflow anchor.
 * Highlights each step sequentially as the user scrolls through the section.
 */
export default function WorkflowSection() {
  const sectionRef = useRef(null);
  const prefersReducedMotion = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start 80%", "center 40%"],
  });

  const lineScale = useTransform(scrollYProgress, [0.05, 0.92], [0, 1]);

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    if (prefersReducedMotion) return;
    const next = stepIndexForProgress(latest);
    setActiveIndex((prev) => (prev === next ? prev : next));
  });

  return (
    <section
      ref={sectionRef}
      id="workflow"
      data-nav="workflow"
      className="landing-section landing-section--bordered landing-section--surface"
    >
      <GlowBackdrop variant="section" />

      <div className="landing-section__inner">
        <Reveal>
          <header className="landing-section__header landing-section__header--center">
            <div className="landing-eyebrow">
              <span className="landing-eyebrow__dot" aria-hidden="true" />
              <span>HOW IT WORKS</span>
            </div>
            <h2 className="landing-h2">A simple flow for everyday operations</h2>
            <p className="landing-muted">
              From adding your first product to reviewing weekly revenue, SellerSync keeps every
              step connected.
            </p>
          </header>
        </Reveal>

        <div className="landing-workflow">
          {/* Desktop horizontal connecting line */}
          <div className="landing-workflow__rail landing-workflow__rail--horizontal" aria-hidden="true">
            <motion.div
              className="landing-workflow__rail-fill"
              style={
                prefersReducedMotion
                  ? { scaleX: 1 }
                  : { scaleX: lineScale }
              }
            />
          </div>

          {/* Mobile/tablet vertical connecting line */}
          <div className="landing-workflow__rail landing-workflow__rail--vertical" aria-hidden="true">
            <motion.div
              className="landing-workflow__rail-fill landing-workflow__rail-fill--vertical"
              style={
                prefersReducedMotion
                  ? { scaleY: 1 }
                  : { scaleY: lineScale }
              }
            />
          </div>

          <div className="landing-workflow__steps">
            {WORKFLOW_STEPS.map((item, idx) => {
              const StepIcon = item.Icon;
              const isReached = prefersReducedMotion || idx <= activeIndex;
              const isCurrent = !prefersReducedMotion && idx === activeIndex;

              return (
                <article
                  key={item.step}
                  className={[
                    "landing-workflow-step",
                    isReached ? "is-reached" : "",
                    isCurrent ? "is-current" : "",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                >
                  <div className="landing-workflow-step__node-row">
                    <span className="landing-workflow-step__node" aria-hidden="true">
                      <StepIcon size={16} strokeWidth={1.9} />
                    </span>
                    <span className="landing-workflow-step__num">{item.step}</span>
                  </div>

                  <div className="landing-workflow-step__card">
                    <h3 className="landing-h3">{item.title}</h3>
                    <p className="landing-muted landing-muted--sm">{item.desc}</p>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
