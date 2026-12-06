import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

export function Accent({ children }) {
  return <span className="landing-accent">{children}</span>;
}

export function RevealHeading({
  as: Heading = "h2",
  text,
  accent = "",
  className = "",
  ...props
}) {
  const prefersReducedMotion = useReducedMotion();
  const words = text.split(/\s+/);
  const accentWords = accent ? accent.split(/\s+/).length : 0;
  const accentStart = words.length - accentWords;

  const renderWord = (word, index) => {
    if (prefersReducedMotion) {
      return (
        <span className="landing-heading-reveal__word" key={`${word}-${index}`}>
          {word}
        </span>
      );
    }

    return (
      <motion.span
        className="landing-heading-reveal__word"
        initial={{ opacity: 0, y: 8, filter: "blur(6px)" }}
        whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
        viewport={{ once: true, amount: 0.65 }}
        transition={{ duration: 0.42, delay: index * 0.045, ease: [0.16, 1, 0.3, 1] }}
        key={`${word}-${index}`}
      >
        {word}
      </motion.span>
    );
  };

  const prefix = words.slice(0, accentStart).map(renderWord);
  const suffix = words.slice(accentStart).map((word, index) =>
    renderWord(word, accentStart + index)
  );

  return (
    <Heading className={`landing-heading-reveal${className ? ` ${className}` : ""}`} {...props}>
      {prefix.map((word, index) => (
        <span key={`prefix-${index}`}>
          {index > 0 ? " " : ""}
          {word}
        </span>
      ))}
      {suffix.length > 0 && (
        <Accent>
          {prefix.length > 0 ? " " : ""}
          {suffix.map((word, index) => (
            <span key={`accent-${index}`}>
              {index > 0 ? " " : ""}
              {word}
            </span>
          ))}
        </Accent>
      )}
    </Heading>
  );
}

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
 * display headline, and muted description.
 */
export function Section({
  id,
  dataNav,
  title,
  titleAccent = "",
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
        {(title || description) && (
          <Reveal>
            <header className={`landing-section__header landing-section__header--${align}`}>
              {title && (
                <RevealHeading
                  className="landing-h2"
                  text={title}
                  accent={titleAccent}
                />
              )}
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
