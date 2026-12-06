import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import {
  GlowBackdrop,
  LandingButton,
  RevealHeading,
} from "./LandingUI";

export default function LandingHero({ onStart, onSignIn }) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section className="landing-hero-track">
      <div className="landing-hero-sticky">
        <div className="landing-grid-bg" aria-hidden="true" />
        <GlowBackdrop variant="hero" />

        <div className="landing-hero__inner">
          {/* Left column: Hero Copy + CTAs */}
          <motion.div
            className="landing-hero__copy"
            initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
          >
            <RevealHeading
              as="h1"
              className="landing-h1"
              text="Keep products, orders, customers, and revenue in one place."
              accent="revenue in one place."
            />

            <p className="landing-lead">
              SellerSync gives small sellers a clear way to manage inventory, follow orders, review
              customer activity, and keep an eye on transactions without juggling separate
              spreadsheets or tools.
            </p>

            <div className="landing-hero__actions">
              <LandingButton variant="primary" onClick={onStart}>
                Start with SellerSync
                <ArrowRight size={16} aria-hidden="true" />
              </LandingButton>
              <LandingButton variant="secondary" onClick={onSignIn}>
                Sign in
              </LandingButton>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
