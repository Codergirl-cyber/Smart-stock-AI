import { useEffect, useRef } from "react";

const DECAY_MS = 780;
const DEFAULT_CELL_SIZE = 38;
const SUBCELL_DIVISIONS = 8;

/**
 * Parses a CSS color string (#hex, rgb(), rgba()) into an [r, g, b] tuple.
 */
function parseCssColor(value, fallback) {
  if (!value) return fallback;
  const trimmed = value.trim();

  if (trimmed.startsWith("#")) {
    const hex = trimmed.slice(1);
    if (hex.length === 3) {
      return [
        parseInt(hex[0] + hex[0], 16),
        parseInt(hex[1] + hex[1], 16),
        parseInt(hex[2] + hex[2], 16),
      ];
    }
    if (hex.length >= 6) {
      return [
        parseInt(hex.slice(0, 2), 16),
        parseInt(hex.slice(2, 4), 16),
        parseInt(hex.slice(4, 6), 16),
      ];
    }
  }

  const rgbMatch = trimmed.match(/rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)/i);
  if (rgbMatch) {
    return [Number(rgbMatch[1]), Number(rgbMatch[2]), Number(rgbMatch[3])];
  }

  return fallback;
}

function mixRgb(a, b, t) {
  return [
    Math.round(a[0] + (b[0] - a[0]) * t),
    Math.round(a[1] + (b[1] - a[1]) * t),
    Math.round(a[2] + (b[2] - a[2]) * t),
  ];
}

function rgbaString(rgb, alpha) {
  return `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha.toFixed(3)})`;
}

/**
 * Deterministic pseudo-random value in [0, 1) for a grid coordinate.
 */
function cellHash(col, row) {
  const n = Math.sin(col * 127.1 + row * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

/**
 * Full-width interactive <canvas> grid inspired by Folk.
 * - Hover (desktop pointer only): lights the hovered cell with accent + dimmer neighbors,
 *   leaving a smoothly decaying trail (~780ms).
 * - Scroll: sweeps a diagonal wave across the grid using terracotta, plum, and warm tints.
 * - Performance: IntersectionObserver pauses rAF when off-screen, and stops rAF when idle.
 * - Reduced motion: renders a crisp static pattern with no animation loop.
 */
export default function InteractiveGrid({
  id,
  dataNav,
  cellSize = DEFAULT_CELL_SIZE,
  className = "",
  children,
}) {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return undefined;

    const ctx = canvas.getContext("2d");
    if (!ctx) return undefined;

    const gridLine = getComputedStyle(container)
      .getPropertyValue("--landing-grid-line")
      .trim() || "rgba(255, 255, 255, 0.12)";
    const majorGridLine = getComputedStyle(container)
      .getPropertyValue("--landing-grid-major-line")
      .trim() || "rgba(255, 255, 255, 0.14)";

    const reducedMotionMq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const coarsePointerMq = window.matchMedia("(hover: none), (pointer: coarse)");

    let prefersReducedMotion = reducedMotionMq.matches;
    let isTouchOnly = coarsePointerMq.matches;

    // Resolve SellerSync design tokens from CSS custom properties
    const readPalette = () => {
      const styles = getComputedStyle(container);
      const accent = parseCssColor(styles.getPropertyValue("--landing-accent"), [217, 106, 83]);
      const plum = parseCssColor(styles.getPropertyValue("--landing-plum"), [61, 30, 66]);
      const plumDeep = parseCssColor(styles.getPropertyValue("--landing-plum-deep"), [30, 27, 46]);
      const warmText = parseCssColor(styles.getPropertyValue("--landing-text"), [245, 241, 235]);

      return {
        accent,
        accentSoft: mixRgb(accent, warmText, 0.25),
        plum,
        plumTint: mixRgb(plum, accent, 0.38),
        plumDeep,
      };
    };

    let palette = readPalette();
    let width = 0;
    let height = 0;
    let dpr = 1;
    let cols = 0;
    let rows = 0;
    let intensities = new Float32Array(0);

    let isInView = false;
    let rafId = null;
    let lastFrameTime = 0;
    let scrollDirty = true;
    let scrollProgress = 0.45;

    let lastPointerCol = -1;
    let lastPointerRow = -1;

    const computeScrollProgress = () => {
      const rect = container.getBoundingClientRect();
      const total = window.innerHeight + rect.height;
      if (total <= 0) return 0.5;
      const raw = (window.innerHeight - rect.top) / total;
      return Math.max(0, Math.min(1, raw));
    };

    const resizeCanvas = () => {
      const rect = container.getBoundingClientRect();
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      const nextCols = Math.max(1, Math.ceil(width / cellSize));
      const nextRows = Math.max(1, Math.ceil(height / cellSize));

      if (nextCols !== cols || nextRows !== rows) {
        cols = nextCols;
        rows = nextRows;
        intensities = new Float32Array(cols * rows);
      }

      palette = readPalette();
      scrollProgress = prefersReducedMotion ? 0.5 : computeScrollProgress();
      draw(scrollProgress);
    };

    const boostCell = (c, r, amount) => {
      if (c < 0 || r < 0 || c >= cols || r >= rows) return;
      const idx = r * cols + c;
      if (amount > intensities[idx]) {
        intensities[idx] = amount;
      }
    };

    const stampHoverAt = (col, row) => {
      boostCell(col, row, 1);
      // Orthogonal neighbors (dimmer)
      boostCell(col - 1, row, 0.42);
      boostCell(col + 1, row, 0.42);
      boostCell(col, row - 1, 0.42);
      boostCell(col, row + 1, 0.42);
      // Diagonal neighbors (subtle)
      boostCell(col - 1, row - 1, 0.2);
      boostCell(col + 1, row - 1, 0.2);
      boostCell(col - 1, row + 1, 0.2);
      boostCell(col + 1, row + 1, 0.2);
    };

    const draw = (progress) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      // Diagonal wave sweep position driven by scroll progress (forms down, un-forms up)
      const waveCenter = progress * 1.38 - 0.19;
      const waveWidth = 0.24;

      // 1. Fill scroll-pattern cells & hover trail cells
      for (let r = 0; r < rows; r += 1) {
        const y = r * cellSize;
        const normY = rows > 1 ? r / (rows - 1) : 0.5;

        for (let c = 0; c < cols; c += 1) {
          const x = c * cellSize;
          const normX = cols > 1 ? c / (cols - 1) : 0.5;

          // Diagonal coordinate across the grid
          const diag = normX * 0.62 + normY * 0.38;
          const dist = Math.abs(diag - waveCenter);
          const waveEnvelope = Math.exp(-(dist * dist) / (2 * waveWidth * waveWidth));

          const h = cellHash(c, r);
          const harmonic = 0.5 + 0.5 * Math.sin(c * 0.65 - r * 0.45 + progress * 5.2);
          const scrollSignal = waveEnvelope * (0.35 + 0.65 * harmonic);

          // Select palette tint deterministically per cell
          if (scrollSignal > 0.14 && h > 0.22) {
            let cellRgb;
            let maxAlpha;

            if (h > 0.85) {
              cellRgb = palette.accent;
              maxAlpha = 0.34;
            } else if (h > 0.68) {
              cellRgb = palette.accentSoft;
              maxAlpha = 0.24;
            } else if (h > 0.52) {
              cellRgb = palette.plumTint;
              maxAlpha = 0.32;
            } else if (h > 0.36) {
              cellRgb = palette.plum;
              maxAlpha = 0.42;
            } else {
              cellRgb = palette.plumDeep;
              maxAlpha = 0.52;
            }

            const alpha = Math.min(maxAlpha, scrollSignal * maxAlpha);
            ctx.fillStyle = rgbaString(cellRgb, alpha);
            ctx.fillRect(x + 1, y + 1, cellSize - 1, cellSize - 1);
          }

          // Hover trail overlay (desktop pointer)
          const hoverVal = intensities[r * cols + c];
          if (hoverVal > 0.005) {
            const eased = hoverVal * hoverVal * (3 - 2 * hoverVal);
            ctx.fillStyle = rgbaString(palette.accent, eased * 0.62);
            ctx.fillRect(x + 1, y + 1, cellSize - 1, cellSize - 1);
          }
        }
      }

      // 2. Light 8x8 subdivisions inside each grid cell
      const subcellSize = cellSize / SUBCELL_DIVISIONS;
      ctx.strokeStyle = gridLine;
      ctx.lineWidth = 0.5;
      ctx.beginPath();

      for (let c = 1; c < cols * SUBCELL_DIVISIONS; c += 1) {
        if (c % SUBCELL_DIVISIONS === 0) continue;
        const lineX = Math.floor(c * subcellSize) + 0.5;
        if (lineX <= width) {
          ctx.moveTo(lineX, 0);
          ctx.lineTo(lineX, height);
        }
      }

      for (let r = 1; r < rows * SUBCELL_DIVISIONS; r += 1) {
        if (r % SUBCELL_DIVISIONS === 0) continue;
        const lineY = Math.floor(r * subcellSize) + 0.5;
        if (lineY <= height) {
          ctx.moveTo(0, lineY);
          ctx.lineTo(width, lineY);
        }
      }

      ctx.stroke();

      // 3. Crisp 1px low-opacity grid lines
      ctx.strokeStyle = majorGridLine;
      ctx.lineWidth = 1;
      ctx.beginPath();

      for (let c = 0; c <= cols; c += 1) {
        const lineX = Math.floor(c * cellSize) + 0.5;
        ctx.moveTo(lineX, 0);
        ctx.lineTo(lineX, height);
      }

      for (let r = 0; r <= rows; r += 1) {
        const lineY = Math.floor(r * cellSize) + 0.5;
        ctx.moveTo(0, lineY);
        ctx.lineTo(width, lineY);
      }

      ctx.stroke();
    };

    const stopLoop = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      lastFrameTime = 0;
    };

    const tick = (now) => {
      if (!isInView || prefersReducedMotion) {
        stopLoop();
        return;
      }

      const dt = lastFrameTime ? Math.min(64, now - lastFrameTime) : 16;
      lastFrameTime = now;

      let anyCellAlive = false;
      const decayStep = dt / DECAY_MS;

      for (let i = 0; i < intensities.length; i += 1) {
        if (intensities[i] > 0) {
          const next = intensities[i] - decayStep;
          if (next > 0.004) {
            intensities[i] = next;
            anyCellAlive = true;
          } else {
            intensities[i] = 0;
          }
        }
      }

      if (scrollDirty) {
        scrollProgress = computeScrollProgress();
        scrollDirty = false;
      }

      draw(scrollProgress);

      if (anyCellAlive || scrollDirty) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        stopLoop();
      }
    };

    const scheduleRender = () => {
      if (!isInView || prefersReducedMotion) return;
      if (rafId === null) {
        lastFrameTime = 0;
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const handleScroll = () => {
      if (!isInView || prefersReducedMotion) return;
      scrollDirty = true;
      scheduleRender();
    };

    const handlePointerMove = (event) => {
      if (prefersReducedMotion || isTouchOnly || event.pointerType === "touch") return;
      if (!isInView || cols <= 0 || rows <= 0) return;

      if (event.target instanceof Element && event.target.closest(".landing-grid-cutout")) {
        lastPointerCol = -1;
        lastPointerRow = -1;
        return;
      }

      const rect = canvas.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      if (x < 0 || y < 0 || x > rect.width || y > rect.height) return;

      const col = Math.floor(x / cellSize);
      const row = Math.floor(y / cellSize);

      // Interpolate along fast pointer movements so trails don't skip cells
      if (lastPointerCol >= 0 && lastPointerRow >= 0) {
        const dx = col - lastPointerCol;
        const dy = row - lastPointerRow;
        const steps = Math.max(Math.abs(dx), Math.abs(dy));
        if (steps > 1 && steps <= 20) {
          for (let s = 1; s <= steps; s += 1) {
            const ic = Math.round(lastPointerCol + (dx * s) / steps);
            const ir = Math.round(lastPointerRow + (dy * s) / steps);
            stampHoverAt(ic, ir);
          }
        } else {
          stampHoverAt(col, row);
        }
      } else {
        stampHoverAt(col, row);
      }

      lastPointerCol = col;
      lastPointerRow = row;
      scheduleRender();
    };

    const handlePointerLeave = () => {
      lastPointerCol = -1;
      lastPointerRow = -1;
    };

    const handleMotionChange = (event) => {
      prefersReducedMotion = event.matches;
      if (!isInitialized) return;
      if (prefersReducedMotion) {
        stopLoop();
        unbindScroll();
        intensities.fill(0);
        draw(0.5);
      } else if (isInView) {
        bindScroll();
        scrollDirty = true;
        scheduleRender();
      }
    };

    const handlePointerCapChange = (event) => {
      isTouchOnly = event.matches;
      if (isTouchOnly) {
        lastPointerCol = -1;
        lastPointerRow = -1;
      }
    };

    let isInitialized = false;
    let scrollBound = false;

    const resizeObserver = new ResizeObserver(() => {
      if (!isInitialized) return;
      resizeCanvas();
    });

    const bindScroll = () => {
      if (!scrollBound) {
        window.addEventListener("scroll", handleScroll, { passive: true });
        scrollBound = true;
      }
    };

    const unbindScroll = () => {
      if (scrollBound) {
        window.removeEventListener("scroll", handleScroll);
        scrollBound = false;
      }
    };

    const initCanvas = () => {
      if (isInitialized) return;
      isInitialized = true;
      resizeCanvas();
      resizeObserver.observe(container);
      container.addEventListener("pointermove", handlePointerMove);
      container.addEventListener("pointerleave", handlePointerLeave);
    };

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        isInView = Boolean(entry?.isIntersecting);
        if (isInView) {
          if (!isInitialized) {
            initCanvas();
          }
          if (prefersReducedMotion) {
            draw(0.5);
          } else {
            bindScroll();
            scrollDirty = true;
            scheduleRender();
          }
        } else {
          stopLoop();
          unbindScroll();
        }
      },
      { rootMargin: "220px 0px", threshold: 0 }
    );
    intersectionObserver.observe(container);

    reducedMotionMq.addEventListener("change", handleMotionChange);
    coarsePointerMq.addEventListener("change", handlePointerCapChange);

    return () => {
      stopLoop();
      unbindScroll();
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      container.removeEventListener("pointermove", handlePointerMove);
      container.removeEventListener("pointerleave", handlePointerLeave);
      reducedMotionMq.removeEventListener("change", handleMotionChange);
      coarsePointerMq.removeEventListener("change", handlePointerCapChange);
    };
  }, [cellSize]);

  return (
    <section
      ref={containerRef}
      id={id}
      data-nav={dataNav}
      className={`landing-interactive-grid${className ? ` ${className}` : ""}`}
    >
      <canvas ref={canvasRef} className="landing-interactive-grid__canvas" aria-hidden="true" />
      <div className="landing-interactive-grid__vignette" aria-hidden="true" />
      <div className="landing-interactive-grid__content">{children}</div>
    </section>
  );
}
