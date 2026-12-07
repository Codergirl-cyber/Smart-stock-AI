import { useEffect, useRef } from "react";

const HOVER_IN_MS = 250;
const HOVER_OUT_MS = 700;
const GRID_SEED = 1733;
const DEFAULT_CELL_SIZE = 38;
const EDGE_FADE_ROWS = 3;
const HOVER_OPACITY_BY_ZONE = [0.7, 0.55, 0.85];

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

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function rgbToHsl(rgb) {
  const [red, green, blue] = rgb.map((value) => value / 255);
  const max = Math.max(red, green, blue);
  const min = Math.min(red, green, blue);
  const delta = max - min;
  const lightness = (max + min) / 2;
  let hue = 0;
  let saturation = 0;

  if (delta !== 0) {
    saturation = delta / (1 - Math.abs(2 * lightness - 1));
    if (max === red) {
      hue = ((green - blue) / delta) % 6;
    } else if (max === green) {
      hue = (blue - red) / delta + 2;
    } else {
      hue = (red - green) / delta + 4;
    }
    hue *= 60;
    if (hue < 0) hue += 360;
  }

  return [hue, saturation, lightness];
}

function hslToRgb([hue, saturation, lightness]) {
  const chroma = (1 - Math.abs(2 * lightness - 1)) * saturation;
  const hueSegment = hue / 60;
  const secondary = chroma * (1 - Math.abs((hueSegment % 2) - 1));
  const match = lightness - chroma / 2;
  let channels;

  if (hueSegment < 1) channels = [chroma, secondary, 0];
  else if (hueSegment < 2) channels = [secondary, chroma, 0];
  else if (hueSegment < 3) channels = [0, chroma, secondary];
  else if (hueSegment < 4) channels = [0, secondary, chroma];
  else if (hueSegment < 5) channels = [secondary, 0, chroma];
  else channels = [chroma, 0, secondary];

  return channels.map((value) => Math.round((value + match) * 255));
}

function interpolateHsl(from, to, amount) {
  const [fromHue, fromSaturation, fromLightness] = rgbToHsl(from);
  const [toHue, toSaturation, toLightness] = rgbToHsl(to);
  let hueDistance = toHue - fromHue;

  if (hueDistance > 180) hueDistance -= 360;
  if (hueDistance < -180) hueDistance += 360;

  return hslToRgb([
    (fromHue + hueDistance * amount + 360) % 360,
    fromSaturation + (toSaturation - fromSaturation) * amount,
    fromLightness + (toLightness - fromLightness) * amount,
  ]);
}

function sampleStops(stops, progress, shadeOffset = 0) {
  const position = clamp(progress * (stops.length - 1) + shadeOffset, 0, stops.length - 1);
  const fromIndex = Math.min(Math.floor(position), stops.length - 2);
  return interpolateHsl(stops[fromIndex], stops[fromIndex + 1], position - fromIndex);
}

function zoneForProgress(progress) {
  if (progress < 0.25) return 0;
  if (progress < 0.65) return 1;
  return 2;
}

function colorForProgress(progress, shadeOffset, zones, rowCount) {
  const boundaryBlend = Math.min(0.08, 2.5 / Math.max(1, rowCount - 1));
  const boundaries = [0.25, 0.65];

  for (let index = 0; index < boundaries.length; index += 1) {
    const boundary = boundaries[index];
    if (progress >= boundary - boundaryBlend && progress <= boundary + boundaryBlend) {
      const blendProgress = (progress - (boundary - boundaryBlend)) / (boundaryBlend * 2);
      return interpolateHsl(
        sampleStops(zones[index], 1, shadeOffset),
        sampleStops(zones[index + 1], 0, shadeOffset),
        blendProgress * blendProgress * (3 - 2 * blendProgress),
      );
    }
  }

  const zone = zoneForProgress(progress);
  const zoneStarts = [0, 0.25 + boundaryBlend, 0.65 + boundaryBlend];
  const zoneEnds = [0.25 - boundaryBlend, 0.65 - boundaryBlend, 1];
  const zoneProgress = (progress - zoneStarts[zone]) / (zoneEnds[zone] - zoneStarts[zone]);
  return sampleStops(zones[zone], zoneProgress, shadeOffset);
}

function edgeOpacity(row, totalRows) {
  if (totalRows <= 1) return 0;
  const fadeRows = EDGE_FADE_ROWS - 1;
  return clamp(Math.min(row / fadeRows, (totalRows - 1 - row) / fadeRows), 0, 1);
}

function rgbString(rgb) {
  return `rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})`;
}

/**
 * Deterministic pseudo-random value in [0, 1) for a grid coordinate.
 */
function cellHash(col, row) {
  const n = Math.sin(col * 127.1 + row * 311.7 + GRID_SEED) * 43758.5453123;
  return n - Math.floor(n);
}

/**
 * Full-width interactive <canvas> grid with seeded, row-based color zones.
 * - Hover: highlights cells with zone-matched colors and a soft, decaying trail.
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

    const reducedMotionMq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const coarsePointerMq = window.matchMedia("(hover: none), (pointer: coarse)");

    let prefersReducedMotion = reducedMotionMq.matches;
    let isTouchOnly = coarsePointerMq.matches;

    const readPalette = () => {
      const styles = getComputedStyle(container);
      const readColor = (name, fallback) =>
        parseCssColor(styles.getPropertyValue(name), fallback);

      return {
        zones: [
          [
            readColor("--grid-top-1", [11, 18, 32]),
            readColor("--grid-top-2", [14, 26, 46]),
            readColor("--grid-top-3", [18, 35, 61]),
            readColor("--grid-top-4", [22, 48, 79]),
          ],
          [
            readColor("--grid-mid-1", [10, 10, 12]),
            readColor("--grid-mid-2", [15, 13, 14]),
            readColor("--grid-mid-3", [20, 16, 14]),
            readColor("--grid-mid-4", [26, 19, 16]),
          ],
          [
            readColor("--grid-bottom-1", [31, 22, 11]),
            readColor("--grid-bottom-2", [43, 29, 11]),
            readColor("--grid-bottom-3", [58, 40, 14]),
            readColor("--grid-bottom-4", [74, 52, 18]),
          ],
        ],
        hover: [
          readColor("--grid-hover-top", [91, 168, 255]),
          readColor("--grid-hover-mid", [232, 201, 138]),
          readColor("--grid-hover-bottom", [212, 175, 90]),
        ],
        gridLine: styles.getPropertyValue("--grid-line-color").trim()
          || "rgba(255, 255, 255, 0.04)",
      };
    };

    let palette = readPalette();
    let width = 0;
    let height = 0;
    let dpr = 1;
    let cols = 0;
    let rows = 0;
    let intensities = new Float32Array(0);
    let targets = new Float32Array(0);

    let isInView = false;
    let rafId = null;
    let lastFrameTime = 0;

    let lastPointerCol = -1;
    let lastPointerRow = -1;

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
        targets = new Float32Array(cols * rows);
      }

      palette = readPalette();
      draw();
    };

    const boostCell = (c, r, amount) => {
      if (c < 0 || r < 0 || c >= cols || r >= rows) return;
      const idx = r * cols + c;
      if (amount > targets[idx]) {
        targets[idx] = amount;
      }
    };

    const stampHoverAt = (col, row) => {
      boostCell(col, row, 1);
      for (let rowOffset = -1; rowOffset <= 1; rowOffset += 1) {
        for (let colOffset = -1; colOffset <= 1; colOffset += 1) {
          if (colOffset !== 0 || rowOffset !== 0) {
            boostCell(col + colOffset, row + rowOffset, 0.4);
          }
        }
      }
    };

    const draw = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      for (let r = 0; r < rows; r += 1) {
        const rowProgress = rows > 1 ? r / (rows - 1) : 0;
        const rowOpacity = edgeOpacity(r, rows);
        const zone = zoneForProgress(rowProgress);
        const y = r * cellSize;

        for (let c = 0; c < cols; c += 1) {
          const x = c * cellSize;
          const cellWidth = Math.min(cellSize, width - x);
          const cellHeight = Math.min(cellSize, height - y);
          const seed = cellHash(c, r);
          const shadeOffset = (seed * 2 - 1) * 0.35;
          const baseColor = colorForProgress(rowProgress, shadeOffset, palette.zones, rows);
          const cellIndex = r * cols + c;

          ctx.globalAlpha = rowOpacity;
          ctx.fillStyle = rgbString(baseColor);
          ctx.fillRect(x, y, cellWidth, cellHeight);

          const hoverIntensity = intensities[cellIndex];
          if (hoverIntensity > 0.005) {
            const hoverOpacity = HOVER_OPACITY_BY_ZONE[zone];
            ctx.globalAlpha = rowOpacity * hoverIntensity * hoverOpacity;
            ctx.fillStyle = rgbString(palette.hover[zone]);
            ctx.fillRect(x, y, cellWidth, cellHeight);
          }
        }
      }

      ctx.strokeStyle = palette.gridLine;
      ctx.lineWidth = 1;

      for (let r = 0; r < rows; r += 1) {
        const opacity = edgeOpacity(r, rows);
        if (opacity <= 0) continue;

        const y = r * cellSize;
        const rowHeight = Math.min(cellSize, height - y);
        ctx.globalAlpha = opacity;
        ctx.beginPath();
        for (let c = 0; c <= cols; c += 1) {
          const x = Math.min(c * cellSize, width) + 0.5;
          ctx.moveTo(x, y);
          ctx.lineTo(x, y + rowHeight);
        }
        ctx.stroke();
      }

      for (let r = 1; r < rows; r += 1) {
        const opacity = Math.min(edgeOpacity(r - 1, rows), edgeOpacity(r, rows));
        if (opacity <= 0) continue;

        const y = r * cellSize + 0.5;
        ctx.globalAlpha = opacity;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      ctx.globalAlpha = 1;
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

      let anyCellAnimating = false;

      for (let i = 0; i < intensities.length; i += 1) {
        const current = intensities[i];
        const target = targets[i];

        if (Math.abs(target - current) > 0.004) {
          const duration = target > current ? HOVER_IN_MS / 3 : HOVER_OUT_MS / 3;
          const amount = 1 - Math.exp(-dt / duration);
          const next = current + (target - current) * amount;
          intensities[i] = Math.abs(target - next) <= 0.004 ? target : next;
          anyCellAnimating = true;
        } else {
          intensities[i] = target;
        }
      }

      draw();

      if (anyCellAnimating) {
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

    const handlePointerMove = (event) => {
      if (prefersReducedMotion || isTouchOnly || event.pointerType === "touch") return;
      if (!isInView || cols <= 0 || rows <= 0) return;

      if (event.target instanceof Element && event.target.closest(".landing-grid-cutout")) {
        targets.fill(0);
        lastPointerCol = -1;
        lastPointerRow = -1;
        scheduleRender();
        return;
      }

      const rect = canvas.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      if (x < 0 || y < 0 || x > rect.width || y > rect.height) {
        targets.fill(0);
        lastPointerCol = -1;
        lastPointerRow = -1;
        scheduleRender();
        return;
      }

      const col = Math.floor(x / cellSize);
      const row = Math.floor(y / cellSize);
      targets.fill(0);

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
      targets.fill(0);
      scheduleRender();
    };

    const handleMotionChange = (event) => {
      prefersReducedMotion = event.matches;
      if (!isInitialized) return;
      if (prefersReducedMotion) {
        stopLoop();
        intensities.fill(0);
        targets.fill(0);
        draw();
      } else if (isInView) {
        scheduleRender();
      }
    };

    const handlePointerCapChange = (event) => {
      isTouchOnly = event.matches;
      if (isTouchOnly) {
        lastPointerCol = -1;
        lastPointerRow = -1;
        targets.fill(0);
        scheduleRender();
      }
    };

    let isInitialized = false;

    const resizeObserver = new ResizeObserver(() => {
      if (!isInitialized) return;
      resizeCanvas();
    });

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
            draw();
          } else {
            scheduleRender();
          }
        } else {
          targets.fill(0);
          stopLoop();
        }
      },
      { rootMargin: "220px 0px", threshold: 0 }
    );
    intersectionObserver.observe(container);

    reducedMotionMq.addEventListener("change", handleMotionChange);
    coarsePointerMq.addEventListener("change", handlePointerCapChange);

    return () => {
      stopLoop();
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
      <div className="landing-interactive-grid__content">{children}</div>
    </section>
  );
}
