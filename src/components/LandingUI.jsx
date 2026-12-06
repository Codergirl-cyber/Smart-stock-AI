import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

/**
 * Reusable lightweight SVG film-grain noise overlay.
 */
export function NoiseOverlay({ page = false, className = "" }) {
  return (
    <div
      aria-hidden="true"
      className={`landing-grain${page ? " landing-grain--page" : ""}${className ? ` ${className}` : ""}`}
    />
  );
}

/**
 * Reusable terracotta -> deep plum -> transparent glow gradient layer.
 */
export function GlowBackdrop({ variant = "section", className = "" }) {
  return (
    <div
      aria-hidden="true"
      className={`landing-glow landing-glow--${variant}${className ? ` ${className}` : ""}`}
    />
  );
}

/**
 * Subtle scroll-reveal wrapper; simplifies automatically under prefers-reduced-motion.
 */
export function Reveal({ children, delay = 0, className = "" }) {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.5, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
}

/**
 * Shared Section wrapper with consistent max-width, vertical padding,
 * optional eyebrow label, tight display headline, and muted description.
 */
export function Section({
  id,
  dataNav,
  eyebrow,
  title,
  description,
  align = "center",
  bordered = false,
  surface = false,
  glow = false,
  className = "",
  children,
}) {
  return (
    <section
      id={id}
      data-nav={dataNav}
      className={[
        "landing-section",
        bordered ? "landing-section--bordered" : "",
        surface ? "landing-section--surface" : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {glow && <GlowBackdrop variant="section" />}
      <div className="landing-section__inner">
        {(eyebrow || title || description) && (
          <Reveal>
            <header className={`landing-section__header landing-section__header--${align}`}>
              {eyebrow && (
                <div className="landing-eyebrow">
                  <span className="landing-eyebrow__dot" aria-hidden="true" />
                  <span>{eyebrow}</span>
                </div>
              )}
              {title && <h2 className="landing-h2">{title}</h2>}
              {description && <p className="landing-muted">{description}</p>}
            </header>
          </Reveal>
        )}
        {children}
      </div>
    </section>
  );
}

/**
 * Homepage button with Render-inspired primary (white/black) and secondary (dark/border)
 * variants alongside SellerSync's existing terracotta accent variant.
 */
export function LandingButton({
  children,
  variant = "primary",
  type = "button",
  onClick,
  className = "",
  ...props
}) {
  const [ripples, setRipples] = useState([]);
  const prefersReducedMotion = useReducedMotion();

  const handleClick = (event) => {
    if (variant === "accent" && !prefersReducedMotion) {
      const rect = event.currentTarget.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      const rippleId = `${Date.now()}-${Math.random()}`;

      setRipples((prev) => [...prev, { id: rippleId, x, y }]);
      window.setTimeout(() => {
        setRipples((prev) => prev.filter((item) => item.id !== rippleId));
      }, 650);
    }

    onClick?.(event);
  };

  return (
    <button
      type={type}
      onClick={handleClick}
      className={`landing-btn landing-btn--${variant}${className ? ` ${className}` : ""}`}
      {...props}
    >
      {children}
      {ripples.map((ripple) => (
        <motion.span
          key={ripple.id}
          aria-hidden="true"
          className="landing-btn__ripple"
          initial={{ opacity: 0.35, scale: 0 }}
          animate={{ opacity: 0, scale: 2.8 }}
          transition={{ duration: 0.65, ease: "easeOut" }}
          style={{ left: ripple.x, top: ripple.y }}
        />
      ))}
    </button>
  );
}
