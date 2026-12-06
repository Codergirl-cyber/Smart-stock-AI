import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { AlertTriangle, ArrowRight, ShoppingBag, TrendingUp } from "lucide-react";
import {
  GlowBackdrop,
  LandingButton,
  NoiseOverlay,
  RevealHeading,
} from "./LandingUI";

const MOCK_ORDERS = [
  {
    id: "#SS-1048",
    customer: "Aanya Kapoor",
    item: "Terracotta Tote",
    amount: "$54.00",
    status: "Pending",
    statusKey: "pending",
  },
  {
    id: "#SS-1047",
    customer: "Maya Rao",
    item: "Linen Wrap Dress",
    amount: "$88.00",
    status: "Shipped",
    statusKey: "shipped",
  },
  {
    id: "#SS-1046",
    customer: "Rohan Patel",
    item: "Ceramic Mug Set",
    amount: "$42.00",
    status: "Delivered",
    statusKey: "delivered",
  },
];

function useDesktopStickyEnabled() {
  const [enabled, setEnabled] = useState(() => {
    if (typeof window === "undefined") return true;
    return window.matchMedia("(min-width: 1025px) and (min-height: 620px)").matches;
  });

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1025px) and (min-height: 620px)");
    const update = () => setEnabled(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  return enabled;
}

export default function LandingHero({ onStart, onSignIn }) {
  const heroTrackRef = useRef(null);
  const prefersReducedMotion = useReducedMotion();
  const isDesktopSticky = useDesktopStickyEnabled();
  const enableScrollFX = isDesktopSticky && !prefersReducedMotion;

  const { scrollYProgress } = useScroll({
    target: heroTrackRef,
    offset: ["start start", "end end"],
  });

  // Hero text: gradually fades out, moves up ~60px, and scales down slightly over the first ~60% viewport scroll
  const textY = useTransform(scrollYProgress, [0, 1], [0, -60]);
  const textScale = useTransform(scrollYProgress, [0, 1], [1, 0.95]);
  const textOpacity = useTransform(scrollYProgress, [0, 0.25, 0.92, 1], [1, 0.92, 0.08, 0]);

  // Main product mockup window: slower parallax layer
  const windowY = useTransform(scrollYProgress, [0, 1], [0, -28]);
  const windowScale = useTransform(scrollYProgress, [0, 1], [1, 0.975]);
  const windowOpacity = useTransform(scrollYProgress, [0, 0.6, 1], [1, 0.92, 0.2]);

  // Floating card 1 ("New order"): fastest upward parallax
  const orderFloatY = useTransform(scrollYProgress, [0, 1], [0, -96]);
  const orderFloatScale = useTransform(scrollYProgress, [0, 1], [1, 0.94]);
  const orderFloatOpacity = useTransform(scrollYProgress, [0, 0.4, 0.92, 1], [1, 0.95, 0.12, 0]);

  // Floating card 2 ("Stock low"): mid-speed parallax
  const stockFloatY = useTransform(scrollYProgress, [0, 1], [0, -64]);
  const stockFloatScale = useTransform(scrollYProgress, [0, 1], [1, 0.95]);
  const stockFloatOpacity = useTransform(scrollYProgress, [0, 0.45, 0.95, 1], [1, 0.92, 0.14, 0]);

  const textScrollStyle = enableScrollFX
    ? { y: textY, scale: textScale, opacity: textOpacity, willChange: "transform, opacity" }
    : undefined;

  const windowScrollStyle = enableScrollFX
    ? { y: windowY, scale: windowScale, opacity: windowOpacity, willChange: "transform, opacity" }
    : undefined;

  const orderFloatScrollStyle = enableScrollFX
    ? { y: orderFloatY, scale: orderFloatScale, opacity: orderFloatOpacity, willChange: "transform, opacity" }
    : undefined;

  const stockFloatScrollStyle = enableScrollFX
    ? { y: stockFloatY, scale: stockFloatScale, opacity: stockFloatOpacity, willChange: "transform, opacity" }
    : undefined;

  return (
    <section ref={heroTrackRef} className="landing-hero-track">
      <div className="landing-hero-sticky">
        <div className="landing-grid-bg" aria-hidden="true" />
        <GlowBackdrop variant="hero" />

        <div className="landing-hero__inner">
          {/* Left column: Hero Copy + CTAs */}
          <motion.div
            className="landing-hero__copy"
            style={textScrollStyle}
            initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="landing-badge">
              <span className="landing-badge__dot" aria-hidden="true" />
              <span className="landing-badge__text">
                A practical CRM-style workspace for sellers
              </span>
            </div>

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

          {/* Right column: Mini Product Mockup + Parallax Floating Cards */}
          <motion.div
            className="landing-mockup-stage"
            initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
          >
            {/* Main Dark Window */}
            <motion.div className="landing-mockup-window" style={windowScrollStyle}>
              <GlowBackdrop variant="card" />
              <NoiseOverlay />
              <div className="landing-preview__top-border" aria-hidden="true" />

              <div className="landing-mockup-window__inner">
                {/* 3-Dot Window Chrome */}
                <div className="landing-mockup-chrome">
                  <div className="landing-mockup-dots" aria-hidden="true">
                    <span className="landing-mockup-dot landing-mockup-dot--close" />
                    <span className="landing-mockup-dot landing-mockup-dot--min" />
                    <span className="landing-mockup-dot landing-mockup-dot--max" />
                  </div>
                  <span className="landing-mockup-chrome__title">Today at a glance</span>
                  <span className="landing-preview__status">
                    <span className="landing-preview__status-dot" aria-hidden="true" />
                    Live
                  </span>
                </div>

                {/* Revenue + Sparkline Card */}
                <div className="landing-mockup-revenue">
                  <div>
                    <div className="landing-mockup-revenue__label">Weekly revenue</div>
                    <div className="landing-mockup-revenue__row">
                      <span className="landing-mockup-revenue__value">$4,820</span>
                      <span className="landing-mockup-revenue__delta">
                        <TrendingUp size={12} aria-hidden="true" />
                        +18.4%
                      </span>
                    </div>
                  </div>

                  <svg
                    className="landing-mockup-sparkline"
                    viewBox="0 0 160 46"
                    fill="none"
                    role="img"
                    aria-label="Weekly revenue upward trend sparkline"
                  >
                    <defs>
                      <linearGradient id="ssSparkFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="var(--landing-accent)" stopOpacity="0.34" />
                        <stop offset="100%" stopColor="var(--landing-accent)" stopOpacity="0" />
                      </linearGradient>
                    </defs>
                    <path
                      d="M4 38 C 22 36, 28 29, 44 31 C 60 33, 68 22, 86 20 C 104 18, 114 23, 130 12 C 141 5, 149 8, 155 4 L 155 44 L 4 44 Z"
                      fill="url(#ssSparkFill)"
                    />
                    <path
                      d="M4 38 C 22 36, 28 29, 44 31 C 60 33, 68 22, 86 20 C 104 18, 114 23, 130 12 C 141 5, 149 8, 155 4"
                      stroke="var(--landing-accent)"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                    <circle cx="155" cy="4" r="3" fill="var(--landing-accent)" />
                  </svg>
                </div>

                {/* Short Orders List with Status Chips */}
                <div className="landing-mockup-orders">
                  <div className="landing-mockup-orders__head">
                    <span>Recent orders</span>
                    <span>3 active</span>
                  </div>
                  <ul className="landing-mockup-orders__list">
                    {MOCK_ORDERS.map((order) => (
                      <li key={order.id} className="landing-mockup-order-row">
                        <div className="landing-mockup-order-row__main">
                          <span className="landing-mockup-order-row__id">{order.id}</span>
                          <span className="landing-mockup-order-row__meta">
                            {order.customer} · {order.item}
                          </span>
                        </div>
                        <div className="landing-mockup-order-row__right">
                          <span className="landing-mockup-order-row__amount">{order.amount}</span>
                          <span
                            className={`landing-status-chip landing-status-chip--${order.statusKey}`}
                          >
                            {order.status}
                          </span>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Low-Stock Alert Bar */}
                <div className="landing-mockup-alert">
                  <div className="landing-mockup-alert__left">
                    <AlertTriangle
                      size={14}
                      className="landing-mockup-alert__icon"
                      aria-hidden="true"
                    />
                    <span className="landing-mockup-alert__text">
                      <strong>Low stock alert:</strong> Linen Wrap Dress (3 left)
                    </span>
                  </div>
                  <span className="landing-mockup-alert__tag">Restock</span>
                </div>
              </div>
            </motion.div>

            {/* Floating Parallax Cards */}
            <div className="landing-mockup-floats">
              <motion.div
                className="landing-float-card landing-float-card--order"
                style={orderFloatScrollStyle}
              >
                <div className="landing-float-card__top">
                  <span className="landing-float-card__icon landing-float-card__icon--accent">
                    <ShoppingBag size={13} aria-hidden="true" />
                  </span>
                  <span className="landing-float-card__label">New order</span>
                  <span className="landing-float-card__time">Just now</span>
                </div>
                <div className="landing-float-card__title">@studio.noor · 2× Clay Vase</div>
                <div className="landing-float-card__sub">$68.00 · Paid via IG DM</div>
              </motion.div>

              <motion.div
                className="landing-float-card landing-float-card--stock"
                style={stockFloatScrollStyle}
              >
                <div className="landing-float-card__top">
                  <span className="landing-float-card__icon landing-float-card__icon--warn">
                    <AlertTriangle size={13} aria-hidden="true" />
                  </span>
                  <span className="landing-float-card__label">Stock low</span>
                  <span className="landing-float-card__time landing-float-card__time--mono">
                    SKU-014
                  </span>
                </div>
                <div className="landing-float-card__title">Linen Wrap Dress · 3 left</div>
                <div className="landing-float-card__sub">Below 5-unit threshold</div>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
