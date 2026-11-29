import { Check, Code2, Copy, Moon, Sparkles, Sun, X } from "lucide-react";
import React, { useCallback, useEffect, useId, useRef, useState } from "react";

/**
 * ============================================================================
 * 1. SINGLETON GLOBAL POINTER & 60FPS ANIMATION ENGINE
 * ============================================================================
 * Shares ONE window pointer listener and ONE requestAnimationFrame loop across
 * all mounted <BrandAvatar /> instances for buttery 60fps tracking with zero
 * React re-renders per frame.
 */
const engine = {
  x: 0,
  y: 0,
  active: false,
  rafId: null,
  subscribers: new Set(),
  listenersAttached: false,
  reducedMotion: false,
};

function updateReducedMotion() {
  if (typeof window === "undefined" || !window.matchMedia) return;
  engine.reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;
}

function handleGlobalPointerMove(e) {
  const pt = e.touches ? e.touches[0] : e;
  if (!pt) return;
  engine.x = pt.clientX;
  engine.y = pt.clientY;
  engine.active = true;
}

function handleGlobalPointerLeave() {
  engine.active = false;
}

function globalTick(now) {
  engine.subscribers.forEach((fn) => fn(now));
  if (engine.subscribers.size > 0) {
    engine.rafId = requestAnimationFrame(globalTick);
  } else {
    engine.rafId = null;
  }
}

function subscribeEngine(callback) {
  if (typeof window === "undefined") return () => {};
  updateReducedMotion();

  if (!engine.listenersAttached) {
    window.addEventListener("mousemove", handleGlobalPointerMove, {
      passive: true,
    });
    window.addEventListener("touchmove", handleGlobalPointerMove, {
      passive: true,
    });
    document.addEventListener("mouseleave", handleGlobalPointerLeave);
    engine.listenersAttached = true;
  }

  engine.subscribers.add(callback);
  if (engine.rafId === null) {
    engine.rafId = requestAnimationFrame(globalTick);
  }

  return () => {
    engine.subscribers.delete(callback);
    if (engine.subscribers.size === 0) {
      if (engine.rafId !== null) {
        cancelAnimationFrame(engine.rafId);
        engine.rafId = null;
      }
      if (engine.listenersAttached) {
        window.removeEventListener("mousemove", handleGlobalPointerMove);
        window.removeEventListener("touchmove", handleGlobalPointerMove);
        document.removeEventListener("mouseleave", handleGlobalPointerLeave);
        engine.listenersAttached = false;
      }
    }
  };
}

/**
 * ============================================================================
 * 2. SINGLETON KEYFRAMES INJECTOR (Injected once per document, SSR-safe)
 * ============================================================================
 */
const KEYFRAMES_ID = "brand-avatar-keyframes-v2";
const KEYFRAMES_CSS = `
@keyframes baLevitate {
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-5px); }
}
@keyframes baSpeakBounce {
  0%, 100% { transform: translateY(0px) scale(1, 1); }
  25% { transform: translateY(-4px) scale(0.985, 1.025); }
  50% { transform: translateY(0px) scale(1.015, 0.985); }
  75% { transform: translateY(-3px) scale(0.99, 1.015); }
}
@keyframes baSleepBreath {
  0%, 100% { transform: scale(1, 1) translateY(0px); }
  50% { transform: scale(1.03, 0.97) translateY(2px); }
}
@keyframes baListenTilt {
  0%, 100% { transform: rotate(-2.2deg) translateY(0px); }
  50% { transform: rotate(2.6deg) translateY(-4px); }
}
@keyframes baConfusedTilt {
  0%, 100% { transform: rotate(-5.5deg) translateY(0px); }
  50% { transform: rotate(3.5deg) translateY(-3px); }
}
@keyframes baCelebrateBounce {
  0%, 100% { transform: translateY(0px) scale(1, 1); }
  30% { transform: translateY(-8px) scale(0.96, 1.05); }
  60% { transform: translateY(1px) scale(1.04, 0.96); }
}
@keyframes baErrorShake {
  0%, 84%, 100% { transform: translateX(0px); }
  87% { transform: translateX(-4px); }
  90% { transform: translateX(4px); }
  93% { transform: translateX(-3px); }
  96% { transform: translateX(2.5px); }
}
@keyframes baBounce {
  0% { transform: scale(1, 1) translateY(0px); }
  25% { transform: scale(1.07, 0.93) translateY(2px); }
  55% { transform: scale(0.96, 1.05) translateY(-9px); }
  100% { transform: scale(1, 1) translateY(0px); }
}
@keyframes baHappyHop {
  0% { transform: scale(1, 1) translateY(0px); }
  20% { transform: scale(1.09, 0.9) translateY(3px); }
  50% { transform: scale(0.94, 1.08) translateY(-13px); }
  78% { transform: scale(1.03, 0.97) translateY(1px); }
  100% { transform: scale(1, 1) translateY(0px); }
}
@keyframes baWiggle {
  0%, 100% { transform: rotate(0deg); }
  20% { transform: rotate(-8deg); }
  45% { transform: rotate(8deg); }
  70% { transform: rotate(-5deg); }
  88% { transform: rotate(4deg); }
}
@keyframes baWakeNudge {
  0% { transform: scale(1); }
  40% { transform: scale(1.06, 0.95); }
  100% { transform: scale(1); }
}
@keyframes baSonar {
  0% { transform: scale(0.74); opacity: 0.55; }
  100% { transform: scale(1.34); opacity: 0; }
}
@keyframes baEqBar {
  0%, 100% { transform: scaleY(0.32); }
  50% { transform: scaleY(1); }
}
@keyframes baSparkle {
  0%, 100% { transform: scale(0.68) rotate(0deg); opacity: 0.4; }
  50% { transform: scale(1.16) rotate(18deg); opacity: 1; }
}
@keyframes baFloatZ {
  0% { transform: translate(0px, 6px) scale(0.75); opacity: 0; }
  25% { opacity: 0.85; }
  80% { opacity: 0.65; }
  100% { transform: translate(12px, -22px) scale(1.1); opacity: 0; }
}
@keyframes baOrbitDot {
  0%, 100% { transform: translateY(0px); opacity: 0.45; }
  50% { transform: translateY(-6px); opacity: 1; }
}
@keyframes baAlertPing {
  0% { transform: scale(1); opacity: 0.72; }
  100% { transform: scale(2.05); opacity: 0; }
}
@keyframes baSpin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}
@keyframes baSpinReverse {
  0% { transform: rotate(360deg); }
  100% { transform: rotate(0deg); }
}
@keyframes baScanLine {
  0%, 100% { transform: translateY(-14px); opacity: 0.25; }
  50% { transform: translateY(14px); opacity: 0.95; }
}
@keyframes baFloatHeart {
  0% { transform: translateY(8px) scale(0.65); opacity: 0; }
  25% { opacity: 0.95; }
  85% { opacity: 0.7; }
  100% { transform: translateY(-20px) scale(1.1); opacity: 0; }
}
@keyframes baHeartPulse {
  0%, 100% { transform: scale(1); }
  35% { transform: scale(1.14); }
  65% { transform: scale(0.96); }
}
@keyframes baConfettiPop {
  0% { transform: translate(0px, 0px) scale(0.4) rotate(0deg); opacity: 0; }
  20% { opacity: 1; }
  85% { opacity: 0.9; }
  100% { transform: translate(var(--dx, 10px), var(--dy, -18px)) scale(1) rotate(140deg); opacity: 0; }
}
@keyframes baQuestionBob {
  0%, 100% { transform: translateY(0px) rotate(-6deg); }
  50% { transform: translateY(-6px) rotate(8deg); }
}
@keyframes baCodeFloat {
  0%, 100% { transform: translateY(0px); opacity: 0.65; }
  50% { transform: translateY(-5px); opacity: 1; }
}
@keyframes baRadarSweep {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}
@keyframes baSuccessRing {
  0% { transform: scale(0.76); opacity: 0.6; }
  100% { transform: scale(1.28); opacity: 0; }
}
@media (prefers-reduced-motion: reduce) {
  .ba-motion-safe {
    animation: none !important;
    transition: none !important;
  }
}
`;

function injectKeyframesOnce() {
  if (typeof document === "undefined") return;
  if (document.getElementById(KEYFRAMES_ID)) return;
  const style = document.createElement("style");
  style.id = KEYFRAMES_ID;
  style.textContent = KEYFRAMES_CSS;
  document.head.appendChild(style);
}

/**
 * Color utility to create natural highlight/shadow gradient stops from any hex color.
 */
function adjustHex(hex, percent) {
  if (typeof hex !== "string" || !/^#([0-9a-fA-F]{6})$/.test(hex)) return hex;
  const num = parseInt(hex.slice(1), 16);
  const clamp = (v) => Math.max(0, Math.min(255, Math.round(v)));
  const r = clamp(((num >> 16) & 255) + (255 * percent) / 100);
  const g = clamp(((num >> 8) & 255) + (255 * percent) / 100);
  const b = clamp((num & 255) + (255 * percent) / 100);
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}

// Faithful unified geometric brand logo silhouette on 0 0 200 200 viewBox
const LOGO_PATH = `
  M 89 29.5
  L 89 74.5
  C 89 79.2, 92.2 80.2, 95.2 77.2
  L 136.86 29.86
  A 20 20 0 0 1 171 44
  L 171 148
  A 30 30 0 1 1 119.79 126.79
  L 158.5 88.1
  C 161.4 85.2, 160.2 84, 156.5 84
  L 96.5 84
  Q 89 84, 89 91.5
  L 89 148
  A 30 30 0 1 1 37.79 126.79
  L 76.5 88.1
  C 79.4 85.2, 78.2 84, 74.5 84
  L 34.5 84
  C 29.2 84, 27.6 78.4, 31.4 74.6
  L 81.2 25.8
  C 84.5 22.5, 89 24.8, 89 29.5
  Z
`;

const LEFT_EYE = { cx: 59, cy: 148 };
const RIGHT_EYE = { cx: 141, cy: 148 };

/**
 * ============================================================================
 * 3. PRODUCTION-READY <BrandAvatar /> COMPONENT (16 VARIANTS)
 * ============================================================================
 */
export function BrandAvatar({
  variant = "idle",
  size = 96,
  color = "#1476BC",
  trackMouse = true,
  interactive = true,
  className = "",
  onClick,
}) {
  const uid = useId().replace(/:/g, "");
  const svgRef = useRef(null);
  const tiltRef = useRef(null);
  const leftPupilRef = useRef(null);
  const rightPupilRef = useRef(null);

  const smoothRef = useRef({
    leftX: 0,
    leftY: 0,
    rightX: 0,
    rightY: 0,
    shiftX: 0,
    shiftY: 0,
    tiltX: 0,
    tiltY: 0,
  });

  const [isBlinking, setIsBlinking] = useState(false);
  const [clickActive, setClickActive] = useState(false);
  const clickTimerRef = useRef(null);

  useEffect(() => {
    injectKeyframesOnce();
  }, []);

  // Register with the single shared 60fps RAF engine (updates DOM refs directly)
  useEffect(() => {
    const tick = (now) => {
      const s = smoothRef.current;
      let tLX = 0;
      let tLY = 0;
      let tRX = 0;
      let tRY = 0;
      let tSX = 0;
      let tSY = 0;
      let tTX = 0;
      let tTY = 0;

      if (!engine.reducedMotion) {
        // Variant-specific autonomous eye choreography
        if (variant === "thinking") {
          const wave = Math.sin(now / 720);
          const lift = -2.9 - Math.abs(Math.cos(now / 1440)) * 1.4;
          tLX = wave * 3.6;
          tLY = lift;
          tRX = wave * 3.6;
          tRY = lift;
        } else if (variant === "loading") {
          const scan = Math.sin(now / 360) * 4.4;
          tLX = scan;
          tLY = 0;
          tRX = scan;
          tRY = 0;
        } else if (variant === "searching") {
          const scanX = Math.cos(now / 520) * 4.2;
          const scanY = Math.sin(now / 1040) * 2.1;
          tLX = scanX;
          tLY = scanY;
          tRX = scanX;
          tRY = scanY;
        } else if (variant === "coding") {
          const readX = Math.sin(now / 420) * 3.2;
          tLX = readX;
          tLY = 1.4;
          tRX = readX;
          tRY = 1.4;
        }

        // Smooth pointer tracking
        if (trackMouse && svgRef.current && engine.active) {
          const rect = svgRef.current.getBoundingClientRect();
          if (rect.width > 0 && rect.height > 0) {
            const sx = rect.width / 200;
            const sy = rect.height / 200;
            const mx = engine.x;
            const my = engine.y;

            const computeEye = (cx, cy) => {
              const dx = mx - cx;
              const dy = my - cy;
              const dist = Math.hypot(dx, dy);
              const angle = Math.atan2(dy, dx);
              const strength = Math.min(1, dist / 220);
              return {
                ox: Math.cos(angle) * 4.2 * strength,
                oy: Math.sin(angle) * 4.6 * strength,
              };
            };

            const left = computeEye(
              rect.left + LEFT_EYE.cx * sx,
              rect.top + LEFT_EYE.cy * sy,
            );
            const right = computeEye(
              rect.left + RIGHT_EYE.cx * sx,
              rect.top + RIGHT_EYE.cy * sy,
            );

            if (variant === "thinking" || variant === "loading") {
              tLX = tLX * 0.68 + left.ox * 0.32;
              tLY = tLY * 0.68 + left.oy * 0.32;
              tRX = tRX * 0.68 + right.ox * 0.32;
              tRY = tRY * 0.68 + right.oy * 0.32;
            } else {
              tLX = left.ox;
              tLY = left.oy;
              tRX = right.ox;
              tRY = right.oy;
            }

            const normX = Math.max(
              -1,
              Math.min(1, (mx - (rect.left + rect.width / 2)) / 480),
            );
            const normY = Math.max(
              -1,
              Math.min(1, (my - (rect.top + rect.height / 2)) / 480),
            );
            const tiltMult =
              variant === "listening"
                ? 8.5
                : variant === "sleeping"
                  ? 2.2
                  : 5.5;
            tSX = normX * 4.2;
            tSY = normY * 3.5;
            tTY = normX * tiltMult;
            tTX = -normY * tiltMult;
          }
        }
      }

      const eyeLerp = 0.14;
      const bodyLerp = 0.08;

      s.leftX += (tLX - s.leftX) * eyeLerp;
      s.leftY += (tLY - s.leftY) * eyeLerp;
      s.rightX += (tRX - s.rightX) * eyeLerp;
      s.rightY += (tRY - s.rightY) * eyeLerp;
      s.shiftX += (tSX - s.shiftX) * bodyLerp;
      s.shiftY += (tSY - s.shiftY) * bodyLerp;
      s.tiltX += (tTX - s.tiltX) * bodyLerp;
      s.tiltY += (tTY - s.tiltY) * bodyLerp;

      if (tiltRef.current) {
        tiltRef.current.style.transform = `translate3d(${s.shiftX.toFixed(2)}px, ${s.shiftY.toFixed(
          2,
        )}px, 0) rotateX(${s.tiltX.toFixed(2)}deg) rotateY(${s.tiltY.toFixed(2)}deg)`;
      }
      if (leftPupilRef.current) {
        leftPupilRef.current.setAttribute(
          "transform",
          `translate(${s.leftX.toFixed(2)}, ${s.leftY.toFixed(2)})`,
        );
      }
      if (rightPupilRef.current) {
        rightPupilRef.current.setAttribute(
          "transform",
          `translate(${s.rightX.toFixed(2)}, ${s.rightY.toFixed(2)})`,
        );
      }
    };

    return subscribeEngine(tick);
  }, [trackMouse, variant]);

  // Natural blinking with occasional double-blink
  useEffect(() => {
    const noBlinkVariants = ["sleeping", "happy", "success", "error"];
    if (noBlinkVariants.includes(variant)) {
      setIsBlinking(false);
      return undefined;
    }

    let t1;
    let t2;
    let t3;
    let t4;

    const schedule = () => {
      const baseDelay = variant === "speaking" ? 2200 : 3000;
      const delay = baseDelay + Math.random() * 2000;
      t1 = setTimeout(() => {
        setIsBlinking(true);
        t2 = setTimeout(() => {
          setIsBlinking(false);
          if (Math.random() < 0.25) {
            t3 = setTimeout(() => {
              setIsBlinking(true);
              t4 = setTimeout(() => {
                setIsBlinking(false);
                schedule();
              }, 115);
            }, 135);
          } else {
            schedule();
          }
        }, 125);
      }, delay);
    };

    schedule();
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(t4);
    };
  }, [variant]);

  // Variant-specific click spring reaction
  const handleClick = useCallback(
    (e) => {
      if (onClick) onClick(e);
      if (!interactive) return;

      setClickActive(true);
      if (clickTimerRef.current) clearTimeout(clickTimerRef.current);

      if (variant === "sleeping") {
        setTimeout(() => setIsBlinking(true), 240);
        setTimeout(() => setIsBlinking(false), 380);
      }

      clickTimerRef.current = setTimeout(
        () => setClickActive(false),
        variant === "sleeping" ? 1200 : 700,
      );
    },
    [interactive, variant, onClick],
  );

  useEffect(() => {
    return () => {
      if (clickTimerRef.current) clearTimeout(clickTimerRef.current);
    };
  }, []);

  // Eye style resolution
  const isCyber = variant === "cyber";
  const isError = variant === "error";
  const isLove = variant === "love";
  const isCelebrating = variant === "celebrating";
  const isConfused = variant === "confused";
  const isSearching = variant === "searching";
  const isCoding = variant === "coding";
  const isWideEyes = variant === "listening" || variant === "alert";

  const showHappyEyes =
    variant === "happy" ||
    variant === "success" ||
    (clickActive &&
      !["sleeping", "alert", "cyber", "error", "love", "celebrating"].includes(
        variant,
      ));
  const showSleepingEyes = variant === "sleeping" && !clickActive;

  // Ambient body motion
  const bodyAnimStyle = (() => {
    if (variant === "speaking")
      return { animation: "baSpeakBounce 1.15s ease-in-out infinite" };
    if (variant === "sleeping")
      return { animation: "baSleepBreath 4.2s ease-in-out infinite" };
    if (variant === "listening")
      return { animation: "baListenTilt 3.4s ease-in-out infinite" };
    if (variant === "confused")
      return { animation: "baConfusedTilt 3.2s ease-in-out infinite" };
    if (variant === "celebrating")
      return { animation: "baCelebrateBounce 1.2s ease-in-out infinite" };
    if (variant === "error")
      return { animation: "baErrorShake 3.4s ease-in-out infinite" };
    return { animation: "baLevitate 4.4s ease-in-out infinite" };
  })();

  // Click override animation
  const clickAnimStyle = (() => {
    if (!clickActive) return {};
    if (variant === "alert" || variant === "error" || variant === "confused") {
      return { animation: "baWiggle 0.55s ease-in-out" };
    }
    if (
      variant === "happy" ||
      variant === "celebrating" ||
      variant === "success"
    ) {
      return {
        animation: "baHappyHop 0.68s cubic-bezier(0.34, 1.56, 0.64, 1)",
      };
    }
    if (variant === "sleeping")
      return { animation: "baWakeNudge 0.45s ease-out" };
    return { animation: "baBounce 0.65s cubic-bezier(0.34, 1.56, 0.64, 1)" };
  })();

  // Unique SVG definition IDs via React useId()
  const logoFillId = `baFill_${uid}`;
  const shimmerId = `baShimmer_${uid}`;
  const leftClipId = `baLeftClip_${uid}`;
  const rightClipId = `baRightClip_${uid}`;
  const logoClipId = `baLogoClip_${uid}`;
  const glowId = `baGlow_${uid}`;

  // Dynamic eye dimensions per variant
  const leftEyeRx = isWideEyes ? 12.2 : isConfused ? 12.8 : 11.2;
  const leftEyeRy = isWideEyes
    ? 13.8
    : isSearching
      ? 8.8
      : isConfused
        ? 14.0
        : 12.6;
  const rightEyeRx = isWideEyes ? 12.2 : isConfused ? 9.2 : 11.2;
  const rightEyeRy = isWideEyes
    ? 13.8
    : isSearching
      ? 8.8
      : isConfused
        ? 10.0
        : 12.6;
  const pupilR = isWideEyes ? 6.1 : isSearching ? 4.9 : 5.6;

  const lightStop = adjustHex(color, 10);
  const darkStop = adjustHex(color, -10);

  return (
    <div
      className={`relative inline-flex flex-col items-center justify-center select-none ${className}`}
      style={{ perspective: "800px" }}
    >
      {/* Background Aura / Halo Effects for Specific Variants */}
      {variant === "listening" && (
        <div
          className="pointer-events-none absolute inset-0 flex items-center justify-center"
          aria-hidden="true"
        >
          <span
            className="ba-motion-safe absolute rounded-full border-2 border-sky-400/55"
            style={{
              width: size * 0.92,
              height: size * 0.92,
              animation: "baSonar 2.2s cubic-bezier(0.2, 0.6, 0.3, 1) infinite",
            }}
          />
          <span
            className="ba-motion-safe absolute rounded-full border-2 border-sky-400/40"
            style={{
              width: size * 0.92,
              height: size * 0.92,
              animation:
                "baSonar 2.2s cubic-bezier(0.2, 0.6, 0.3, 1) infinite 1.1s",
            }}
          />
        </div>
      )}

      {variant === "alert" && (
        <div
          className="pointer-events-none absolute inset-0 flex items-center justify-center"
          aria-hidden="true"
        >
          <span
            className="ba-motion-safe absolute rounded-full bg-amber-400/20 border border-amber-500/40"
            style={{
              width: size * 0.94,
              height: size * 0.94,
              animation: "baSonar 2s ease-out infinite",
            }}
          />
        </div>
      )}

      {variant === "success" && (
        <div
          className="pointer-events-none absolute inset-0 flex items-center justify-center"
          aria-hidden="true"
        >
          <span
            className="ba-motion-safe absolute rounded-full border-2 border-emerald-400/55"
            style={{
              width: size * 0.9,
              height: size * 0.9,
              animation: "baSuccessRing 2.4s ease-out infinite",
            }}
          />
        </div>
      )}

      {variant === "error" && (
        <div
          className="pointer-events-none absolute inset-0 flex items-center justify-center"
          aria-hidden="true"
        >
          <span
            className="absolute rounded-full bg-rose-500/15 blur-md"
            style={{ width: size * 0.95, height: size * 0.95 }}
          />
        </div>
      )}

      {variant === "love" && (
        <div
          className="pointer-events-none absolute inset-0 flex items-center justify-center"
          aria-hidden="true"
        >
          <span
            className="absolute rounded-full bg-pink-400/20 blur-md"
            style={{ width: size * 0.96, height: size * 0.96 }}
          />
        </div>
      )}

      {isCyber && (
        <div
          className="pointer-events-none absolute inset-0 flex items-center justify-center"
          aria-hidden="true"
        >
          <span
            className="absolute rounded-full bg-cyan-400/15 blur-md"
            style={{ width: size * 0.96, height: size * 0.96 }}
          />
        </div>
      )}

      {/* Interactive Levitating + Magnetic 3D Wrapper */}
      <div
        onClick={handleClick}
        role={interactive ? "button" : undefined}
        tabIndex={interactive ? 0 : undefined}
        aria-label={`Brand AI Avatar in ${variant} state`}
        onKeyDown={(e) => {
          if (interactive && (e.key === "Enter" || e.key === " ")) {
            e.preventDefault();
            handleClick(e);
          }
        }}
        className={`ba-motion-safe ${interactive ? "cursor-pointer outline-none rounded-2xl" : ""}`}
        style={bodyAnimStyle}
      >
        <div
          ref={tiltRef}
          style={{
            transformStyle: "preserve-3d",
            willChange: "transform",
          }}
        >
          <div
            className="ba-motion-safe"
            style={{ ...clickAnimStyle, transformOrigin: "center bottom" }}
          >
            <svg
              ref={svgRef}
              width={size}
              height={size}
              viewBox="0 0 200 200"
              fill="none"
              role="img"
              aria-label={`Brand AI Avatar (${variant})`}
              xmlns="http://www.w3.org/2000/svg"
              className="block overflow-visible"
            >
              <defs>
                {/* Logo Base Fill */}
                {isCyber ? (
                  <linearGradient
                    id={logoFillId}
                    x1="28"
                    y1="22"
                    x2="174"
                    y2="180"
                    gradientUnits="userSpaceOnUse"
                  >
                    <stop offset="0%" stopColor="#06B6D4" />
                    <stop offset="48%" stopColor="#2563EB" />
                    <stop offset="100%" stopColor="#1E3A8A" />
                  </linearGradient>
                ) : (
                  <linearGradient
                    id={logoFillId}
                    x1="34"
                    y1="24"
                    x2="170"
                    y2="178"
                    gradientUnits="userSpaceOnUse"
                  >
                    <stop offset="0%" stopColor={lightStop} />
                    <stop offset="52%" stopColor={color} />
                    <stop offset="100%" stopColor={darkStop} />
                  </linearGradient>
                )}

                {/* Shimmer / Holographic Sweep Gradient */}
                <linearGradient
                  id={shimmerId}
                  x1="0%"
                  y1="0%"
                  x2="100%"
                  y2="100%"
                >
                  <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
                  <stop
                    offset="45%"
                    stopColor={isCyber ? "#67E8F9" : "#FFFFFF"}
                    stopOpacity="0"
                  />
                  <stop
                    offset="50%"
                    stopColor={isCyber ? "#A5F3FC" : "#FFFFFF"}
                    stopOpacity={isCyber ? "0.52" : "0.4"}
                  />
                  <stop
                    offset="55%"
                    stopColor={isCyber ? "#67E8F9" : "#FFFFFF"}
                    stopOpacity="0"
                  />
                  <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
                  <animateTransform
                    attributeName="gradientTransform"
                    type="translate"
                    from="-1.2 -0.4"
                    to="1.2 0.4"
                    dur={isCyber ? "3s" : "2.1s"}
                    repeatCount="indefinite"
                  />
                </linearGradient>

                {/* Glow Filter for Cyber & Coding */}
                {(isCyber || isCoding) && (
                  <filter
                    id={glowId}
                    x="-40%"
                    y="-40%"
                    width="180%"
                    height="180%"
                  >
                    <feGaussianBlur stdDeviation="2.8" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                )}

                <clipPath id={logoClipId}>
                  <path d={LOGO_PATH} />
                </clipPath>
                <clipPath id={leftClipId}>
                  <ellipse
                    cx={LEFT_EYE.cx}
                    cy={LEFT_EYE.cy}
                    rx={leftEyeRx}
                    ry={leftEyeRy}
                  />
                </clipPath>
                <clipPath id={rightClipId}>
                  <ellipse
                    cx={RIGHT_EYE.cx}
                    cy={RIGHT_EYE.cy}
                    rx={rightEyeRx}
                    ry={rightEyeRy}
                  />
                </clipPath>
              </defs>

              {/* LOADING: Dual-Arc Orbital Progress Ring */}
              {variant === "loading" && (
                <g aria-hidden="true">
                  <circle
                    cx="100"
                    cy="104"
                    r="94"
                    stroke={color}
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    strokeDasharray="115 475"
                    opacity="0.85"
                    className="ba-motion-safe"
                    style={{
                      transformOrigin: "100px 104px",
                      animation: "baSpin 1.35s linear infinite",
                    }}
                  />
                  <circle
                    cx="100"
                    cy="104"
                    r="86"
                    stroke="#38BDF8"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeDasharray="75 465"
                    opacity="0.65"
                    className="ba-motion-safe"
                    style={{
                      transformOrigin: "100px 104px",
                      animation: "baSpinReverse 1.9s linear infinite",
                    }}
                  />
                </g>
              )}

              {/* SEARCHING: Radar Sweep Arc & Orbiting Magnifying Accent */}
              {isSearching && (
                <g aria-hidden="true">
                  <g
                    className="ba-motion-safe"
                    style={{
                      transformOrigin: "100px 102px",
                      animation: "baRadarSweep 3.2s linear infinite",
                    }}
                  >
                    <path
                      d="M 100 10 A 92 92 0 0 1 174 47"
                      stroke="#38BDF8"
                      strokeWidth="3"
                      strokeLinecap="round"
                      opacity="0.7"
                    />
                    <circle cx="174" cy="47" r="4" fill="#0EA5E9" />
                  </g>
                  {/* Floating Magnifier Glyph */}
                  <g
                    className="ba-motion-safe"
                    style={{
                      transformOrigin: "24px 36px",
                      animation: "baCodeFloat 2.4s ease-in-out infinite",
                    }}
                  >
                    <circle
                      cx="24"
                      cy="34"
                      r="9"
                      stroke="#0EA5E9"
                      strokeWidth="3.2"
                      fill="#E0F2FE"
                      fillOpacity="0.65"
                    />
                    <line
                      x1="31"
                      y1="41"
                      x2="38"
                      y2="48"
                      stroke="#0EA5E9"
                      strokeWidth="3.5"
                      strokeLinecap="round"
                    />
                  </g>
                </g>
              )}

              {/* THINKING: 3 Orbiting Neural Spark Dots */}
              {variant === "thinking" && (
                <g aria-hidden="true">
                  <circle
                    cx="82"
                    cy="8"
                    r="4.2"
                    fill="#38BDF8"
                    className="ba-motion-safe"
                    style={{
                      animation: "baOrbitDot 1.2s ease-in-out infinite 0s",
                    }}
                  />
                  <circle
                    cx="100"
                    cy="5"
                    r="4.8"
                    fill={color}
                    className="ba-motion-safe"
                    style={{
                      animation: "baOrbitDot 1.2s ease-in-out infinite 0.2s",
                    }}
                  />
                  <circle
                    cx="118"
                    cy="8"
                    r="4.2"
                    fill="#38BDF8"
                    className="ba-motion-safe"
                    style={{
                      animation: "baOrbitDot 1.2s ease-in-out infinite 0.4s",
                    }}
                  />
                </g>
              )}

              {/* HAPPY: Floating Sparkle Stars */}
              {variant === "happy" && (
                <g aria-hidden="true">
                  <path
                    d="M 24 38 L 27 45 L 34 48 L 27 51 L 24 58 L 21 51 L 14 48 L 21 45 Z"
                    fill="#F59E0B"
                    className="ba-motion-safe"
                    style={{
                      transformOrigin: "24px 48px",
                      animation: "baSparkle 2.2s ease-in-out infinite",
                    }}
                  />
                  <path
                    d="M 182 22 L 184.5 27.5 L 190 30 L 184.5 32.5 L 182 38 L 179.5 32.5 L 174 30 L 179.5 27.5 Z"
                    fill="#38BDF8"
                    className="ba-motion-safe"
                    style={{
                      transformOrigin: "182px 30px",
                      animation: "baSparkle 2.2s ease-in-out infinite 0.8s",
                    }}
                  />
                  <circle
                    cx="184"
                    cy="108"
                    r="3.2"
                    fill="#FBBF24"
                    className="ba-motion-safe"
                    style={{
                      transformOrigin: "184px 108px",
                      animation: "baSparkle 2.4s ease-in-out infinite 0.4s",
                    }}
                  />
                </g>
              )}

              {/* SLEEPING: Drifting Z z Bubbles */}
              {variant === "sleeping" && !clickActive && (
                <g
                  aria-hidden="true"
                  fill="#64748B"
                  fontFamily="system-ui, sans-serif"
                  fontWeight="700"
                >
                  <text
                    x="156"
                    y="32"
                    fontSize="14"
                    className="ba-motion-safe"
                    style={{
                      animation: "baFloatZ 3.2s ease-in-out infinite 0s",
                    }}
                  >
                    z
                  </text>
                  <text
                    x="170"
                    y="20"
                    fontSize="19"
                    className="ba-motion-safe"
                    style={{
                      animation: "baFloatZ 3.2s ease-in-out infinite 1.4s",
                    }}
                  >
                    Z
                  </text>
                </g>
              )}

              {/* CODING: Floating </> Code Accents */}
              {isCoding && (
                <g
                  aria-hidden="true"
                  filter={`url(#${glowId})`}
                  fontFamily="ui-monospace, SFMono-Regular, monospace"
                  fontWeight="700"
                  fill="#06B6D4"
                >
                  <text
                    x="12"
                    y="44"
                    fontSize="17"
                    className="ba-motion-safe"
                    style={{
                      animation: "baCodeFloat 2.4s ease-in-out infinite 0s",
                    }}
                  >
                    &lt;/&gt;
                  </text>
                  <text
                    x="176"
                    y="32"
                    fontSize="14"
                    fill="#38BDF8"
                    className="ba-motion-safe"
                    style={{
                      animation: "baCodeFloat 2.4s ease-in-out infinite 0.9s",
                    }}
                  >
                    {`{}`}
                  </text>
                </g>
              )}

              {/* CELEBRATING: Multi-Color Festive Confetti / Starburst */}
              {isCelebrating && (
                <g aria-hidden="true">
                  <rect
                    x="32"
                    y="36"
                    width="7"
                    height="7"
                    rx="1.5"
                    fill="#F59E0B"
                    className="ba-motion-safe"
                    style={{
                      "--dx": "-18px",
                      "--dy": "-22px",
                      animation: "baConfettiPop 1.8s ease-out infinite 0s",
                    }}
                  />
                  <circle
                    cx="168"
                    cy="34"
                    r="4"
                    fill="#EC4899"
                    className="ba-motion-safe"
                    style={{
                      "--dx": "18px",
                      "--dy": "-20px",
                      animation: "baConfettiPop 1.8s ease-out infinite 0.3s",
                    }}
                  />
                  <rect
                    x="174"
                    y="92"
                    width="8"
                    height="4.5"
                    rx="1.5"
                    fill="#10B981"
                    className="ba-motion-safe"
                    style={{
                      "--dx": "18px",
                      "--dy": "-8px",
                      animation: "baConfettiPop 1.8s ease-out infinite 0.6s",
                    }}
                  />
                  <circle
                    cx="24"
                    cy="94"
                    r="3.8"
                    fill="#8B5CF6"
                    className="ba-motion-safe"
                    style={{
                      "--dx": "-16px",
                      "--dy": "-10px",
                      animation: "baConfettiPop 1.8s ease-out infinite 0.9s",
                    }}
                  />
                  <path
                    d="M 100 12 L 102.5 17.5 L 108 20 L 102.5 22.5 L 100 28 L 97.5 22.5 L 92 20 L 97.5 17.5 Z"
                    fill="#FBBF24"
                    className="ba-motion-safe"
                    style={{
                      "--dx": "0px",
                      "--dy": "-16px",
                      animation: "baConfettiPop 1.8s ease-out infinite 0.45s",
                    }}
                  />
                </g>
              )}

              {/* LOVE: Floating Coral/Pink Heart Particles */}
              {isLove && (
                <g aria-hidden="true">
                  <path
                    d="M 28 46 C 28 42, 22 40, 22 45 C 22 49, 28 53, 28 53 C 28 53, 34 49, 34 45 C 34 40, 28 42, 28 46 Z"
                    fill="#FB7185"
                    className="ba-motion-safe"
                    style={{
                      animation: "baFloatHeart 2.4s ease-in-out infinite 0s",
                    }}
                  />
                  <path
                    d="M 176 34 C 176 31, 171 29.5, 171 33.5 C 171 36.5, 176 40, 176 40 C 176 40, 181 36.5, 181 33.5 C 181 29.5, 176 31, 176 34 Z"
                    fill="#F43F5E"
                    className="ba-motion-safe"
                    style={{
                      animation: "baFloatHeart 2.4s ease-in-out infinite 1.1s",
                    }}
                  />
                </g>
              )}

              {/* CONFUSED: Floating Animated "?" Glyph */}
              {isConfused && (
                <g aria-hidden="true">
                  <text
                    x="166"
                    y="32"
                    fontSize="28"
                    fontWeight="800"
                    fontFamily="system-ui, sans-serif"
                    fill="#F59E0B"
                    className="ba-motion-safe"
                    style={{
                      transformOrigin: "174px 22px",
                      animation: "baQuestionBob 2s ease-in-out infinite",
                    }}
                  >
                    ?
                  </text>
                </g>
              )}

              {/* ============================================================
                  UNIFIED FAITHFUL BRAND LOGO SILHOUETTE
                 ============================================================ */}
              <path d={LOGO_PATH} fill={`url(#${logoFillId})`} />

              {/* Shimmer Sweep & Cyber Rim Highlight Clipped Inside Logo */}
              {(variant === "thinking" || isCyber) && (
                <g clipPath={`url(#${logoClipId})`} pointerEvents="none">
                  <rect
                    x="0"
                    y="0"
                    width="200"
                    height="200"
                    fill={`url(#${shimmerId})`}
                  />
                  {isCyber && (
                    <path
                      d={LOGO_PATH}
                      fill="none"
                      stroke="#67E8F9"
                      strokeWidth="2.4"
                      opacity="0.55"
                    />
                  )}
                </g>
              )}

              {/* ALERT: Pulsing "!" Indicator Badge on Top-Right Shoulder */}
              {variant === "alert" && (
                <g aria-hidden="true">
                  <circle
                    cx="166"
                    cy="34"
                    r="13"
                    fill="#EF4444"
                    className="ba-motion-safe"
                    style={{
                      transformOrigin: "166px 34px",
                      animation:
                        "baAlertPing 1.6s cubic-bezier(0, 0, 0.2, 1) infinite",
                    }}
                  />
                  <circle
                    cx="166"
                    cy="34"
                    r="13"
                    fill="#EF4444"
                    stroke="#FFFFFF"
                    strokeWidth="3.2"
                  />
                  <rect
                    x="164.2"
                    y="26.5"
                    width="3.6"
                    height="9.2"
                    rx="1.8"
                    fill="#FFFFFF"
                  />
                  <circle cx="166" cy="39.5" r="2" fill="#FFFFFF" />
                </g>
              )}

              {/* SUCCESS: Emerald Checkmark Badge Pop */}
              {variant === "success" && (
                <g aria-hidden="true">
                  <circle
                    cx="166"
                    cy="34"
                    r="14"
                    fill="#10B981"
                    stroke="#FFFFFF"
                    strokeWidth="3.2"
                  />
                  <path
                    d="M 159.5 34.2 L 164 38.7 L 172.8 29.8"
                    stroke="#FFFFFF"
                    strokeWidth="3.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    fill="none"
                  />
                </g>
              )}

              {/* ============================================================
                  EXPRESSIVE EYES LAYER
                 ============================================================ */}
              {isCyber ? (
                /* CYBER: Glowing Digital Visor Eyes + Sweeping Cyan HUD Scanline */
                <g filter={`url(#${glowId})`}>
                  {[
                    { eye: LEFT_EYE, ref: leftPupilRef },
                    { eye: RIGHT_EYE, ref: rightPupilRef },
                  ].map(({ eye, ref }, idx) => (
                    <g
                      key={idx}
                      style={{
                        transformOrigin: `${eye.cx}px ${eye.cy}px`,
                        transform: isBlinking ? "scaleY(0.1)" : "scaleY(1)",
                        transition: "transform 0.08s ease",
                      }}
                    >
                      <rect
                        x={eye.cx - 13.5}
                        y={eye.cy - 10.5}
                        width="27"
                        height="21"
                        rx="10.5"
                        fill="#082F49"
                        stroke="#22D3EE"
                        strokeWidth="1.8"
                      />
                      <g ref={ref}>
                        <rect
                          x={eye.cx - 5.2}
                          y={eye.cy - 5.2}
                          width="10.4"
                          height="10.4"
                          rx="3.8"
                          fill="#67E8F9"
                        />
                        <circle
                          cx={eye.cx + 1.8}
                          cy={eye.cy - 1.8}
                          r="1.7"
                          fill="#FFFFFF"
                        />
                      </g>
                    </g>
                  ))}
                  {/* Sweeping Cyan HUD Laser Scanline */}
                  <line
                    x1="36"
                    y1="148"
                    x2="164"
                    y2="148"
                    stroke="#67E8F9"
                    strokeWidth="2"
                    strokeLinecap="round"
                    className="ba-motion-safe"
                    style={{
                      animation: "baScanLine 2.1s ease-in-out infinite",
                    }}
                  />
                </g>
              ) : isError ? (
                /* ERROR: Crisp White "X" Eyes */
                <g stroke="#FFFFFF" strokeWidth="4.6" strokeLinecap="round">
                  <line
                    x1={LEFT_EYE.cx - 8}
                    y1={LEFT_EYE.cy - 8}
                    x2={LEFT_EYE.cx + 8}
                    y2={LEFT_EYE.cy + 8}
                  />
                  <line
                    x1={LEFT_EYE.cx + 8}
                    y1={LEFT_EYE.cy - 8}
                    x2={LEFT_EYE.cx - 8}
                    y2={LEFT_EYE.cy + 8}
                  />
                  <line
                    x1={RIGHT_EYE.cx - 8}
                    y1={RIGHT_EYE.cy - 8}
                    x2={RIGHT_EYE.cx + 8}
                    y2={RIGHT_EYE.cy + 8}
                  />
                  <line
                    x1={RIGHT_EYE.cx + 8}
                    y1={RIGHT_EYE.cy - 8}
                    x2={RIGHT_EYE.cx - 8}
                    y2={RIGHT_EYE.cy + 8}
                  />
                </g>
              ) : showHappyEyes ? (
                /* HAPPY / SUCCESS: Curved Crescent Smile Eyes (^ ^) */
                <g
                  stroke="#FFFFFF"
                  strokeWidth="4.8"
                  strokeLinecap="round"
                  fill="none"
                >
                  <path
                    d={`M ${LEFT_EYE.cx - 10.5} ${LEFT_EYE.cy + 2} Q ${LEFT_EYE.cx} ${LEFT_EYE.cy - 10} ${
                      LEFT_EYE.cx + 10.5
                    } ${LEFT_EYE.cy + 2}`}
                  />
                  <path
                    d={`M ${RIGHT_EYE.cx - 10.5} ${RIGHT_EYE.cy + 2} Q ${RIGHT_EYE.cx} ${RIGHT_EYE.cy - 10} ${
                      RIGHT_EYE.cx + 10.5
                    } ${RIGHT_EYE.cy + 2}`}
                  />
                </g>
              ) : showSleepingEyes ? (
                /* SLEEPING: Peaceful Closed Curved Eyelids (u u) */
                <g
                  stroke="#FFFFFF"
                  strokeWidth="4.2"
                  strokeLinecap="round"
                  fill="none"
                  opacity="0.92"
                >
                  <path
                    d={`M ${LEFT_EYE.cx - 10} ${LEFT_EYE.cy - 1} Q ${LEFT_EYE.cx} ${LEFT_EYE.cy + 8.5} ${
                      LEFT_EYE.cx + 10
                    } ${LEFT_EYE.cy - 1}`}
                  />
                  <path
                    d={`M ${RIGHT_EYE.cx - 10} ${RIGHT_EYE.cy - 1} Q ${RIGHT_EYE.cx} ${RIGHT_EYE.cy + 8.5} ${
                      RIGHT_EYE.cx + 10
                    } ${RIGHT_EYE.cy - 1}`}
                  />
                </g>
              ) : (
                /* TRACKING EYES (Standard, Listening, Thinking, Speaking, Alert, Loading, Searching, Coding, Love, Celebrating, Confused) */
                <>
                  {/* Left Eye */}
                  <g
                    style={{
                      transformOrigin: `${LEFT_EYE.cx}px ${LEFT_EYE.cy}px`,
                      transform: isBlinking ? "scaleY(0.08)" : "scaleY(1)",
                      transition:
                        "transform 0.095s cubic-bezier(0.4, 0, 0.2, 1)",
                    }}
                  >
                    <ellipse
                      cx={LEFT_EYE.cx}
                      cy={LEFT_EYE.cy}
                      rx={leftEyeRx}
                      ry={leftEyeRy}
                      fill="#FFFFFF"
                    />
                    <g clipPath={`url(#${leftClipId})`}>
                      <g ref={leftPupilRef}>
                        {isLove ? (
                          <path
                            d={`M ${LEFT_EYE.cx} ${LEFT_EYE.cy - 2.5} C ${LEFT_EYE.cx} ${LEFT_EYE.cy - 7.5}, ${
                              LEFT_EYE.cx - 7.5
                            } ${LEFT_EYE.cy - 7.5}, ${LEFT_EYE.cx - 7.5} ${LEFT_EYE.cy - 1.5} C ${LEFT_EYE.cx - 7.5} ${
                              LEFT_EYE.cy + 3.5
                            }, ${LEFT_EYE.cx} ${LEFT_EYE.cy + 7.5}, ${LEFT_EYE.cx} ${LEFT_EYE.cy + 7.5} C ${
                              LEFT_EYE.cx
                            } ${LEFT_EYE.cy + 7.5}, ${LEFT_EYE.cx + 7.5} ${LEFT_EYE.cy + 3.5}, ${LEFT_EYE.cx + 7.5} ${
                              LEFT_EYE.cy - 1.5
                            } C ${LEFT_EYE.cx + 7.5} ${LEFT_EYE.cy - 7.5}, ${LEFT_EYE.cx} ${LEFT_EYE.cy - 7.5}, ${
                              LEFT_EYE.cx
                            } ${LEFT_EYE.cy - 2.5} Z`}
                            fill="#F43F5E"
                            className="ba-motion-safe"
                            style={{
                              transformOrigin: `${LEFT_EYE.cx}px ${LEFT_EYE.cy}px`,
                              animation:
                                "baHeartPulse 1.3s ease-in-out infinite",
                            }}
                          />
                        ) : isCelebrating ? (
                          <path
                            d={`M ${LEFT_EYE.cx} ${LEFT_EYE.cy - 7.5} L ${LEFT_EYE.cx + 2.2} ${LEFT_EYE.cy - 2.2} L ${
                              LEFT_EYE.cx + 7.5
                            } ${LEFT_EYE.cy} L ${LEFT_EYE.cx + 2.2} ${LEFT_EYE.cy + 2.2} L ${LEFT_EYE.cx} ${
                              LEFT_EYE.cy + 7.5
                            } L ${LEFT_EYE.cx - 2.2} ${LEFT_EYE.cy + 2.2} L ${LEFT_EYE.cx - 7.5} ${LEFT_EYE.cy} L ${
                              LEFT_EYE.cx - 2.2
                            } ${LEFT_EYE.cy - 2.2} Z`}
                            fill="#F59E0B"
                          />
                        ) : (
                          <>
                            <circle
                              cx={LEFT_EYE.cx}
                              cy={LEFT_EYE.cy}
                              r={pupilR}
                              fill="#0B2239"
                            />
                            <circle
                              cx={LEFT_EYE.cx + 2}
                              cy={LEFT_EYE.cy - 2.2}
                              r="2.1"
                              fill={isCoding ? "#67E8F9" : "#FFFFFF"}
                            />
                            <circle
                              cx={LEFT_EYE.cx - 1.8}
                              cy={LEFT_EYE.cy + 2.3}
                              r="0.95"
                              fill="#FFFFFF"
                              opacity="0.72"
                            />
                          </>
                        )}
                      </g>
                    </g>
                  </g>

                  {/* Right Eye */}
                  <g
                    style={{
                      transformOrigin: `${RIGHT_EYE.cx}px ${RIGHT_EYE.cy}px`,
                      transform: isBlinking ? "scaleY(0.08)" : "scaleY(1)",
                      transition:
                        "transform 0.095s cubic-bezier(0.4, 0, 0.2, 1)",
                    }}
                  >
                    <ellipse
                      cx={RIGHT_EYE.cx}
                      cy={RIGHT_EYE.cy}
                      rx={rightEyeRx}
                      ry={rightEyeRy}
                      fill="#FFFFFF"
                    />
                    <g clipPath={`url(#${rightClipId})`}>
                      <g ref={rightPupilRef}>
                        {isLove ? (
                          <path
                            d={`M ${RIGHT_EYE.cx} ${RIGHT_EYE.cy - 2.5} C ${RIGHT_EYE.cx} ${RIGHT_EYE.cy - 7.5}, ${
                              RIGHT_EYE.cx - 7.5
                            } ${RIGHT_EYE.cy - 7.5}, ${RIGHT_EYE.cx - 7.5} ${RIGHT_EYE.cy - 1.5} C ${
                              RIGHT_EYE.cx - 7.5
                            } ${RIGHT_EYE.cy + 3.5}, ${RIGHT_EYE.cx} ${RIGHT_EYE.cy + 7.5}, ${RIGHT_EYE.cx} ${
                              RIGHT_EYE.cy + 7.5
                            } C ${RIGHT_EYE.cx} ${RIGHT_EYE.cy + 7.5}, ${RIGHT_EYE.cx + 7.5} ${RIGHT_EYE.cy + 3.5}, ${
                              RIGHT_EYE.cx + 7.5
                            } ${RIGHT_EYE.cy - 1.5} C ${RIGHT_EYE.cx + 7.5} ${RIGHT_EYE.cy - 7.5}, ${RIGHT_EYE.cx} ${
                              RIGHT_EYE.cy - 7.5
                            }, ${RIGHT_EYE.cx} ${RIGHT_EYE.cy - 2.5} Z`}
                            fill="#F43F5E"
                            className="ba-motion-safe"
                            style={{
                              transformOrigin: `${RIGHT_EYE.cx}px ${RIGHT_EYE.cy}px`,
                              animation:
                                "baHeartPulse 1.3s ease-in-out infinite",
                            }}
                          />
                        ) : isCelebrating ? (
                          <path
                            d={`M ${RIGHT_EYE.cx} ${RIGHT_EYE.cy - 7.5} L ${RIGHT_EYE.cx + 2.2} ${RIGHT_EYE.cy - 2.2} L ${
                              RIGHT_EYE.cx + 7.5
                            } ${RIGHT_EYE.cy} L ${RIGHT_EYE.cx + 2.2} ${RIGHT_EYE.cy + 2.2} L ${RIGHT_EYE.cx} ${
                              RIGHT_EYE.cy + 7.5
                            } L ${RIGHT_EYE.cx - 2.2} ${RIGHT_EYE.cy + 2.2} L ${RIGHT_EYE.cx - 7.5} ${RIGHT_EYE.cy} L ${
                              RIGHT_EYE.cx - 2.2
                            } ${RIGHT_EYE.cy - 2.2} Z`}
                            fill="#F59E0B"
                          />
                        ) : (
                          <>
                            <circle
                              cx={RIGHT_EYE.cx}
                              cy={RIGHT_EYE.cy}
                              r={isConfused ? 4.4 : pupilR}
                              fill="#0B2239"
                            />
                            <circle
                              cx={RIGHT_EYE.cx + 1.8}
                              cy={RIGHT_EYE.cy - 2}
                              r={isConfused ? 1.6 : 2.1}
                              fill={isCoding ? "#67E8F9" : "#FFFFFF"}
                            />
                            <circle
                              cx={RIGHT_EYE.cx - 1.6}
                              cy={RIGHT_EYE.cy + 2.1}
                              r="0.9"
                              fill="#FFFFFF"
                              opacity="0.72"
                            />
                          </>
                        )}
                      </g>
                    </g>
                  </g>
                </>
              )}
            </svg>
          </div>
        </div>
      </div>

      {/* SPEAKING: Minimal Pulsing Soundwave Equalizer Bars */}
      {variant === "speaking" && (
        <div
          className="flex items-center justify-center gap-1 mt-1.5"
          style={{ height: Math.max(10, size * 0.14) }}
          aria-hidden="true"
        >
          {[0, 0.16, 0.32, 0.12, 0.28].map((delay, i) => (
            <span
              key={i}
              className="ba-motion-safe rounded-full"
              style={{
                backgroundColor: color,
                width: Math.max(2.5, size * 0.032),
                height: "100%",
                transformOrigin: "center",
                animation: `baEqBar 0.68s ease-in-out infinite ${delay}s`,
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}

/**
 * ============================================================================
 * 4. 16-VARIANT CATALOG METADATA & CONTROLS CONFIG
 * ============================================================================
 */
const VARIANTS = [
  // Core AI
  { id: "idle", category: "Core AI", label: "Default chat" },
  { id: "listening", category: "Core AI", label: "Voice input" },
  { id: "thinking", category: "Core AI", label: "AI reasoning" },
  { id: "speaking", category: "Core AI", label: "Streaming reply" },
  // Status
  { id: "loading", category: "Status", label: "Async fetch" },
  { id: "success", category: "Status", label: "Task verified" },
  { id: "error", category: "Status", label: "Failed state" },
  { id: "alert", category: "Status", label: "Needs attention" },
  { id: "searching", category: "Status", label: "Web lookup" },
  // Expressive
  { id: "happy", category: "Expressive", label: "Warm welcome" },
  { id: "sleeping", category: "Expressive", label: "Idle / away" },
  { id: "cyber", category: "Expressive", label: "Pro AI mode" },
  { id: "coding", category: "Expressive", label: "Dev assistant" },
  { id: "celebrating", category: "Expressive", label: "Milestone hit" },
  { id: "love", category: "Expressive", label: "User feedback" },
  { id: "confused", category: "Expressive", label: "Needs clarity" },
];

const CATEGORIES = ["All", "Core AI", "Status", "Expressive"];
const SIZES = [48, 72, 96, 120];
const COLOR_PRESETS = [
  { name: "Brand Blue", hex: "#1476BC" },
  { name: "Indigo", hex: "#4F46E5" },
  { name: "Emerald", hex: "#059669" },
  { name: "Rose", hex: "#E11D48" },
  { name: "Slate", hex: "#1E293B" },
];

/**
 * ============================================================================
 * 5. ZERO-DEPENDENCY EXPORTABLE BrandAvatar.jsx SOURCE CODE
 * ============================================================================
 */
const STANDALONE_COMPONENT_CODE = `import React, { useState, useEffect, useRef, useCallback, useId } from 'react';

/**
 * Shared 60fps Pointer & RAF Engine (Zero React re-renders per frame)
 */
const engine = { x: 0, y: 0, active: false, rafId: null, subscribers: new Set(), attached: false, reducedMotion: false };

function onPointerMove(e) {
  const pt = e.touches ? e.touches[0] : e;
  if (!pt) return;
  engine.x = pt.clientX;
  engine.y = pt.clientY;
  engine.active = true;
}
function onPointerLeave() { engine.active = false; }
function tickAll(now) {
  engine.subscribers.forEach((fn) => fn(now));
  engine.rafId = engine.subscribers.size > 0 ? requestAnimationFrame(tickAll) : null;
}
function subscribeEngine(cb) {
  if (typeof window === 'undefined') return () => {};
  engine.reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  if (!engine.attached) {
    window.addEventListener('mousemove', onPointerMove, { passive: true });
    window.addEventListener('touchmove', onPointerMove, { passive: true });
    document.addEventListener('mouseleave', onPointerLeave);
    engine.attached = true;
  }
  engine.subscribers.add(cb);
  if (engine.rafId === null) engine.rafId = requestAnimationFrame(tickAll);
  return () => {
    engine.subscribers.delete(cb);
    if (engine.subscribers.size === 0) {
      if (engine.rafId !== null) { cancelAnimationFrame(engine.rafId); engine.rafId = null; }
      if (engine.attached) {
        window.removeEventListener('mousemove', onPointerMove);
        window.removeEventListener('touchmove', onPointerMove);
        document.removeEventListener('mouseleave', onPointerLeave);
        engine.attached = false;
      }
    }
  };
}

const KEYFRAMES_ID = 'brand-avatar-keyframes-v2';
const KEYFRAMES_CSS = \`
@keyframes baLevitate{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}
@keyframes baSpeakBounce{0%,100%{transform:translateY(0) scale(1)}25%{transform:translateY(-4px) scale(.985,1.025)}50%{transform:translateY(0) scale(1.015,.985)}75%{transform:translateY(-3px) scale(.99,1.015)}}
@keyframes baSleepBreath{0%,100%{transform:scale(1) translateY(0)}50%{transform:scale(1.03,.97) translateY(2px)}}
@keyframes baListenTilt{0%,100%{transform:rotate(-2.2deg) translateY(0)}50%{transform:rotate(2.6deg) translateY(-4px)}}
@keyframes baConfusedTilt{0%,100%{transform:rotate(-5.5deg) translateY(0)}50%{transform:rotate(3.5deg) translateY(-3px)}}
@keyframes baCelebrateBounce{0%,100%{transform:translateY(0) scale(1)}30%{transform:translateY(-8px) scale(.96,1.05)}60%{transform:translateY(1px) scale(1.04,.96)}}
@keyframes baErrorShake{0%,84%,100%{transform:translateX(0)}87%{transform:translateX(-4px)}90%{transform:translateX(4px)}93%{transform:translateX(-3px)}96%{transform:translateX(2.5px)}}
@keyframes baBounce{0%{transform:scale(1) translateY(0)}25%{transform:scale(1.07,.93) translateY(2px)}55%{transform:scale(.96,1.05) translateY(-9px)}100%{transform:scale(1) translateY(0)}}
@keyframes baHappyHop{0%{transform:scale(1) translateY(0)}20%{transform:scale(1.09,.9) translateY(3px)}50%{transform:scale(.94,1.08) translateY(-13px)}78%{transform:scale(1.03,.97) translateY(1px)}100%{transform:scale(1) translateY(0)}}
@keyframes baWiggle{0%,100%{transform:rotate(0)}20%{transform:rotate(-8deg)}45%{transform:rotate(8deg)}70%{transform:rotate(-5deg)}88%{transform:rotate(4deg)}}
@keyframes baWakeNudge{0%{transform:scale(1)}40%{transform:scale(1.06,.95)}100%{transform:scale(1)}}
@keyframes baSonar{0%{transform:scale(.74);opacity:.55}100%{transform:scale(1.34);opacity:0}}
@keyframes baEqBar{0%,100%{transform:scaleY(.32)}50%{transform:scaleY(1)}}
@keyframes baSparkle{0%,100%{transform:scale(.68) rotate(0);opacity:.4}50%{transform:scale(1.16) rotate(18deg);opacity:1}}
@keyframes baFloatZ{0%{transform:translate(0,6px) scale(.75);opacity:0}25%{opacity:.85}80%{opacity:.65}100%{transform:translate(12px,-22px) scale(1.1);opacity:0}}
@keyframes baOrbitDot{0%,100%{transform:translateY(0);opacity:.45}50%{transform:translateY(-6px);opacity:1}}
@keyframes baAlertPing{0%{transform:scale(1);opacity:.72}100%{transform:scale(2.05);opacity:0}}
@keyframes baSpin{0%{transform:rotate(0)}100%{transform:rotate(360deg)}}
@keyframes baSpinReverse{0%{transform:rotate(360deg)}100%{transform:rotate(0)}}
@keyframes baScanLine{0%,100%{transform:translateY(-14px);opacity:.25}50%{transform:translateY(14px);opacity:.95}}
@keyframes baFloatHeart{0%{transform:translateY(8px) scale(.65);opacity:0}25%{opacity:.95}85%{opacity:.7}100%{transform:translateY(-20px) scale(1.1);opacity:0}}
@keyframes baHeartPulse{0%,100%{transform:scale(1)}35%{transform:scale(1.14)}65%{transform:scale(.96)}}
@keyframes baConfettiPop{0%{transform:translate(0,0) scale(.4) rotate(0);opacity:0}20%{opacity:1}85%{opacity:.9}100%{transform:translate(var(--dx,10px),var(--dy,-18px)) scale(1) rotate(140deg);opacity:0}}
@keyframes baQuestionBob{0%,100%{transform:translateY(0) rotate(-6deg)}50%{transform:translateY(-6px) rotate(8deg)}}
@keyframes baCodeFloat{0%,100%{transform:translateY(0);opacity:.65}50%{transform:translateY(-5px);opacity:1}}
@keyframes baRadarSweep{0%{transform:rotate(0)}100%{transform:rotate(360deg)}}
@keyframes baSuccessRing{0%{transform:scale(.76);opacity:.6}100%{transform:scale(1.28);opacity:0}}
@media(prefers-reduced-motion:reduce){.ba-motion-safe{animation:none!important;transition:none!important}}
\`;

function injectKeyframesOnce() {
  if (typeof document === 'undefined' || document.getElementById(KEYFRAMES_ID)) return;
  const s = document.createElement('style');
  s.id = KEYFRAMES_ID;
  s.textContent = KEYFRAMES_CSS;
  document.head.appendChild(s);
}

function adjustHex(hex, pct) {
  if (typeof hex !== 'string' || !/^#([0-9a-fA-F]{6})$/.test(hex)) return hex;
  const n = parseInt(hex.slice(1), 16);
  const c = (v) => Math.max(0, Math.min(255, Math.round(v)));
  const r = c(((n >> 16) & 255) + (255 * pct) / 100);
  const g = c(((n >> 8) & 255) + (255 * pct) / 100);
  const b = c((n & 255) + (255 * pct) / 100);
  return \`#\${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}\`;
}

const LOGO_PATH = 'M 89 29.5 L 89 74.5 C 89 79.2, 92.2 80.2, 95.2 77.2 L 136.86 29.86 A 20 20 0 0 1 171 44 L 171 148 A 30 30 0 1 1 119.79 126.79 L 158.5 88.1 C 161.4 85.2, 160.2 84, 156.5 84 L 96.5 84 Q 89 84, 89 91.5 L 89 148 A 30 30 0 1 1 37.79 126.79 L 76.5 88.1 C 79.4 85.2, 78.2 84, 74.5 84 L 34.5 84 C 29.2 84, 27.6 78.4, 31.4 74.6 L 81.2 25.8 C 84.5 22.5, 89 24.8, 89 29.5 Z';
const LEFT_EYE = { cx: 59, cy: 148 };
const RIGHT_EYE = { cx: 141, cy: 148 };

/**
 * <BrandAvatar variant="idle" size={96} color="#1476BC" trackMouse interactive />
 * Variants:
 * 'idle' | 'listening' | 'thinking' | 'speaking' | 'happy' | 'sleeping' | 'alert' | 'cyber' |
 * 'loading' | 'success' | 'error' | 'searching' | 'coding' | 'celebrating' | 'love' | 'confused'
 */
export function BrandAvatar({
  variant = 'idle',
  size = 96,
  color = '#1476BC',
  trackMouse = true,
  interactive = true,
  className = '',
  onClick
}) {
  const uid = useId().replace(/:/g, '');
  const svgRef = useRef(null);
  const tiltRef = useRef(null);
  const leftPupilRef = useRef(null);
  const rightPupilRef = useRef(null);
  const smoothRef = useRef({ leftX: 0, leftY: 0, rightX: 0, rightY: 0, shiftX: 0, shiftY: 0, tiltX: 0, tiltY: 0 });
  const [isBlinking, setIsBlinking] = useState(false);
  const [clickActive, setClickActive] = useState(false);
  const clickTimerRef = useRef(null);

  useEffect(() => { injectKeyframesOnce(); }, []);

  useEffect(() => {
    const tick = (now) => {
      const s = smoothRef.current;
      let tLX = 0, tLY = 0, tRX = 0, tRY = 0, tSX = 0, tSY = 0, tTX = 0, tTY = 0;

      if (!engine.reducedMotion) {
        if (variant === 'thinking') {
          const w = Math.sin(now / 720);
          const l = -2.9 - Math.abs(Math.cos(now / 1440)) * 1.4;
          tLX = w * 3.6; tLY = l; tRX = w * 3.6; tRY = l;
        } else if (variant === 'loading') {
          const sc = Math.sin(now / 360) * 4.4;
          tLX = sc; tRX = sc;
        } else if (variant === 'searching') {
          tLX = Math.cos(now / 520) * 4.2; tLY = Math.sin(now / 1040) * 2.1;
          tRX = tLX; tRY = tLY;
        } else if (variant === 'coding') {
          tLX = Math.sin(now / 420) * 3.2; tLY = 1.4; tRX = tLX; tRY = 1.4;
        }

        if (trackMouse && svgRef.current && engine.active) {
          const rect = svgRef.current.getBoundingClientRect();
          if (rect.width > 0 && rect.height > 0) {
            const sx = rect.width / 200, sy = rect.height / 200;
            const calc = (cx, cy) => {
              const dx = engine.x - cx, dy = engine.y - cy;
              const str = Math.min(1, Math.hypot(dx, dy) / 220);
              const ang = Math.atan2(dy, dx);
              return { ox: Math.cos(ang) * 4.2 * str, oy: Math.sin(ang) * 4.6 * str };
            };
            const l = calc(rect.left + LEFT_EYE.cx * sx, rect.top + LEFT_EYE.cy * sy);
            const r = calc(rect.left + RIGHT_EYE.cx * sx, rect.top + RIGHT_EYE.cy * sy);
            if (variant === 'thinking' || variant === 'loading') {
              tLX = tLX * 0.68 + l.ox * 0.32; tLY = tLY * 0.68 + l.oy * 0.32;
              tRX = tRX * 0.68 + r.ox * 0.32; tRY = tRY * 0.68 + r.oy * 0.32;
            } else {
              tLX = l.ox; tLY = l.oy; tRX = r.ox; tRY = r.oy;
            }
            const nx = Math.max(-1, Math.min(1, (engine.x - (rect.left + rect.width / 2)) / 480));
            const ny = Math.max(-1, Math.min(1, (engine.y - (rect.top + rect.height / 2)) / 480));
            const mult = variant === 'listening' ? 8.5 : variant === 'sleeping' ? 2.2 : 5.5;
            tSX = nx * 4.2; tSY = ny * 3.5; tTY = nx * mult; tTX = -ny * mult;
          }
        }
      }

      s.leftX += (tLX - s.leftX) * 0.14; s.leftY += (tLY - s.leftY) * 0.14;
      s.rightX += (tRX - s.rightX) * 0.14; s.rightY += (tRY - s.rightY) * 0.14;
      s.shiftX += (tSX - s.shiftX) * 0.08; s.shiftY += (tSY - s.shiftY) * 0.08;
      s.tiltX += (tTX - s.tiltX) * 0.08; s.tiltY += (tTY - s.tiltY) * 0.08;

      if (tiltRef.current) {
        tiltRef.current.style.transform = \`translate3d(\${s.shiftX.toFixed(2)}px,\${s.shiftY.toFixed(2)}px,0) rotateX(\${s.tiltX.toFixed(2)}deg) rotateY(\${s.tiltY.toFixed(2)}deg)\`;
      }
      if (leftPupilRef.current) leftPupilRef.current.setAttribute('transform', \`translate(\${s.leftX.toFixed(2)},\${s.leftY.toFixed(2)})\`);
      if (rightPupilRef.current) rightPupilRef.current.setAttribute('transform', \`translate(\${s.rightX.toFixed(2)},\${s.rightY.toFixed(2)})\`);
    };
    return subscribeEngine(tick);
  }, [trackMouse, variant]);

  useEffect(() => {
    if (['sleeping', 'happy', 'success', 'error'].includes(variant)) { setIsBlinking(false); return; }
    let t1, t2, t3, t4;
    const loop = () => {
      t1 = setTimeout(() => {
        setIsBlinking(true);
        t2 = setTimeout(() => {
          setIsBlinking(false);
          if (Math.random() < 0.25) {
            t3 = setTimeout(() => { setIsBlinking(true); t4 = setTimeout(() => { setIsBlinking(false); loop(); }, 115); }, 135);
          } else loop();
        }, 125);
      }, (variant === 'speaking' ? 2200 : 3000) + Math.random() * 2000);
    };
    loop();
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); clearTimeout(t4); };
  }, [variant]);

  const handleClick = useCallback((e) => {
    if (onClick) onClick(e);
    if (!interactive) return;
    setClickActive(true);
    if (clickTimerRef.current) clearTimeout(clickTimerRef.current);
    if (variant === 'sleeping') {
      setTimeout(() => setIsBlinking(true), 240);
      setTimeout(() => setIsBlinking(false), 380);
    }
    clickTimerRef.current = setTimeout(() => setClickActive(false), variant === 'sleeping' ? 1200 : 700);
  }, [interactive, variant, onClick]);

  const isCyber = variant === 'cyber', isError = variant === 'error', isLove = variant === 'love';
  const isCelebrating = variant === 'celebrating', isConfused = variant === 'confused';
  const isSearching = variant === 'searching', isCoding = variant === 'coding';
  const isWide = variant === 'listening' || variant === 'alert';
  const showHappy = variant === 'happy' || variant === 'success' || (clickActive && !['sleeping', 'alert', 'cyber', 'error', 'love', 'celebrating'].includes(variant));
  const showSleep = variant === 'sleeping' && !clickActive;

  const bodyAnim =
    variant === 'speaking' ? 'baSpeakBounce 1.15s ease-in-out infinite' :
    variant === 'sleeping' ? 'baSleepBreath 4.2s ease-in-out infinite' :
    variant === 'listening' ? 'baListenTilt 3.4s ease-in-out infinite' :
    variant === 'confused' ? 'baConfusedTilt 3.2s ease-in-out infinite' :
    variant === 'celebrating' ? 'baCelebrateBounce 1.2s ease-in-out infinite' :
    variant === 'error' ? 'baErrorShake 3.4s ease-in-out infinite' :
    'baLevitate 4.4s ease-in-out infinite';

  const clickAnim = !clickActive ? 'none' :
    ['alert', 'error', 'confused'].includes(variant) ? 'baWiggle 0.55s ease-in-out' :
    ['happy', 'celebrating', 'success'].includes(variant) ? 'baHappyHop 0.68s cubic-bezier(0.34,1.56,0.64,1)' :
    variant === 'sleeping' ? 'baWakeNudge 0.45s ease-out' :
    'baBounce 0.65s cubic-bezier(0.34,1.56,0.64,1)';

  const lRx = isWide ? 12.2 : isConfused ? 12.8 : 11.2;
  const lRy = isWide ? 13.8 : isSearching ? 8.8 : isConfused ? 14 : 12.6;
  const rRx = isWide ? 12.2 : isConfused ? 9.2 : 11.2;
  const rRy = isWide ? 13.8 : isSearching ? 8.8 : isConfused ? 10 : 12.6;
  const pR = isWide ? 6.1 : isSearching ? 4.9 : 5.6;

  return (
    <div className={className} style={{ position: 'relative', display: 'inline-flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', userSelect: 'none', perspective: '800px' }}>
      {variant === 'listening' && (
        <div style={{ pointerEvents: 'none', position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }} aria-hidden="true">
          <span className="ba-motion-safe" style={{ position: 'absolute', width: size * 0.92, height: size * 0.92, borderRadius: 9999, border: '2px solid rgba(56,189,248,0.55)', animation: 'baSonar 2.2s cubic-bezier(0.2,0.6,0.3,1) infinite' }} />
          <span className="ba-motion-safe" style={{ position: 'absolute', width: size * 0.92, height: size * 0.92, borderRadius: 9999, border: '2px solid rgba(56,189,248,0.4)', animation: 'baSonar 2.2s cubic-bezier(0.2,0.6,0.3,1) infinite 1.1s' }} />
        </div>
      )}
      {variant === 'alert' && (
        <div style={{ pointerEvents: 'none', position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }} aria-hidden="true">
          <span className="ba-motion-safe" style={{ position: 'absolute', width: size * 0.94, height: size * 0.94, borderRadius: 9999, background: 'rgba(251,191,36,0.2)', border: '1px solid rgba(245,158,11,0.4)', animation: 'baSonar 2s ease-out infinite' }} />
        </div>
      )}
      {variant === 'success' && (
        <div style={{ pointerEvents: 'none', position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }} aria-hidden="true">
          <span className="ba-motion-safe" style={{ position: 'absolute', width: size * 0.9, height: size * 0.9, borderRadius: 9999, border: '2px solid rgba(52,211,153,0.55)', animation: 'baSuccessRing 2.4s ease-out infinite' }} />
        </div>
      )}

      <div onClick={handleClick} role={interactive ? 'button' : undefined} tabIndex={interactive ? 0 : undefined} aria-label={\`Brand AI Avatar (\${variant})\`} className="ba-motion-safe" style={{ cursor: interactive ? 'pointer' : 'default', animation: bodyAnim }}>
        <div ref={tiltRef} style={{ transformStyle: 'preserve-3d', willChange: 'transform' }}>
          <div className="ba-motion-safe" style={{ animation: clickAnim, transformOrigin: 'center bottom' }}>
            <svg ref={svgRef} width={size} height={size} viewBox="0 0 200 200" fill="none" role="img" aria-label={\`Brand AI Avatar (\${variant})\`} style={{ display: 'block', overflow: 'visible' }}>
              <defs>
                {isCyber ? (
                  <linearGradient id={\`f_\${uid}\`} x1="28" y1="22" x2="174" y2="180" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#06B6D4" /><stop offset="48%" stopColor="#2563EB" /><stop offset="100%" stopColor="#1E3A8A" />
                  </linearGradient>
                ) : (
                  <linearGradient id={\`f_\${uid}\`} x1="34" y1="24" x2="170" y2="178" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor={adjustHex(color, 10)} /><stop offset="52%" stopColor={color} /><stop offset="100%" stopColor={adjustHex(color, -10)} />
                  </linearGradient>
                )}
                <linearGradient id={\`s_\${uid}\`} x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#FFF" stopOpacity="0" />
                  <stop offset="50%" stopColor={isCyber ? '#A5F3FC' : '#FFF'} stopOpacity={isCyber ? '0.52' : '0.4'} />
                  <stop offset="100%" stopColor="#FFF" stopOpacity="0" />
                  <animateTransform attributeName="gradientTransform" type="translate" from="-1.2 -0.4" to="1.2 0.4" dur={isCyber ? '3s' : '2.1s'} repeatCount="indefinite" />
                </linearGradient>
                {(isCyber || isCoding) && (
                  <filter id={\`g_\${uid}\`} x="-40%" y="-40%" width="180%" height="180%">
                    <feGaussianBlur stdDeviation="2.8" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
                  </filter>
                )}
                <clipPath id={\`lc_\${uid}\`}><path d={LOGO_PATH} /></clipPath>
                <clipPath id={\`el_\${uid}\`}><ellipse cx={LEFT_EYE.cx} cy={LEFT_EYE.cy} rx={lRx} ry={lRy} /></clipPath>
                <clipPath id={\`er_\${uid}\`}><ellipse cx={RIGHT_EYE.cx} cy={RIGHT_EYE.cy} rx={rRx} ry={rRy} /></clipPath>
              </defs>

              {variant === 'loading' && (
                <g>
                  <circle cx="100" cy="104" r="94" stroke={color} strokeWidth="3.5" strokeLinecap="round" strokeDasharray="115 475" opacity="0.85" className="ba-motion-safe" style={{ transformOrigin: '100px 104px', animation: 'baSpin 1.35s linear infinite' }} />
                  <circle cx="100" cy="104" r="86" stroke="#38BDF8" strokeWidth="2.4" strokeLinecap="round" strokeDasharray="75 465" opacity="0.65" className="ba-motion-safe" style={{ transformOrigin: '100px 104px', animation: 'baSpinReverse 1.9s linear infinite' }} />
                </g>
              )}
              {isSearching && (
                <g>
                  <g className="ba-motion-safe" style={{ transformOrigin: '100px 102px', animation: 'baRadarSweep 3.2s linear infinite' }}>
                    <path d="M 100 10 A 92 92 0 0 1 174 47" stroke="#38BDF8" strokeWidth="3" strokeLinecap="round" opacity="0.7" />
                    <circle cx="174" cy="47" r="4" fill="#0EA5E9" />
                  </g>
                  <g className="ba-motion-safe" style={{ animation: 'baCodeFloat 2.4s ease-in-out infinite' }}>
                    <circle cx="24" cy="34" r="9" stroke="#0EA5E9" strokeWidth="3.2" fill="#E0F2FE" fillOpacity="0.65" />
                    <line x1="31" y1="41" x2="38" y2="48" stroke="#0EA5E9" strokeWidth="3.5" strokeLinecap="round" />
                  </g>
                </g>
              )}
              {variant === 'thinking' && (
                <g>
                  <circle cx="82" cy="8" r="4.2" fill="#38BDF8" className="ba-motion-safe" style={{ animation: 'baOrbitDot 1.2s ease-in-out infinite 0s' }} />
                  <circle cx="100" cy="5" r="4.8" fill={color} className="ba-motion-safe" style={{ animation: 'baOrbitDot 1.2s ease-in-out infinite 0.2s' }} />
                  <circle cx="118" cy="8" r="4.2" fill="#38BDF8" className="ba-motion-safe" style={{ animation: 'baOrbitDot 1.2s ease-in-out infinite 0.4s' }} />
                </g>
              )}
              {variant === 'happy' && (
                <g>
                  <path d="M 24 38 L 27 45 L 34 48 L 27 51 L 24 58 L 21 51 L 14 48 L 21 45 Z" fill="#F59E0B" className="ba-motion-safe" style={{ transformOrigin: '24px 48px', animation: 'baSparkle 2.2s ease-in-out infinite' }} />
                  <path d="M 182 22 L 184.5 27.5 L 190 30 L 184.5 32.5 L 182 38 L 179.5 32.5 L 174 30 L 179.5 27.5 Z" fill="#38BDF8" className="ba-motion-safe" style={{ transformOrigin: '182px 30px', animation: 'baSparkle 2.2s ease-in-out infinite 0.8s' }} />
                </g>
              )}
              {variant === 'sleeping' && !clickActive && (
                <g fill="#64748B" fontFamily="system-ui, sans-serif" fontWeight="700">
                  <text x="156" y="32" fontSize="14" className="ba-motion-safe" style={{ animation: 'baFloatZ 3.2s ease-in-out infinite' }}>z</text>
                  <text x="170" y="20" fontSize="19" className="ba-motion-safe" style={{ animation: 'baFloatZ 3.2s ease-in-out infinite 1.4s' }}>Z</text>
                </g>
              )}
              {isCoding && (
                <g filter={\`url(#g_\${uid})\`} fontFamily="ui-monospace, monospace" fontWeight="700" fill="#06B6D4">
                  <text x="12" y="44" fontSize="17" className="ba-motion-safe" style={{ animation: 'baCodeFloat 2.4s ease-in-out infinite' }}>&lt;/&gt;</text>
                  <text x="176" y="32" fontSize="14" fill="#38BDF8" className="ba-motion-safe" style={{ animation: 'baCodeFloat 2.4s ease-in-out infinite 0.9s' }}>{'{}'}</text>
                </g>
              )}
              {isCelebrating && (
                <g>
                  <rect x="32" y="36" width="7" height="7" rx="1.5" fill="#F59E0B" className="ba-motion-safe" style={{ '--dx': '-18px', '--dy': '-22px', animation: 'baConfettiPop 1.8s ease-out infinite' }} />
                  <circle cx="168" cy="34" r="4" fill="#EC4899" className="ba-motion-safe" style={{ '--dx': '18px', '--dy': '-20px', animation: 'baConfettiPop 1.8s ease-out infinite 0.3s' }} />
                  <rect x="174" y="92" width="8" height="4.5" rx="1.5" fill="#10B981" className="ba-motion-safe" style={{ '--dx': '18px', '--dy': '-8px', animation: 'baConfettiPop 1.8s ease-out infinite 0.6s' }} />
                  <circle cx="24" cy="94" r="3.8" fill="#8B5CF6" className="ba-motion-safe" style={{ '--dx': '-16px', '--dy': '-10px', animation: 'baConfettiPop 1.8s ease-out infinite 0.9s' }} />
                </g>
              )}
              {isLove && (
                <g>
                  <path d="M 28 46 C 28 42,22 40,22 45 C 22 49,28 53,28 53 C 28 53,34 49,34 45 C 34 40,28 42,28 46 Z" fill="#FB7185" className="ba-motion-safe" style={{ animation: 'baFloatHeart 2.4s ease-in-out infinite' }} />
                  <path d="M 176 34 C 176 31,171 29.5,171 33.5 C 171 36.5,176 40,176 40 C 176 40,181 36.5,181 33.5 C 181 29.5,176 31,176 34 Z" fill="#F43F5E" className="ba-motion-safe" style={{ animation: 'baFloatHeart 2.4s ease-in-out infinite 1.1s' }} />
                </g>
              )}
              {isConfused && (
                <text x="166" y="32" fontSize="28" fontWeight="800" fontFamily="system-ui, sans-serif" fill="#F59E0B" className="ba-motion-safe" style={{ transformOrigin: '174px 22px', animation: 'baQuestionBob 2s ease-in-out infinite' }}>?</text>
              )}

              <path d={LOGO_PATH} fill={\`url(#f_\${uid})\`} />

              {(variant === 'thinking' || isCyber) && (
                <g clipPath={\`url(#lc_\${uid})\`} pointerEvents="none">
                  <rect x="0" y="0" width="200" height="200" fill={\`url(#s_\${uid})\`} />
                  {isCyber && <path d={LOGO_PATH} fill="none" stroke="#67E8F9" strokeWidth="2.4" opacity="0.55" />}
                </g>
              )}

              {variant === 'alert' && (
                <g>
                  <circle cx="166" cy="34" r="13" fill="#EF4444" className="ba-motion-safe" style={{ transformOrigin: '166px 34px', animation: 'baAlertPing 1.6s cubic-bezier(0,0,0.2,1) infinite' }} />
                  <circle cx="166" cy="34" r="13" fill="#EF4444" stroke="#FFF" strokeWidth="3.2" />
                  <rect x="164.2" y="26.5" width="3.6" height="9.2" rx="1.8" fill="#FFF" />
                  <circle cx="166" cy="39.5" r="2" fill="#FFF" />
                </g>
              )}
              {variant === 'success' && (
                <g>
                  <circle cx="166" cy="34" r="14" fill="#10B981" stroke="#FFF" strokeWidth="3.2" />
                  <path d="M 159.5 34.2 L 164 38.7 L 172.8 29.8" stroke="#FFF" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                </g>
              )}

              {isCyber ? (
                <g filter={\`url(#g_\${uid})\`}>
                  {[{ eye: LEFT_EYE, ref: leftPupilRef }, { eye: RIGHT_EYE, ref: rightPupilRef }].map(({ eye, ref }, i) => (
                    <g key={i} style={{ transformOrigin: \`\${eye.cx}px \${eye.cy}px\`, transform: isBlinking ? 'scaleY(0.1)' : 'scaleY(1)', transition: 'transform 0.08s ease' }}>
                      <rect x={eye.cx - 13.5} y={eye.cy - 10.5} width="27" height="21" rx="10.5" fill="#082F49" stroke="#22D3EE" strokeWidth="1.8" />
                      <g ref={ref}><rect x={eye.cx - 5.2} y={eye.cy - 5.2} width="10.4" height="10.4" rx="3.8" fill="#67E8F9" /><circle cx={eye.cx + 1.8} cy={eye.cy - 1.8} r="1.7" fill="#FFF" /></g>
                    </g>
                  ))}
                  <line x1="36" y1="148" x2="164" y2="148" stroke="#67E8F9" strokeWidth="2" strokeLinecap="round" className="ba-motion-safe" style={{ animation: 'baScanLine 2.1s ease-in-out infinite' }} />
                </g>
              ) : isError ? (
                <g stroke="#FFF" strokeWidth="4.6" strokeLinecap="round">
                  <line x1={LEFT_EYE.cx - 8} y1={LEFT_EYE.cy - 8} x2={LEFT_EYE.cx + 8} y2={LEFT_EYE.cy + 8} />
                  <line x1={LEFT_EYE.cx + 8} y1={LEFT_EYE.cy - 8} x2={LEFT_EYE.cx - 8} y2={LEFT_EYE.cy + 8} />
                  <line x1={RIGHT_EYE.cx - 8} y1={RIGHT_EYE.cy - 8} x2={RIGHT_EYE.cx + 8} y2={RIGHT_EYE.cy + 8} />
                  <line x1={RIGHT_EYE.cx + 8} y1={RIGHT_EYE.cy - 8} x2={RIGHT_EYE.cx - 8} y2={RIGHT_EYE.cy + 8} />
                </g>
              ) : showHappy ? (
                <g stroke="#FFF" strokeWidth="4.8" strokeLinecap="round" fill="none">
                  <path d={\`M \${LEFT_EYE.cx - 10.5} \${LEFT_EYE.cy + 2} Q \${LEFT_EYE.cx} \${LEFT_EYE.cy - 10} \${LEFT_EYE.cx + 10.5} \${LEFT_EYE.cy + 2}\`} />
                  <path d={\`M \${RIGHT_EYE.cx - 10.5} \${RIGHT_EYE.cy + 2} Q \${RIGHT_EYE.cx} \${RIGHT_EYE.cy - 10} \${RIGHT_EYE.cx + 10.5} \${RIGHT_EYE.cy + 2}\`} />
                </g>
              ) : showSleep ? (
                <g stroke="#FFF" strokeWidth="4.2" strokeLinecap="round" fill="none" opacity="0.92">
                  <path d={\`M \${LEFT_EYE.cx - 10} \${LEFT_EYE.cy - 1} Q \${LEFT_EYE.cx} \${LEFT_EYE.cy + 8.5} \${LEFT_EYE.cx + 10} \${LEFT_EYE.cy - 1}\`} />
                  <path d={\`M \${RIGHT_EYE.cx - 10} \${RIGHT_EYE.cy - 1} Q \${RIGHT_EYE.cx} \${RIGHT_EYE.cy + 8.5} \${RIGHT_EYE.cx + 10} \${RIGHT_EYE.cy - 1}\`} />
                </g>
              ) : (
                <>
                  {[{ eye: LEFT_EYE, rx: lRx, ry: lRy, clip: \`el_\${uid}\`, ref: leftPupilRef, r: pR }, { eye: RIGHT_EYE, rx: rRx, ry: rRy, clip: \`er_\${uid}\`, ref: rightPupilRef, r: isConfused ? 4.4 : pR }].map(({ eye, rx, ry, clip, ref, r }, i) => (
                    <g key={i} style={{ transformOrigin: \`\${eye.cx}px \${eye.cy}px\`, transform: isBlinking ? 'scaleY(0.08)' : 'scaleY(1)', transition: 'transform 0.095s ease' }}>
                      <ellipse cx={eye.cx} cy={eye.cy} rx={rx} ry={ry} fill="#FFF" />
                      <g clipPath={\`url(#\${clip})\`}>
                        <g ref={ref}>
                          {isLove ? (
                            <path d={\`M \${eye.cx} \${eye.cy - 2.5} C \${eye.cx} \${eye.cy - 7.5},\${eye.cx - 7.5} \${eye.cy - 7.5},\${eye.cx - 7.5} \${eye.cy - 1.5} C \${eye.cx - 7.5} \${eye.cy + 3.5},\${eye.cx} \${eye.cy + 7.5},\${eye.cx} \${eye.cy + 7.5} C \${eye.cx} \${eye.cy + 7.5},\${eye.cx + 7.5} \${eye.cy + 3.5},\${eye.cx + 7.5} \${eye.cy - 1.5} C \${eye.cx + 7.5} \${eye.cy - 7.5},\${eye.cx} \${eye.cy - 7.5},\${eye.cx} \${eye.cy - 2.5} Z\`} fill="#F43F5E" className="ba-motion-safe" style={{ transformOrigin: \`\${eye.cx}px \${eye.cy}px\`, animation: 'baHeartPulse 1.3s ease-in-out infinite' }} />
                          ) : isCelebrating ? (
                            <path d={\`M \${eye.cx} \${eye.cy - 7.5} L \${eye.cx + 2.2} \${eye.cy - 2.2} L \${eye.cx + 7.5} \${eye.cy} L \${eye.cx + 2.2} \${eye.cy + 2.2} L \${eye.cx} \${eye.cy + 7.5} L \${eye.cx - 2.2} \${eye.cy + 2.2} L \${eye.cx - 7.5} \${eye.cy} L \${eye.cx - 2.2} \${eye.cy - 2.2} Z\`} fill="#F59E0B" />
                          ) : (
                            <>
                              <circle cx={eye.cx} cy={eye.cy} r={r} fill="#0B2239" />
                              <circle cx={eye.cx + 1.9} cy={eye.cy - 2.1} r="2" fill={isCoding ? '#67E8F9' : '#FFF'} />
                            </>
                          )}
                        </g>
                      </g>
                    </g>
                  ))}
                </>
              )}
            </svg>
          </div>
        </div>
      </div>

      {variant === 'speaking' && (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4, marginTop: 6, height: Math.max(10, size * 0.14) }} aria-hidden="true">
          {[0, 0.16, 0.32, 0.12, 0.28].map((d, i) => (
            <span key={i} className="ba-motion-safe" style={{ width: Math.max(2.5, size * 0.032), height: '100%', borderRadius: 999, backgroundColor: color, animation: \`baEqBar 0.68s ease-in-out infinite \${d}s\` }} />
          ))}
        </div>
      )}
    </div>
  );
}

export default BrandAvatar;
`;

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand("copy");
    document.body.removeChild(textarea);
  }
}

/**
 * ============================================================================
 * 6. CLEAN MINIMAL DEVELOPER SHOWCASE UI
 * ============================================================================
 */
export default function App() {
  const [dark, setDark] = useState(false);
  const [category, setCategory] = useState("All");
  const [previewSize, setPreviewSize] = useState(96);
  const [brandColor, setBrandColor] = useState("#1476BC");
  const [copiedId, setCopiedId] = useState(null);
  const [showCodeModal, setShowCodeModal] = useState(false);
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  const visibleVariants =
    category === "All"
      ? VARIANTS
      : VARIANTS.filter((item) => item.category === category);

  const triggerToast = useCallback((message) => {
    setToast(message);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 2200);
  }, []);

  const handleCopySnippet = async (variantId) => {
    const colorAttr = brandColor !== "#1476BC" ? ` color="${brandColor}"` : "";
    const snippet = `<BrandAvatar variant="${variantId}" size={${previewSize}}${colorAttr} />`;
    await copyText(snippet);
    setCopiedId(variantId);
    triggerToast(`Copied ${snippet}`);
    setTimeout(
      () => setCopiedId((prev) => (prev === variantId ? null : prev)),
      1600,
    );
  };

  const handleCopyFullComponent = async () => {
    await copyText(STANDALONE_COMPONENT_CODE);
    setCopiedId("__full__");
    triggerToast("Copied production-ready BrandAvatar.jsx (16 variants)");
    setTimeout(
      () => setCopiedId((prev) => (prev === "__full__" ? null : prev)),
      2000,
    );
  };

  return (
    <div
      className={`min-h-screen transition-colors duration-300 ${
        dark ? "bg-slate-950 text-slate-100" : "bg-slate-50/90 text-slate-900"
      }`}
    >
      {/* Compact Top Toolbar */}
      <header
        className={`sticky top-0 z-30 border-b backdrop-blur-md transition-colors ${
          dark
            ? "bg-slate-950/85 border-slate-800/80"
            : "bg-white/85 border-slate-200/80"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          {/* Title */}
          <div className="flex items-center gap-2.5 min-w-0">
            <BrandAvatar
              variant="idle"
              size={32}
              color={brandColor}
              interactive={false}
            />
            <h1 className="text-sm sm:text-base font-semibold tracking-tight truncate">
              BrandAvatar Kit — 16 Variants
            </h1>
          </div>

          {/* Right Controls */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Brand Color Quick-Picker */}
            <div
              className={`inline-flex items-center gap-1.5 px-2 py-1.5 rounded-lg border ${
                dark
                  ? "bg-slate-900 border-slate-800"
                  : "bg-white border-slate-200"
              }`}
              role="group"
              aria-label="Brand color presets"
            >
              {COLOR_PRESETS.map((preset) => (
                <button
                  key={preset.hex}
                  onClick={() => setBrandColor(preset.hex)}
                  title={preset.name}
                  aria-label={`Select ${preset.name}`}
                  className={`w-4 h-4 rounded-full transition-transform cursor-pointer ${
                    brandColor === preset.hex
                      ? "scale-110 ring-2 ring-offset-2 ring-sky-400"
                      : "opacity-80 hover:opacity-100 hover:scale-105"
                  } ${dark ? "ring-offset-slate-900" : "ring-offset-white"}`}
                  style={{ backgroundColor: preset.hex }}
                />
              ))}
            </div>

            {/* Size Switcher */}
            <div
              className={`hidden sm:inline-flex items-center p-0.5 rounded-lg border text-xs font-medium ${
                dark
                  ? "bg-slate-900 border-slate-800"
                  : "bg-slate-100/90 border-slate-200/80"
              }`}
              role="group"
              aria-label="Avatar size"
            >
              {SIZES.map((s) => (
                <button
                  key={s}
                  onClick={() => setPreviewSize(s)}
                  className={`px-2 py-1 rounded-md transition-all cursor-pointer ${
                    previewSize === s
                      ? dark
                        ? "bg-slate-800 text-white shadow-sm"
                        : "bg-white text-slate-900 shadow-sm"
                      : dark
                        ? "text-slate-400 hover:text-slate-200"
                        : "text-slate-500 hover:text-slate-800"
                  }`}
                >
                  {s}px
                </button>
              ))}
            </div>

            {/* Light / Dark Toggle */}
            <button
              onClick={() => setDark((d) => !d)}
              aria-label="Toggle Light/Dark theme"
              className={`p-2 rounded-lg border transition-colors cursor-pointer ${
                dark
                  ? "bg-slate-900 border-slate-800 text-slate-300 hover:text-white hover:bg-slate-800"
                  : "bg-white border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50"
              }`}
            >
              {dark ? (
                <Sun className="w-4 h-4" />
              ) : (
                <Moon className="w-4 h-4" />
              )}
            </button>

            {/* View Code */}
            <button
              onClick={() => setShowCodeModal(true)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                dark
                  ? "bg-slate-900 border-slate-800 text-slate-200 hover:bg-slate-800"
                  : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
              }`}
            >
              <Code2 className="w-3.5 h-3.5" />
              <span className="hidden md:inline">View Code</span>
            </button>

            {/* Copy Component */}
            <button
              onClick={handleCopyFullComponent}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-medium text-white shadow-sm transition-opacity hover:opacity-90 cursor-pointer"
              style={{ backgroundColor: brandColor }}
            >
              {copiedId === "__full__" ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Component</span>
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-7 sm:py-9">
        {/* Category Filter Pills & Hint */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div
            className="flex flex-wrap items-center gap-1.5"
            role="tablist"
            aria-label="Variant categories"
          >
            {CATEGORIES.map((cat) => {
              const count =
                cat === "All"
                  ? VARIANTS.length
                  : VARIANTS.filter((v) => v.category === cat).length;
              const active = category === cat;
              return (
                <button
                  key={cat}
                  role="tab"
                  aria-selected={active}
                  onClick={() => setCategory(cat)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer border ${
                    active
                      ? dark
                        ? "bg-slate-100 text-slate-950 border-slate-100"
                        : "bg-slate-900 text-white border-slate-900"
                      : dark
                        ? "bg-slate-900/70 text-slate-400 border-slate-800 hover:text-slate-200"
                        : "bg-white text-slate-600 border-slate-200 hover:text-slate-900"
                  }`}
                >
                  <span>{cat}</span>
                  <span
                    className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                      active
                        ? dark
                          ? "bg-slate-900/15 text-slate-800"
                          : "bg-white/20 text-white"
                        : dark
                          ? "bg-slate-800 text-slate-400"
                          : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          <p
            className={`text-xs ${dark ? "text-slate-400" : "text-slate-500"}`}
          >
            Move cursor to test 60fps eye tracking • Click any avatar for
            reaction
          </p>
        </div>

        {/* 4-Column Responsive Variant Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {visibleVariants.map((item) => {
            const isCopied = copiedId === item.id;
            return (
              <div
                key={item.id}
                className={`group relative flex flex-col rounded-2xl border transition-all duration-200 ${
                  dark
                    ? "bg-slate-900/75 border-slate-800/90 hover:border-slate-700"
                    : "bg-white border-slate-200/80 hover:border-slate-300 shadow-[0_1px_2px_rgba(15,23,42,0.03)] hover:shadow-sm"
                }`}
              >
                {/* Hover Copy JSX Button */}
                <button
                  onClick={() => handleCopySnippet(item.id)}
                  title={`Copy <BrandAvatar variant="${item.id}" size={${previewSize}} />`}
                  className={`absolute top-3 right-3 z-10 inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-mono transition-all cursor-pointer ${
                    isCopied
                      ? dark
                        ? "bg-emerald-500/15 text-emerald-400 opacity-100"
                        : "bg-emerald-50 text-emerald-700 opacity-100"
                      : dark
                        ? "bg-slate-800/90 text-slate-300 hover:text-white opacity-80 sm:opacity-0 sm:group-hover:opacity-100"
                        : "bg-slate-100/90 text-slate-600 hover:text-slate-900 opacity-85 sm:opacity-0 sm:group-hover:opacity-100"
                  }`}
                >
                  {isCopied ? (
                    <Check className="w-3 h-3" />
                  ) : (
                    <Copy className="w-3 h-3" />
                  )}
                  <span>{isCopied ? "Copied" : "Copy JSX"}</span>
                </button>

                {/* Live Interactive Avatar Stage (fixed height prevents CLS across size switches) */}
                <div className="flex items-center justify-center h-44 px-6 pt-3">
                  <BrandAvatar
                    variant={item.id}
                    size={previewSize}
                    color={brandColor}
                    trackMouse={true}
                    interactive={true}
                  />
                </div>

                {/* Minimal Card Footer */}
                <div
                  className={`px-4 py-3 border-t flex items-center justify-between gap-2 ${
                    dark ? "border-slate-800/80" : "border-slate-100"
                  }`}
                >
                  <code
                    className={`text-xs font-mono font-semibold px-2 py-0.5 rounded-md ${
                      dark
                        ? "bg-slate-800 text-sky-400"
                        : "bg-slate-100 text-slate-800"
                    }`}
                  >
                    {item.id}
                  </code>
                  <span
                    className={`text-[11px] truncate ${dark ? "text-slate-400" : "text-slate-500"}`}
                  >
                    {item.label}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </main>

      {/* Production Code Modal */}
      {showCodeModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm"
          onClick={() => setShowCodeModal(false)}
        >
          <div
            className={`w-full max-w-3xl max-h-[85vh] flex flex-col rounded-2xl border shadow-2xl overflow-hidden ${
              dark
                ? "bg-slate-900 border-slate-800"
                : "bg-white border-slate-200"
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div
              className={`flex items-center justify-between px-5 py-3.5 border-b ${
                dark ? "border-slate-800" : "border-slate-100"
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Sparkles className="w-4 h-4" style={{ color: brandColor }} />
                <span className="text-sm font-semibold font-mono">
                  BrandAvatar.jsx
                </span>
                <span
                  className={`text-[11px] px-2 py-0.5 rounded-full ${
                    dark
                      ? "bg-slate-800 text-slate-400"
                      : "bg-slate-100 text-slate-500"
                  }`}
                >
                  16 variants • Zero dependencies
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleCopyFullComponent}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-white transition-opacity hover:opacity-90 cursor-pointer"
                  style={{ backgroundColor: brandColor }}
                >
                  {copiedId === "__full__" ? (
                    <Check className="w-3.5 h-3.5" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  <span>
                    {copiedId === "__full__" ? "Copied!" : "Copy Code"}
                  </span>
                </button>
                <button
                  onClick={() => setShowCodeModal(false)}
                  aria-label="Close code modal"
                  className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                    dark
                      ? "text-slate-400 hover:bg-slate-800 hover:text-white"
                      : "text-slate-400 hover:bg-slate-100 hover:text-slate-800"
                  }`}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Usage Example Bar */}
            <div
              className={`px-5 py-2.5 border-b text-xs font-mono ${
                dark
                  ? "bg-slate-950/70 border-slate-800 text-sky-300"
                  : "bg-slate-50 border-slate-100 text-slate-600"
              }`}
            >
              {`<BrandAvatar variant="thinking" size={${previewSize}} color="${brandColor}" trackMouse interactive />`}
            </div>

            {/* Scrollable Source */}
            <div className="overflow-auto p-5 bg-slate-950 text-slate-200 text-xs leading-relaxed font-mono">
              <pre className="whitespace-pre">{STANDALONE_COMPONENT_CODE}</pre>
            </div>
          </div>
        </div>
      )}

      {/* Copy Feedback Toast */}
      {toast && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 px-3.5 py-2 rounded-full text-xs font-medium bg-slate-900 text-white shadow-lg border border-slate-700/80 flex items-center gap-2">
          <Check className="w-3.5 h-3.5 text-emerald-400" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
