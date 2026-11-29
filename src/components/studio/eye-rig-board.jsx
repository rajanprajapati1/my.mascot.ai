"use client";

import { Move } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { BrandAvatar } from "@/components/mascot/brand-avatar";
import { clamp } from "@/components/mascot/mascot-config";
import { cn } from "@/lib/utils";

function RigHandle({
  side,
  point,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  accent,
}) {
  return (
    <button
      type="button"
      aria-label={`Drag ${side} eye`}
      className="absolute z-20 flex size-9 -translate-x-1/2 -translate-y-1/2 cursor-grab items-center justify-center rounded-full border-2 border-white text-[10px] font-bold text-white shadow-lg shadow-slate-950/30 outline-none ring-4 ring-slate-950/10 transition active:cursor-grabbing"
      style={{
        left: `${point.x}%`,
        top: `${point.y}%`,
        backgroundColor: accent,
        touchAction: "none",
      }}
      onPointerDown={(event) => onPointerDown(side, event)}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
    >
      {side === "left" ? "L" : "R"}
      <Move className="absolute -bottom-1 -right-1 size-3 rounded-full bg-white p-0.5 text-slate-900" />
    </button>
  );
}

export function EyeRigBoard({ src, rig, onRigChange, symmetryLock, state }) {
  const boardRef = useRef(null);
  const dragSideRef = useRef(null);
  const [boardSize, setBoardSize] = useState(360);

  useEffect(() => {
    const element = boardRef.current;
    if (!element) return undefined;

    const updateSize = () =>
      setBoardSize(
        Math.max(240, Math.round(element.getBoundingClientRect().width)),
      );
    updateSize();

    if (typeof ResizeObserver === "undefined") return undefined;
    const observer = new ResizeObserver(updateSize);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const updateFromPointer = (event) => {
    const side = dragSideRef.current;
    const board = boardRef.current;
    if (!side || !board) return;

    const rect = board.getBoundingClientRect();
    const x = clamp(((event.clientX - rect.left) / rect.width) * 100, 8, 92);
    const y = clamp(((event.clientY - rect.top) / rect.height) * 100, 8, 92);

    const next = {
      ...rig,
      eyes: {
        ...rig.eyes,
        [side]: { x: Number(x.toFixed(1)), y: Number(y.toFixed(1)) },
      },
    };

    if (symmetryLock) {
      const mirroredSide = side === "left" ? "right" : "left";
      next.eyes[mirroredSide] = {
        x: Number((100 - x).toFixed(1)),
        y: Number(y.toFixed(1)),
      };
    }

    const spacing = Math.abs(next.eyes.right.x - next.eyes.left.x);
    next.eyes.spacing = Number(spacing.toFixed(1));
    onRigChange(next);
  };

  const handlePointerDown = (side, event) => {
    event.preventDefault();
    event.stopPropagation();
    dragSideRef.current = side;
    event.currentTarget.setPointerCapture?.(event.pointerId);
    updateFromPointer(event);
  };

  const handlePointerMove = (event) => {
    if (!dragSideRef.current) return;
    event.preventDefault();
    updateFromPointer(event);
  };

  const handlePointerUp = (event) => {
    dragSideRef.current = null;
    event.currentTarget.releasePointerCapture?.(event.pointerId);
  };

  return (
    <div className="space-y-3">
      <div
        ref={boardRef}
        className={cn(
          "relative mx-auto aspect-square w-full max-w-[430px] overflow-visible rounded-[1.7rem] border border-slate-700/80",
          "bg-[radial-gradient(circle_at_center,rgba(99,102,241,0.13),transparent_48%),linear-gradient(rgba(148,163,184,0.09)_1px,transparent_1px),linear-gradient(90deg,rgba(148,163,184,0.09)_1px,transparent_1px)] bg-[size:auto,10%_10%,10%_10%]",
        )}
      >
        <div className="pointer-events-none absolute inset-x-0 top-1/2 h-px bg-cyan-300/20" />
        <div className="pointer-events-none absolute inset-y-0 left-1/2 w-px bg-cyan-300/20" />
        <div className="absolute inset-0">
          <BrandAvatar
            src={src}
            rig={rig}
            state={state}
            size={boardSize}
            trackMouse
            interactive={false}
            ariaLabel="Mascot rig preview"
          />
        </div>

        <RigHandle
          side="left"
          point={rig.eyes.left}
          accent={rig.accent}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
        />
        <RigHandle
          side="right"
          point={rig.eyes.right}
          accent={rig.accent}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
        />
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2 text-xs text-slate-400">
        <span className="rounded-full bg-slate-800 px-2.5 py-1 font-mono">
          L {rig.eyes.left.x}, {rig.eyes.left.y}
        </span>
        <span className="rounded-full bg-slate-800 px-2.5 py-1 font-mono">
          R {rig.eyes.right.x}, {rig.eyes.right.y}
        </span>
        <span className="rounded-full bg-slate-800 px-2.5 py-1 font-mono">
          normalized 0–100
        </span>
      </div>
    </div>
  );
}
