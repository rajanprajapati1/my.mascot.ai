"use client";

import { Move } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { BrandAvatar } from "@/components/mascot/brand-avatar";
import { clamp } from "@/components/mascot/mascot-config";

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
      className="absolute z-20 flex size-7 -translate-x-1/2 -translate-y-1/2 cursor-grab items-center justify-center rounded-full border-2 text-[9px] font-black shadow-[0_8px_22px_rgba(54,43,92,0.2)] outline-none ring-4 ring-white/45 backdrop-blur transition hover:scale-110 active:cursor-grabbing active:scale-95"
      style={{
        left: `${point.x}%`,
        top: `${point.y}%`,
        backgroundColor: "rgba(255,255,255,0.88)",
        borderColor: accent,
        color: accent,
        touchAction: "none",
      }}
      onPointerDown={(event) => onPointerDown(side, event)}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
    >
      {side === "left" ? "L" : "R"}
      <Move className="absolute -bottom-1 -right-1 size-3.5 rounded-full bg-white p-0.5 text-[#17151f] shadow-sm" />
    </button>
  );
}

export function EyeRigBoard({ src, rig, onRigChange, symmetryLock, state }) {
  const boardRef = useRef(null);
  const dragSideRef = useRef(null);
  const [boardSize, setBoardSize] = useState(420);

  useEffect(() => {
    const element = boardRef.current;
    if (!element) return undefined;

    const updateSize = () =>
      setBoardSize(
        Math.max(260, Math.round(element.getBoundingClientRect().width)),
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
    <div className="space-y-4">
      <div
        ref={boardRef}
        className="grid-paper relative mx-auto aspect-square w-full max-w-[560px] overflow-visible rounded-[1.8rem] border border-[#17151f]/8 bg-[#f8f6ff] shadow-inner"
      >
        <div className="absolute inset-0 rounded-[1.8rem] bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.78),transparent_58%)]" />
        <div className="pointer-events-none absolute inset-x-0 top-1/2 h-px bg-[#6750f5]/12" />
        <div className="pointer-events-none absolute inset-y-0 left-1/2 w-px bg-[#6750f5]/12" />
        <div className="pointer-events-none absolute inset-[8%] rounded-[1.4rem] border border-dashed border-[#6750f5]/12" />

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

      <div className="flex flex-wrap items-center justify-center gap-2 text-xs font-bold text-[#777183]">
        <span className="rounded-full border border-[#17151f]/8 bg-white px-3 py-1.5 font-mono shadow-sm">
          L {rig.eyes.left.x}, {rig.eyes.left.y}
        </span>
        <span className="rounded-full border border-[#17151f]/8 bg-white px-3 py-1.5 font-mono shadow-sm">
          R {rig.eyes.right.x}, {rig.eyes.right.y}
        </span>
        <span className="rounded-full border border-[#6750f5]/14 bg-[#f0edff] px-3 py-1.5 font-mono text-[#6750f5]">
          normalized 0–100
        </span>
      </div>
    </div>
  );
}
