"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { clamp, mergeRig } from "./mascot-config";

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

function handleGlobalPointerMove(event) {
  const point = event.touches ? event.touches[0] : event;
  if (!point) return;
  engine.x = point.clientX;
  engine.y = point.clientY;
  engine.active = true;
}

function handleGlobalPointerLeave() {
  engine.active = false;
}

function globalTick(now) {
  engine.subscribers.forEach((callback) => {
    callback(now);
  });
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
  if (engine.rafId === null) engine.rafId = requestAnimationFrame(globalTick);

  return () => {
    engine.subscribers.delete(callback);
    if (engine.subscribers.size === 0) {
      if (engine.rafId !== null) cancelAnimationFrame(engine.rafId);
      engine.rafId = null;
      if (engine.listenersAttached) {
        window.removeEventListener("mousemove", handleGlobalPointerMove);
        window.removeEventListener("touchmove", handleGlobalPointerMove);
        document.removeEventListener("mouseleave", handleGlobalPointerLeave);
        engine.listenersAttached = false;
      }
    }
  };
}

const KEYFRAMES_ID = "living-mascot-keyframes-v1";
const KEYFRAMES_CSS = `
@keyframes mascotFloat {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-4.5%); }
}
@keyframes mascotSpeak {
  0%, 100% { transform: translateY(0) scale(1); }
  28% { transform: translateY(-3%) scale(0.985, 1.02); }
  58% { transform: translateY(0) scale(1.015, 0.985); }
  78% { transform: translateY(-2%) scale(0.995, 1.01); }
}
@keyframes mascotSleep {
  0%, 100% { transform: scale(1) translateY(0); }
  50% { transform: scale(1.025, 0.975) translateY(1.5%); }
}
@keyframes mascotListen {
  0%, 100% { transform: rotate(-2deg) translateY(0); }
  50% { transform: rotate(2.5deg) translateY(-3%); }
}
@keyframes mascotConfused {
  0%, 100% { transform: rotate(-4deg) translateY(0); }
  50% { transform: rotate(3deg) translateY(-2.5%); }
}
@keyframes mascotCelebrate {
  0%, 100% { transform: translateY(0) scale(1); }
  32% { transform: translateY(-7%) scale(0.96, 1.05); }
  62% { transform: translateY(1%) scale(1.04, 0.96); }
}
@keyframes mascotShake {
  0%, 84%, 100% { transform: translateX(0); }
  87% { transform: translateX(-3%); }
  90% { transform: translateX(3%); }
  93% { transform: translateX(-2%); }
  96% { transform: translateX(1.5%); }
}
@keyframes mascotBounce {
  0% { transform: scale(1) translateY(0); }
  26% { transform: scale(1.06, 0.94) translateY(1.5%); }
  58% { transform: scale(0.96, 1.05) translateY(-7%); }
  100% { transform: scale(1) translateY(0); }
}
@keyframes mascotHop {
  0% { transform: scale(1) translateY(0); }
  22% { transform: scale(1.08, 0.91) translateY(2%); }
  52% { transform: scale(0.94, 1.08) translateY(-10%); }
  78% { transform: scale(1.03, 0.97) translateY(1%); }
  100% { transform: scale(1) translateY(0); }
}
@keyframes mascotWiggle {
  0%, 100% { transform: rotate(0deg); }
  22% { transform: rotate(-7deg); }
  46% { transform: rotate(7deg); }
  70% { transform: rotate(-4deg); }
  88% { transform: rotate(3deg); }
}
@keyframes mascotWake {
  0% { transform: scale(1); }
  42% { transform: scale(1.05, 0.95); }
  100% { transform: scale(1); }
}
@keyframes mascotSonar {
  0% { transform: scale(0.72); opacity: 0.58; }
  100% { transform: scale(1.34); opacity: 0; }
}
@keyframes mascotEq {
  0%, 100% { transform: scaleY(0.35); }
  50% { transform: scaleY(1); }
}
@keyframes mascotSparkle {
  0%, 100% { transform: scale(0.68) rotate(0deg); opacity: 0.38; }
  50% { transform: scale(1.16) rotate(18deg); opacity: 1; }
}
@keyframes mascotFloatZ {
  0% { transform: translate(0, 5px) scale(0.75); opacity: 0; }
  24% { opacity: 0.88; }
  82% { opacity: 0.66; }
  100% { transform: translate(11px, -19px) scale(1.1); opacity: 0; }
}
@keyframes mascotOrbit {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}
@keyframes mascotScan {
  0%, 100% { transform: translateY(-11px); opacity: 0.22; }
  50% { transform: translateY(11px); opacity: 0.95; }
}
@keyframes mascotHeart {
  0% { transform: translateY(6px) scale(0.65); opacity: 0; }
  25% { opacity: 0.95; }
  85% { opacity: 0.72; }
  100% { transform: translateY(-18px) scale(1.08); opacity: 0; }
}
@keyframes mascotConfetti {
  0% { transform: translate(0, 0) scale(0.45) rotate(0deg); opacity: 0; }
  18% { opacity: 1; }
  86% { opacity: 0.9; }
  100% { transform: translate(var(--dx, 10px), var(--dy, -18px)) scale(1) rotate(150deg); opacity: 0; }
}
@keyframes mascotQuestion {
  0%, 100% { transform: translateY(0) rotate(-7deg); }
  50% { transform: translateY(-5px) rotate(8deg); }
}
@keyframes mascotSuccessRing {
  0% { transform: scale(0.76); opacity: 0.62; }
  100% { transform: scale(1.28); opacity: 0; }
}
@keyframes mascotShimmer {
  0% { background-position: -180% 0; }
  100% { background-position: 180% 0; }
}
@media (prefers-reduced-motion: reduce) {
  .mascot-motion-safe { animation: none !important; }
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

function adjustHex(hex, percent) {
  if (typeof hex !== "string" || !/^#([0-9a-fA-F]{6})$/.test(hex)) return hex;
  const num = parseInt(hex.slice(1), 16);
  const clampChannel = (value) => Math.max(0, Math.min(255, Math.round(value)));
  const r = clampChannel(((num >> 16) & 255) + (255 * percent) / 100);
  const g = clampChannel(((num >> 8) & 255) + (255 * percent) / 100);
  const b = clampChannel((num & 255) + (255 * percent) / 100);
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}

function roundSvg(value) {
  return Number(value.toFixed(2));
}

function animationForState(state) {
  const infinite = { timing: "ease-in-out", iteration: "infinite" };
  if (state === "speaking") return { ...infinite, name: "mascotSpeak", duration: 1.15 };
  if (state === "sleeping") return { ...infinite, name: "mascotSleep", duration: 4.2 };
  if (state === "listening") return { ...infinite, name: "mascotListen", duration: 3.4 };
  if (state === "confused") return { ...infinite, name: "mascotConfused", duration: 3.2 };
  if (state === "celebrating") return { ...infinite, name: "mascotCelebrate", duration: 1.2 };
  if (state === "error") return { ...infinite, name: "mascotShake", duration: 3.4 };
  return { ...infinite, name: "mascotFloat", duration: 4.4 };
}

function clickAnimationForState(state) {
  if (state === "alert" || state === "error" || state === "confused") {
    return { name: "mascotWiggle", duration: 0.55, timing: "ease-in-out", iteration: 1 };
  }
  if (state === "happy" || state === "celebrating" || state === "success") {
    return { name: "mascotHop", duration: 0.68, timing: "cubic-bezier(0.34, 1.56, 0.64, 1)", iteration: 1 };
  }
  if (state === "sleeping") return { name: "mascotWake", duration: 0.45, timing: "ease-out", iteration: 1 };
  return { name: "mascotBounce", duration: 0.65, timing: "cubic-bezier(0.34, 1.56, 0.64, 1)", iteration: 1 };
}

function EyeLayer({
  side,
  point,
  config,
  state,
  accent,
  pupilRef,
  isBlinking,
}) {
  const style = config.style || "classic";
  const size = config.size || 11;
  const width = size;
  const height = size * (style === "kawaii" ? 1.28 : 1.12);
  const tilt = (config.tilt || 0) * (side === "left" ? 1 : -1);
  const pupilRadius = Math.max(1.35, width * 0.22);
  const isWide = state === "listening" || state === "alert";
  const isConfused = state === "confused";
  const rx =
    width * (isWide ? 0.56 : isConfused && side === "right" ? 0.43 : 0.5);
  const ry =
    height *
    (isWide
      ? 0.58
      : state === "searching"
        ? 0.38
        : isConfused && side === "right"
          ? 0.42
          : 0.5);
  const happy =
    state === "happy" || state === "success" || state === "celebrating";
  const sleeping = state === "sleeping";
  const error = state === "error";
  const love = state === "love";
  const symbolic = happy || sleeping || error || love;
  const blinkScale = isBlinking && !symbolic ? 0.08 : 1;
  const eyeStroke = adjustHex(accent, -38);
  const pupilColor = style === "cyber" ? accent : "#111827";

  return (
    <g transform={`translate(${point.x} ${point.y}) rotate(${tilt})`}>
      <g
        style={{
          transform: `scaleY(${blinkScale})`,
          transformBox: "fill-box",
          transformOrigin: "center",
          transition: "transform 90ms ease",
        }}
      >
        {happy && (
          <path
            d={`M ${-rx} 1 Q 0 ${-ry * 0.92} ${rx} 1`}
            fill="none"
            stroke={pupilColor}
            strokeWidth="2.3"
            strokeLinecap="round"
          />
        )}
        {sleeping && (
          <path
            d={`M ${-rx} 0 Q 0 ${ry * 0.5} ${rx} 0`}
            fill="none"
            stroke={pupilColor}
            strokeWidth="2.1"
            strokeLinecap="round"
          />
        )}
        {error && (
          <g stroke="#ef4444" strokeWidth="2.3" strokeLinecap="round">
            <path
              d={`M ${-rx * 0.65} ${-ry * 0.65} L ${rx * 0.65} ${ry * 0.65}`}
            />
            <path
              d={`M ${rx * 0.65} ${-ry * 0.65} L ${-rx * 0.65} ${ry * 0.65}`}
            />
          </g>
        )}
        {love && (
          <path
            d="M0 4.6C-5.7 0.3-7-2.1-5.1-4.4c1.4-1.7 4-1.2 5.1 0.7 1.1-1.9 3.7-2.4 5.1-0.7C7-2.1 5.7 0.3 0 4.6Z"
            fill={accent}
            stroke={adjustHex(accent, -20)}
            strokeWidth="0.7"
          />
        )}

        {!symbolic && style === "classic" && (
          <>
            <ellipse
              rx={rx}
              ry={ry}
              fill="white"
              stroke={eyeStroke}
              strokeWidth="0.65"
              opacity="0.98"
            />
            <g ref={pupilRef} transform="translate(0 0)">
              <circle r={pupilRadius} fill={pupilColor} />
              <circle
                cx={-pupilRadius * 0.28}
                cy={-pupilRadius * 0.32}
                r={pupilRadius * 0.28}
                fill="white"
                opacity="0.92"
              />
            </g>
          </>
        )}

        {!symbolic && style === "dots" && (
          <g ref={pupilRef} transform="translate(0 0)">
            <circle r={Math.max(2.2, width * 0.34)} fill={pupilColor} />
            <circle
              cx={-width * 0.1}
              cy={-width * 0.12}
              r={Math.max(0.7, width * 0.09)}
              fill="white"
              opacity="0.86"
            />
          </g>
        )}

        {!symbolic && style === "kawaii" && (
          <g ref={pupilRef} transform="translate(0 0)">
            <ellipse rx={rx * 0.82} ry={ry * 0.95} fill="#111827" />
            <circle
              cx={-rx * 0.28}
              cy={-ry * 0.36}
              r={Math.max(0.9, width * 0.12)}
              fill="white"
            />
            <circle
              cx={rx * 0.18}
              cy={ry * 0.16}
              r={Math.max(0.45, width * 0.06)}
              fill="white"
              opacity="0.72"
            />
          </g>
        )}

        {!symbolic && style === "cyber" && (
          <>
            <rect
              x={-rx}
              y={-ry * 0.72}
              width={rx * 2}
              height={ry * 1.44}
              rx={ry * 0.58}
              fill="#020617"
              stroke={accent}
              strokeWidth="0.85"
            />
            <path
              d={`M ${-rx * 0.72} 0 H ${rx * 0.72}`}
              stroke={accent}
              strokeWidth="0.55"
              opacity="0.55"
            />
            <g ref={pupilRef} transform="translate(0 0)">
              <rect
                x={-pupilRadius * 0.52}
                y={-pupilRadius * 0.52}
                width={pupilRadius * 1.04}
                height={pupilRadius * 1.04}
                rx="0.8"
                fill={accent}
              />
            </g>
          </>
        )}
      </g>
    </g>
  );
}

function StateEffectsBehind({ state, accent }) {
  if (state === "listening") {
    return (
      <g fill="none" stroke="#38bdf8" strokeWidth="1.2" opacity="0.75">
        <circle
          cx="50"
          cy="50"
          r="39"
          className="mascot-motion-safe"
          style={{
            transformOrigin: "50px 50px",
            animation: "mascotSonar 2.2s ease-out infinite",
          }}
        />
        <circle
          cx="50"
          cy="50"
          r="39"
          className="mascot-motion-safe"
          style={{
            transformOrigin: "50px 50px",
            animation: "mascotSonar 2.2s ease-out infinite 1.1s",
          }}
        />
      </g>
    );
  }

  if (state === "alert") {
    return (
      <circle
        cx="50"
        cy="50"
        r="40"
        fill="none"
        stroke="#f59e0b"
        strokeWidth="1.4"
        opacity="0.62"
        className="mascot-motion-safe"
        style={{
          transformOrigin: "50px 50px",
          animation: "mascotSonar 1.9s ease-out infinite",
        }}
      />
    );
  }

  if (state === "success") {
    return (
      <circle
        cx="50"
        cy="50"
        r="39"
        fill="none"
        stroke="#34d399"
        strokeWidth="1.5"
        className="mascot-motion-safe"
        style={{
          transformOrigin: "50px 50px",
          animation: "mascotSuccessRing 1.9s ease-out infinite",
        }}
      />
    );
  }

  if (state === "cyber") {
    return (
      <g opacity="0.72">
        <path
          d="M13 29V17a4 4 0 0 1 4-4h12"
          fill="none"
          stroke={accent}
          strokeWidth="1.7"
          strokeLinecap="round"
        />
        <path
          d="M87 71v12a4 4 0 0 1-4 4H71"
          fill="none"
          stroke={accent}
          strokeWidth="1.7"
          strokeLinecap="round"
        />
      </g>
    );
  }

  return null;
}

function StateEffectsFront({ state, accent, audioLevel }) {
  const level = clamp(audioLevel ?? 0.45, 0, 1);

  if (state === "thinking") {
    return (
      <g fill={accent}>
        <circle cx="78" cy="26" r="3.2" opacity="0.92" />
        <circle cx="86" cy="18" r="2.25" opacity="0.68" />
        <circle cx="92" cy="11" r="1.45" opacity="0.46" />
      </g>
    );
  }

  if (state === "speaking") {
    const heights = [
      7 + level * 7,
      10 + level * 12,
      6 + level * 8,
      8 + level * 10,
    ];
    return (
      <g transform="translate(78 68)">
        {heights.map((height, index) => (
          <rect
            key={`speaking-bar-${height}`}
            x={index * 4.1}
            y={-height / 2}
            width="2.4"
            height={height}
            rx="1.2"
            fill={index % 2 ? "#38bdf8" : accent}
            className="mascot-motion-safe"
            style={{
              transformBox: "fill-box",
              transformOrigin: "center",
              animation: `mascotEq ${0.58 + index * 0.08}s ease-in-out infinite ${index * 0.07}s`,
            }}
          />
        ))}
      </g>
    );
  }

  if (state === "loading") {
    return (
      <g
        className="mascot-motion-safe"
        style={{
          transformOrigin: "50px 50px",
          animation: "mascotOrbit 1.35s linear infinite",
        }}
      >
        {[0, 1, 2, 3, 4, 5].map((index) => {
          const angle = (index / 6) * Math.PI * 2;
          return (
            <circle
              key={`orbit-dot-${angle}`}
              cx={roundSvg(50 + Math.cos(angle) * 39)}
              cy={roundSvg(50 + Math.sin(angle) * 39)}
              r={1.8 + index * 0.18}
              fill={accent}
              opacity={0.28 + index * 0.1}
            />
          );
        })}
      </g>
    );
  }

  if (state === "sleeping") {
    return (
      <g fill="#94a3b8" fontFamily="ui-monospace, monospace" fontWeight="800">
        <text
          x="77"
          y="27"
          fontSize="8"
          className="mascot-motion-safe"
          style={{ animation: "mascotFloatZ 2.8s ease-in-out infinite" }}
        >
          Z
        </text>
        <text
          x="86"
          y="20"
          fontSize="6"
          className="mascot-motion-safe"
          style={{ animation: "mascotFloatZ 2.8s ease-in-out infinite 0.6s" }}
        >
          Z
        </text>
        <text
          x="92"
          y="14"
          fontSize="4.5"
          className="mascot-motion-safe"
          style={{ animation: "mascotFloatZ 2.8s ease-in-out infinite 1.2s" }}
        >
          Z
        </text>
      </g>
    );
  }

  if (state === "error") {
    return (
      <g>
        <circle cx="80" cy="25" r="8" fill="#ef4444" />
        <path
          d="M80 20v6"
          stroke="white"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
        <circle cx="80" cy="29" r="1.15" fill="white" />
      </g>
    );
  }

  if (state === "alert") {
    return (
      <g>
        <path
          d="M81 16 91 33H71Z"
          fill="#f59e0b"
          stroke="#fffbeb"
          strokeWidth="1"
          strokeLinejoin="round"
        />
        <path
          d="M81 23v5"
          stroke="#78350f"
          strokeWidth="1.9"
          strokeLinecap="round"
        />
        <circle cx="81" cy="30.4" r="0.9" fill="#78350f" />
      </g>
    );
  }

  if (state === "happy") {
    return (
      <g fill={accent}>
        <path
          d="M18 27l1.7 4.1 4.1 1.7-4.1 1.7L18 38.6l-1.7-4.1-4.1-1.7 4.1-1.7Z"
          className="mascot-motion-safe"
          style={{
            transformBox: "fill-box",
            transformOrigin: "center",
            animation: "mascotSparkle 1.8s ease-in-out infinite",
          }}
        />
        <path
          d="M84 19l1.25 3 3 1.25-3 1.25L84 27.5l-1.25-3-3-1.25 3-1.25Z"
          className="mascot-motion-safe"
          style={{
            transformBox: "fill-box",
            transformOrigin: "center",
            animation: "mascotSparkle 1.8s ease-in-out infinite 0.45s",
          }}
        />
      </g>
    );
  }

  if (state === "confused") {
    return (
      <text
        x="80"
        y="28"
        fontSize="13"
        fontWeight="800"
        fill={accent}
        className="mascot-motion-safe"
        style={{ animation: "mascotQuestion 1.9s ease-in-out infinite" }}
      >
        ?
      </text>
    );
  }

  if (state === "searching") {
    return (
      <g>
        <circle
          cx="80"
          cy="69"
          r="7"
          fill="none"
          stroke={accent}
          strokeWidth="2.1"
        />
        <path
          d="M85.3 74.3 91 80"
          stroke={accent}
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <circle cx="77" cy="66" r="1.2" fill={accent} opacity="0.8" />
      </g>
    );
  }

  if (state === "coding") {
    return (
      <g
        fill="none"
        stroke={accent}
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M77 23 72 27l5 4" />
        <path d="M89 23l5 4-5 4" />
        <path d="M84 22l-3 10" opacity="0.72" />
      </g>
    );
  }

  if (state === "celebrating") {
    const pieces = [
      { x: 21, y: 28, color: "#f472b6", dx: "-14px", dy: "-20px" },
      { x: 78, y: 24, color: "#38bdf8", dx: "14px", dy: "-22px" },
      { x: 28, y: 17, color: "#facc15", dx: "-10px", dy: "-16px" },
      { x: 86, y: 39, color: "#34d399", dx: "13px", dy: "-14px" },
    ];
    return (
      <g>
        {pieces.map((piece, index) => (
          <rect
            key={`confetti-${piece.x}-${piece.y}`}
            x={piece.x}
            y={piece.y}
            width="3.4"
            height="5"
            rx="0.8"
            fill={piece.color}
            className="mascot-motion-safe"
            style={{
              "--dx": piece.dx,
              "--dy": piece.dy,
              transformBox: "fill-box",
              transformOrigin: "center",
              animation: `mascotConfetti 1.7s ease-out infinite ${index * 0.18}s`,
            }}
          />
        ))}
      </g>
    );
  }

  if (state === "love") {
    return (
      <g fill={accent}>
        <path
          d="M19 29c-3.2-2.4-3.9-4.2-2.8-5.7 0.8-1 2.2-0.7 2.8 0.4 0.6-1.1 2-1.4 2.8-0.4 1.1 1.5 0.4 3.3-2.8 5.7Z"
          className="mascot-motion-safe"
          style={{ animation: "mascotHeart 2.4s ease-in-out infinite" }}
        />
        <path
          d="M84 22c-2.7-2-3.3-3.6-2.4-4.9 0.7-0.9 1.9-0.6 2.4 0.4 0.5-1 1.7-1.3 2.4-0.4 0.9 1.3 0.3 2.9-2.4 4.9Z"
          className="mascot-motion-safe"
          style={{ animation: "mascotHeart 2.4s ease-in-out infinite 0.7s" }}
        />
      </g>
    );
  }

  if (state === "cyber") {
    return (
      <g>
        <rect
          x="17"
          y="47"
          width="66"
          height="2.2"
          rx="1.1"
          fill={accent}
          opacity="0.64"
          className="mascot-motion-safe"
          style={{
            transformBox: "fill-box",
            transformOrigin: "center",
            animation: "mascotScan 2.1s ease-in-out infinite",
          }}
        />
        <path
          d="M16 78h12M72 78h12"
          stroke={accent}
          strokeWidth="1.6"
          strokeLinecap="round"
          opacity="0.7"
        />
      </g>
    );
  }

  return null;
}

export function BrandAvatar({
  src = "/brand/mascot-mark.svg",
  rig: rigInput,
  state = "idle",
  size = 96,
  audioLevel = 0.45,
  trackMouse = true,
  interactive = true,
  className = "",
  onClick,
  ariaLabel = "Living brand mascot",
}) {
  const rig = mergeRig(rigInput);
  const uid = useId().replace(/:/g, "");
  const rootRef = useRef(null);
  const tiltRef = useRef(null);
  const leftPupilRef = useRef(null);
  const rightPupilRef = useRef(null);
  const clickTimerRef = useRef(null);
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

  const eyeConfig = rig.eyes;
  const accent = rig.accent || "#6d5df6";
  const trackingStrength = clamp(rig.physics.tracking ?? 1, 0, 2);
  const floatSpeed = clamp(rig.physics.floatSpeed ?? 1, 0.35, 2.5);
  const blinkRate = clamp(rig.physics.blinkRate ?? 1, 0.2, 3);

  useEffect(() => {
    injectKeyframesOnce();
  }, []);

  useEffect(() => {
    const tick = (now) => {
      const smooth = smoothRef.current;
      let targetLeftX = 0;
      let targetLeftY = 0;
      let targetRightX = 0;
      let targetRightY = 0;
      let targetShiftX = 0;
      let targetShiftY = 0;
      let targetTiltX = 0;
      let targetTiltY = 0;

      if (!engine.reducedMotion) {
        if (state === "thinking") {
          const wave = Math.sin(now / 720) * 1.65;
          const lift = -1.2 - Math.abs(Math.cos(now / 1440)) * 0.75;
          targetLeftX = wave;
          targetLeftY = lift;
          targetRightX = wave;
          targetRightY = lift;
        } else if (state === "loading") {
          const scan = Math.sin(now / 360) * 1.9;
          targetLeftX = scan;
          targetRightX = scan;
        } else if (state === "searching") {
          const scanX = Math.cos(now / 520) * 1.8;
          const scanY = Math.sin(now / 1040) * 1.05;
          targetLeftX = scanX;
          targetLeftY = scanY;
          targetRightX = scanX;
          targetRightY = scanY;
        } else if (state === "coding") {
          const readX = Math.sin(now / 420) * 1.45;
          targetLeftX = readX;
          targetLeftY = 0.65;
          targetRightX = readX;
          targetRightY = 0.65;
        }

        if (
          trackMouse &&
          trackingStrength > 0 &&
          rootRef.current &&
          engine.active
        ) {
          const rect = rootRef.current.getBoundingClientRect();
          if (rect.width > 0 && rect.height > 0) {
            const computeEye = (point) => {
              const eyeX = rect.left + (point.x / 100) * rect.width;
              const eyeY = rect.top + (point.y / 100) * rect.height;
              const dx = engine.x - eyeX;
              const dy = engine.y - eyeY;
              const distance = Math.hypot(dx, dy);
              const angle = Math.atan2(dy, dx);
              const strength = Math.min(1, distance / 220) * trackingStrength;
              return {
                x: Math.cos(angle) * 2.05 * strength,
                y: Math.sin(angle) * 2.2 * strength,
              };
            };

            const left = computeEye(eyeConfig.left);
            const right = computeEye(eyeConfig.right);
            const blend =
              state === "thinking" || state === "loading" ? 0.34 : 1;
            targetLeftX = targetLeftX * (1 - blend) + left.x * blend;
            targetLeftY = targetLeftY * (1 - blend) + left.y * blend;
            targetRightX = targetRightX * (1 - blend) + right.x * blend;
            targetRightY = targetRightY * (1 - blend) + right.y * blend;

            const normalizedX = clamp(
              (engine.x - (rect.left + rect.width / 2)) / 480,
              -1,
              1,
            );
            const normalizedY = clamp(
              (engine.y - (rect.top + rect.height / 2)) / 480,
              -1,
              1,
            );
            const tiltMultiplier =
              state === "listening" ? 8 : state === "sleeping" ? 2.2 : 5.2;
            targetShiftX = normalizedX * 3.6 * trackingStrength;
            targetShiftY = normalizedY * 3.1 * trackingStrength;
            targetTiltY = normalizedX * tiltMultiplier * trackingStrength;
            targetTiltX = -normalizedY * tiltMultiplier * trackingStrength;
          }
        }
      }

      const eyeLerp = 0.15;
      const bodyLerp = 0.085;
      smooth.leftX += (targetLeftX - smooth.leftX) * eyeLerp;
      smooth.leftY += (targetLeftY - smooth.leftY) * eyeLerp;
      smooth.rightX += (targetRightX - smooth.rightX) * eyeLerp;
      smooth.rightY += (targetRightY - smooth.rightY) * eyeLerp;
      smooth.shiftX += (targetShiftX - smooth.shiftX) * bodyLerp;
      smooth.shiftY += (targetShiftY - smooth.shiftY) * bodyLerp;
      smooth.tiltX += (targetTiltX - smooth.tiltX) * bodyLerp;
      smooth.tiltY += (targetTiltY - smooth.tiltY) * bodyLerp;

      if (tiltRef.current) {
        tiltRef.current.style.transform = `translate3d(${smooth.shiftX.toFixed(2)}px, ${smooth.shiftY.toFixed(2)}px, 0) rotateX(${smooth.tiltX.toFixed(2)}deg) rotateY(${smooth.tiltY.toFixed(2)}deg)`;
      }
      if (leftPupilRef.current) {
        leftPupilRef.current.setAttribute(
          "transform",
          `translate(${smooth.leftX.toFixed(2)} ${smooth.leftY.toFixed(2)})`,
        );
      }
      if (rightPupilRef.current) {
        rightPupilRef.current.setAttribute(
          "transform",
          `translate(${smooth.rightX.toFixed(2)} ${smooth.rightY.toFixed(2)})`,
        );
      }
    };

    return subscribeEngine(tick);
  }, [eyeConfig.left, eyeConfig.right, state, trackMouse, trackingStrength]);

  useEffect(() => {
    const noBlinkStates = [
      "sleeping",
      "happy",
      "success",
      "error",
      "love",
      "celebrating",
    ];
    if (noBlinkStates.includes(state)) {
      setIsBlinking(false);
      return undefined;
    }

    let firstTimer;
    let secondTimer;
    let thirdTimer;
    let fourthTimer;

    const schedule = () => {
      const baseDelay = (state === "speaking" ? 2200 : 3100) / blinkRate;
      const delay = baseDelay + Math.random() * 2100;
      firstTimer = setTimeout(() => {
        setIsBlinking(true);
        secondTimer = setTimeout(() => {
          setIsBlinking(false);
          if (Math.random() < 0.22) {
            thirdTimer = setTimeout(() => {
              setIsBlinking(true);
              fourthTimer = setTimeout(() => {
                setIsBlinking(false);
                schedule();
              }, 112);
            }, 132);
          } else {
            schedule();
          }
        }, 124);
      }, delay);
    };

    schedule();
    return () => {
      clearTimeout(firstTimer);
      clearTimeout(secondTimer);
      clearTimeout(thirdTimer);
      clearTimeout(fourthTimer);
    };
  }, [blinkRate, state]);

  const handleClick = useCallback(
    (event) => {
      if (onClick) onClick(event);
      if (!interactive) return;
      setClickActive(true);
      if (clickTimerRef.current) clearTimeout(clickTimerRef.current);
      clickTimerRef.current = setTimeout(
        () => setClickActive(false),
        state === "sleeping" ? 1000 : 690,
      );
    },
    [interactive, onClick, state],
  );

  const accessibilityProps = interactive
    ? {}
    : { role: "img", "aria-label": ariaLabel };

  useEffect(() => {
    return () => {
      if (clickTimerRef.current) clearTimeout(clickTimerRef.current);
    };
  }, []);

  const bodyAnimation = clickActive
    ? clickAnimationForState(state)
    : animationForState(state);
  const maskedGlow = ["thinking", "loading", "cyber"].includes(state);
  const maskImage = `url("${src}")`;
  const effectColor = state === "cyber" ? "#22d3ee" : accent;

  return (
    <div
      ref={rootRef}
      className={`relative inline-flex select-none ${className}`}
      style={{ width: size, height: size, perspective: "800px" }}
      {...accessibilityProps}
    >
      <div ref={tiltRef} className="absolute inset-0 will-change-transform">
        <div
          className="mascot-motion-safe absolute inset-0"
          style={{
            animationName: bodyAnimation.name,
            animationDuration: `${clickActive ? bodyAnimation.duration : bodyAnimation.duration / floatSpeed}s`,
            animationTimingFunction: bodyAnimation.timing,
            animationIterationCount: bodyAnimation.iteration,
            transformStyle: "preserve-3d",
          }}
        >
          <img
            src={src}
            alt=""
            draggable="false"
            className="absolute inset-0 h-full w-full object-contain"
            style={{ filter: state === "error" ? "saturate(0.88)" : undefined }}
          />

          {maskedGlow && (
            <div
              aria-hidden="true"
              className="absolute inset-0"
              style={{
                backgroundImage: `linear-gradient(110deg, transparent 24%, ${effectColor}66 43%, #ffffffaa 50%, ${effectColor}66 57%, transparent 76%)`,
                backgroundSize: "220% 100%",
                animation:
                  state === "cyber"
                    ? "mascotShimmer 1.65s linear infinite"
                    : "mascotShimmer 2.7s linear infinite",
                WebkitMaskImage: maskImage,
                maskImage,
                WebkitMaskPosition: "center",
                maskPosition: "center",
                WebkitMaskRepeat: "no-repeat",
                maskRepeat: "no-repeat",
                WebkitMaskSize: "contain",
                maskSize: "contain",
                mixBlendMode: "screen",
                opacity: state === "thinking" ? 0.42 : 0.58,
                pointerEvents: "none",
              }}
            />
          )}

          <svg
            viewBox="0 0 100 100"
            className="absolute inset-0 h-full w-full overflow-visible"
            aria-hidden="true"
          >
            <defs>
              <filter
                id={`mascotGlow_${uid}`}
                x="-50%"
                y="-50%"
                width="200%"
                height="200%"
              >
                <feGaussianBlur stdDeviation="1.5" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>
            <StateEffectsBehind state={state} accent={accent} />
            <EyeLayer
              side="left"
              point={eyeConfig.left}
              config={eyeConfig}
              state={state}
              accent={accent}
              pupilRef={leftPupilRef}
              isBlinking={isBlinking}
            />
            <EyeLayer
              side="right"
              point={eyeConfig.right}
              config={eyeConfig}
              state={state}
              accent={accent}
              pupilRef={rightPupilRef}
              isBlinking={isBlinking}
            />
            <StateEffectsFront
              state={state}
              accent={accent}
              audioLevel={audioLevel}
            />
          </svg>
        </div>
      </div>
      {interactive && (
        <button
          type="button"
          aria-label={`${ariaLabel} interaction`}
          className="absolute inset-0 z-10 cursor-pointer rounded-[28%] border-0 bg-transparent p-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300/80"
          onClick={handleClick}
        />
      )}
    </div>
  );
}

export default BrandAvatar;
