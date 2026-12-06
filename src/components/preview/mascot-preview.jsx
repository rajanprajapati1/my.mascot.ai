"use client";

import { Crosshair, RotateCcw, Upload } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { BrandAvatar } from "@/components/mascot/brand-avatar";
import { clamp, MASCOT_STATES } from "@/components/mascot/mascot-config";
import { analyzeImage, sanitizeSvg } from "@/lib/mascot-image";
import styles from "./mascot-preview.module.css";

const example = {
  src: "/brand/example-mascot.svg",
  name: "example-mascot.svg",
  eyes: {
    left: { x: 29.5, y: 74 },
    right: { x: 70.5, y: 74 },
    size: 12.5,
  },
};

function initialEyes({ width, height, alphaBounds }) {
  const bounds = alphaBounds ?? { left: 0, right: 100, top: 0, bottom: 100 };
  const scaleX = width / Math.max(width, height);
  const scaleY = height / Math.max(width, height);
  const visibleWidth = (bounds.right - bounds.left) * scaleX;
  const visibleHeight = (bounds.bottom - bounds.top) * scaleY;
  const centerX = 50 + ((bounds.left + bounds.right) / 2 - 50) * scaleX;
  const centerY = 50 + ((bounds.top + bounds.bottom) / 2 - 50) * scaleY;
  const spacing = Math.max(6, visibleWidth * 0.17);

  return {
    left: { x: clamp(centerX - spacing, 2, 98), y: clamp(centerY, 2, 98) },
    right: { x: clamp(centerX + spacing, 2, 98), y: clamp(centerY, 2, 98) },
    size: clamp(Math.min(visibleWidth * 0.14, visibleHeight * 0.24), 4, 12.5),
  };
}

const arrowOffsets = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
};

function EyePositioner({ src, eyes, onMove }) {
  const boardRef = useRef(null);

  function drag(side, event) {
    const box = boardRef.current.getBoundingClientRect();
    onMove(
      side,
      ((event.clientX - box.left) / box.width) * 100,
      ((event.clientY - box.top) / box.height) * 100,
    );
  }

  return (
    <div className={styles.eyeBoard} ref={boardRef}>
      {/* biome-ignore lint/performance/noImgElement: a local SVG preview can use a temporary object URL */}
      <img src={src} alt="" draggable={false} />
      {["left", "right"].map((side) => {
        const { x, y } = eyes[side];
        return (
          <button
            key={side}
            type="button"
            className={styles.eyeHandle}
            aria-label={`Move ${side} eye`}
            style={{ left: `${x}%`, top: `${y}%` }}
            onPointerDown={(event) => {
              if (event.button === 0) {
                event.currentTarget.setPointerCapture(event.pointerId);
              }
            }}
            onPointerMove={(event) => {
              if (event.currentTarget.hasPointerCapture(event.pointerId)) {
                drag(side, event);
              }
            }}
            onKeyDown={(event) => {
              const direction = arrowOffsets[event.key];
              if (!direction) return;
              event.preventDefault();
              const step = event.shiftKey ? 5 : 1;
              onMove(side, x + direction[0] * step, y + direction[1] * step);
            }}
          >
            {side === "left" ? "L" : "R"}
          </button>
        );
      })}
    </div>
  );
}

export function MascotPreview() {
  const [asset, setAsset] = useState(example);
  const [eyes, setEyes] = useState(example.eyes);
  const [positioning, setPositioning] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const inputRef = useRef(null);
  const uploadVersion = useRef(0);
  const dragDepth = useRef(0);

  useEffect(
    () => () => {
      uploadVersion.current += 1;
    },
    [],
  );

  useEffect(() => {
    if (asset === example) return;
    return () => URL.revokeObjectURL(asset.src);
  }, [asset]);

  async function upload(file) {
    if (!file) return;
    const version = ++uploadVersion.current;
    setUploading(true);
    setError("");
    let pendingUrl;

    try {
      if (file.type !== "image/svg+xml" && !/\.svg$/i.test(file.name)) {
        throw new Error("Choose an SVG file.");
      }

      const source = sanitizeSvg(await file.text());
      pendingUrl = URL.createObjectURL(
        new Blob([source], { type: "image/svg+xml" }),
      );
      const analysis = await analyzeImage(pendingUrl);
      if (version !== uploadVersion.current) return;

      setAsset({ name: file.name, src: pendingUrl });
      pendingUrl = undefined;
      setEyes(initialEyes(analysis));
      setPositioning(false);
    } catch (cause) {
      if (version === uploadVersion.current) {
        setError(cause.message || "This SVG couldn’t be opened.");
      }
    } finally {
      if (pendingUrl) URL.revokeObjectURL(pendingUrl);
      if (version === uploadVersion.current) setUploading(false);
    }
  }

  function reset() {
    uploadVersion.current += 1;
    setAsset(example);
    setEyes(example.eyes);
    setPositioning(false);
    setUploading(false);
    setError("");
  }

  function moveEye(side, x, y) {
    setEyes((current) => ({
      ...current,
      [side]: { x: clamp(x, 2, 98), y: clamp(y, 2, 98) },
    }));
  }

  const rig = { accent: "#1476bc", eyes };

  return (
    <main className={styles.page}>
      <section
        aria-label="Mascot animation grid"
        className={styles.grid}
        onDragEnter={(event) => {
          if (!event.dataTransfer.types.includes("Files")) return;
          event.preventDefault();
          dragDepth.current += 1;
          setDragOver(true);
        }}
        onDragOver={(event) => {
          if (!event.dataTransfer.types.includes("Files")) return;
          event.preventDefault();
          event.dataTransfer.dropEffect = "copy";
        }}
        onDragLeave={() => {
          dragDepth.current = Math.max(0, dragDepth.current - 1);
          if (!dragDepth.current) setDragOver(false);
        }}
        onDrop={(event) => {
          event.preventDefault();
          dragDepth.current = 0;
          setDragOver(false);
          void upload(event.dataTransfer.files?.[0]);
        }}
      >
        <header className={styles.workbench} data-editing={positioning}>
          <h1 className={styles.brand}>
            {/* biome-ignore lint/performance/noImgElement: the small SVG is served directly */}
            <img src={example.src} width={46} height={46} alt="" />
            <span>
              mascot<span className={styles.brandSuffix}>.ai</span>
            </span>
          </h1>

          {positioning ? (
            <>
              <EyePositioner src={asset.src} eyes={eyes} onMove={moveEye} />
              <p className={styles.hint}>
                Drag the eyes or move them with the arrow keys.
              </p>
            </>
          ) : (
            <p className={styles.hint}>
              Drop an SVG into the grid to preview every animation.
            </p>
          )}

          <input
            ref={inputRef}
            type="file"
            accept=".svg,image/svg+xml"
            hidden
            onChange={(event) => {
              const file = event.currentTarget.files?.[0];
              event.currentTarget.value = "";
              void upload(file);
            }}
          />

          <div className={styles.actions}>
            <button
              type="button"
              className={styles.upload}
              onClick={() => inputRef.current?.click()}
            >
              <Upload aria-hidden="true" />
              Upload SVG
            </button>
            <button
              type="button"
              onClick={() => setPositioning((current) => !current)}
              className={styles.secondary}
            >
              <Crosshair aria-hidden="true" />
              {positioning ? "Done" : "Position eyes"}
            </button>
          </div>

          <div className={styles.file}>
            {error ? (
              <p role="alert">{error}</p>
            ) : (
              <output title={asset.name}>
                {uploading ? "Opening SVG…" : asset.name}
              </output>
            )}
            {asset !== example && (
              <button type="button" onClick={reset} className={styles.reset}>
                <RotateCcw aria-hidden="true" />
                Reset SVG
              </button>
            )}
          </div>
        </header>

        {MASCOT_STATES.map(({ id, label }) => (
          <article key={id} data-state={id} className={styles.tile}>
            <h2>{label}</h2>
            <div className={styles.avatar}>
              <BrandAvatar
                src={asset.src}
                rig={rig}
                state={id}
                size="var(--avatar-size)"
                trackMouse={id === "idle"}
                ariaLabel={`${label} mascot`}
              />
            </div>
          </article>
        ))}

        {dragOver && (
          <div className={styles.dropOverlay}>Drop to preview your SVG</div>
        )}
      </section>
    </main>
  );
}
