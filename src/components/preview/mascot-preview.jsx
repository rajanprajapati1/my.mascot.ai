"use client";

import {
  Check,
  ClipboardPaste,
  Copy,
  Crosshair,
  Heart,
  RotateCcw,
  Star,
  Upload,
} from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import {
  animationForState,
  BrandAvatar,
} from "@/components/mascot/brand-avatar";
import { clamp, MASCOT_STATES } from "@/components/mascot/mascot-config";
import { exportMascotSvg } from "@/lib/mascot-export";
import {
  analyzeImage,
  mascotColorMatrix,
  sanitizeSvg,
  tintSvg,
} from "@/lib/mascot-image";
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
const exampleColor = "#1476bc";
const repositoryUrl = "https://github.com/rajanprajapati1/my.mascot.ai";

function setRippleOrigin(event) {
  const link = event.currentTarget;
  link.dataset.pointer = event.pointerType;
  if (event.pointerType !== "mouse") return;
  const bounds = link.getBoundingClientRect();
  link.style.setProperty("--ripple-x", `${event.clientX - bounds.left}px`);
  link.style.setProperty("--ripple-y", `${event.clientY - bounds.top}px`);
}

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

function EyePositioner({ src, eyes, onMove, artworkFilter }) {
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
      <img
        src={src}
        alt=""
        draggable={false}
        style={{ filter: artworkFilter }}
      />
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

const originalMatrix = mascotColorMatrix(null);

function ArtworkTint({ id, color }) {
  const matrixRef = useRef(null);
  const values = useRef(originalMatrix);

  useEffect(() => {
    const matrix = matrixRef.current;
    const target = mascotColorMatrix(color);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      values.current = target;
      matrix.setAttribute("values", target.join(" "));
      return;
    }

    const from = values.current;
    const started = performance.now();
    let frame;
    function blend(now) {
      const progress = Math.min(1, (now - started) / 160);
      const eased = 1 - (1 - progress) ** 3;
      values.current = from.map(
        (value, index) => value + (target[index] - value) * eased,
      );
      matrix.setAttribute("values", values.current.join(" "));
      if (progress < 1) frame = requestAnimationFrame(blend);
    }
    frame = requestAnimationFrame(blend);
    return () => cancelAnimationFrame(frame);
  }, [color]);

  return (
    <svg aria-hidden="true" className={styles.filterDefs} width="0" height="0">
      <defs>
        <filter
          id={id}
          x="-5%"
          y="-5%"
          width="110%"
          height="110%"
          colorInterpolationFilters="sRGB"
        >
          <feColorMatrix ref={matrixRef} values={originalMatrix.join(" ")} />
        </filter>
      </defs>
    </svg>
  );
}

function CopyMarkupDialog({ markup, onClose }) {
  const dialogRef = useRef(null);
  const textRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog.showModal();
    textRef.current.select();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-label="Copy SVG markup"
      className={styles.copyDialog}
      onClose={onClose}
    >
      <label>
        Copy SVG markup
        <textarea ref={textRef} rows={8} readOnly value={markup} />
      </label>
      <form method="dialog">
        <button type="submit" className={styles.secondary}>
          Close
        </button>
      </form>
    </dialog>
  );
}

export function MascotPreview() {
  const [asset, setAsset] = useState(example);
  const [eyes, setEyes] = useState(example.eyes);
  const [positioning, setPositioning] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [pasting, setPasting] = useState(false);
  const [copyNotice, setCopyNotice] = useState("");
  const [exampleSource, setExampleSource] = useState("");
  const [color, setColor] = useState(null);
  const [copiedState, setCopiedState] = useState(null);
  const [manualCopy, setManualCopy] = useState("");
  const filterId = useId();
  const artworkFilter = `url(#${filterId})`;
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

  useEffect(() => {
    const controller = new AbortController();
    async function loadExample() {
      try {
        const response = await fetch(example.src, {
          signal: controller.signal,
        });
        if (response.ok) setExampleSource(sanitizeSvg(await response.text()));
      } catch {
        if (!controller.signal.aborted)
          setError("The example SVG couldn’t be loaded.");
      }
    }
    void loadExample();
    return () => controller.abort();
  }, []);

  const source = asset.source ?? exampleSource;
  async function importSvg(name, readSource) {
    const version = ++uploadVersion.current;
    setUploading(true);
    setError("");
    setCopyNotice("");
    setCopiedState(null);
    let pendingUrl;

    try {
      const artwork = sanitizeSvg(await readSource());
      pendingUrl = URL.createObjectURL(
        new Blob([artwork], { type: "image/svg+xml" }),
      );
      const analysis = await analyzeImage(pendingUrl);
      if (version !== uploadVersion.current) return;

      setAsset({ name, src: pendingUrl, source: artwork });
      pendingUrl = undefined;
      setEyes(initialEyes(analysis));
      setColor(null);
      setPositioning(false);
      setPasting(false);
    } catch (cause) {
      if (version === uploadVersion.current) {
        setError(cause.message || "This SVG couldn’t be opened.");
      }
    } finally {
      if (pendingUrl) URL.revokeObjectURL(pendingUrl);
      if (version === uploadVersion.current) setUploading(false);
    }
  }

  function upload(file) {
    if (!file) return;
    void importSvg(file.name, () => {
      if (file.type !== "image/svg+xml" && !/\.svg$/i.test(file.name)) {
        throw new Error("Choose an SVG file.");
      }
      return file.text();
    });
  }

  async function copySvg(animation, tile) {
    setError("");
    setCopyNotice("");
    setCopiedState(null);

    let markup;
    try {
      const artwork = color ? tintSvg(source, color) : source;
      markup = animation
        ? exportMascotSvg({
            source: artwork,
            overlay: tile.querySelector("[data-mascot-overlay]"),
            state: animation.id,
            label: animation.label,
            motion: animationForState(animation.id),
          })
        : artwork;
    } catch (cause) {
      setError(cause.message || "Couldn’t prepare the SVG.");
      return;
    }

    try {
      await navigator.clipboard.writeText(markup);
      setCopyNotice(
        animation ? `${animation.label} animation copied` : "SVG copied",
      );
      setCopiedState(animation?.id ?? null);
    } catch {
      setManualCopy(markup);
    }
  }

  function reset() {
    uploadVersion.current += 1;
    setAsset(example);
    setEyes(example.eyes);
    setPositioning(false);
    setPasting(false);
    setUploading(false);
    setError("");
    setColor(null);
    setCopyNotice("");
    setCopiedState(null);
  }

  function moveEye(side, x, y) {
    setEyes((current) => ({
      ...current,
      [side]: { x: clamp(x, 2, 98), y: clamp(y, 2, 98) },
    }));
  }

  const rig = { accent: color ?? exampleColor, eyes };

  return (
    <main className={styles.page}>
      <header className={styles.credit}>
        <a
          className={`${styles.creditLink} ${styles.authorLink}`}
          href={repositoryUrl}
          target="_blank"
          rel="noopener noreferrer"
          onPointerEnter={setRippleOrigin}
        >
          <span>
            Made by <strong>Rajan</strong> with love
          </span>
          <Heart className={styles.heart} aria-hidden="true" />
        </a>
        <a
          className={`${styles.creditLink} ${styles.starLink}`}
          href={repositoryUrl}
          target="_blank"
          rel="noopener noreferrer"
          onPointerEnter={setRippleOrigin}
        >
          <Star aria-hidden="true" />
          <span>Star on GitHub</span>
        </a>
      </header>
      <ArtworkTint id={filterId} color={color} />
      {manualCopy && (
        <CopyMarkupDialog
          markup={manualCopy}
          onClose={() => setManualCopy("")}
        />
      )}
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
              <EyePositioner
                src={asset.src}
                eyes={eyes}
                onMove={moveEye}
                artworkFilter={artworkFilter}
              />
              <p className={styles.hint}>
                Drag the eyes or move them with the arrow keys.
              </p>
            </>
          ) : (
            !pasting && (
              <p className={styles.hint}>
                Drop an SVG into the grid, or copy an animation from any tile.
              </p>
            )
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

          {pasting ? (
            <form
              className={styles.pasteForm}
              onSubmit={(event) => {
                event.preventDefault();
                const markup = new FormData(event.currentTarget).get("svg");
                void importSvg("pasted.svg", () => markup.trim());
              }}
            >
              <label>
                SVG markup
                <textarea name="svg" placeholder="<svg …>" required rows={3} />
              </label>
              <div className={styles.actions}>
                <button
                  type="submit"
                  className={styles.upload}
                  disabled={uploading}
                >
                  Import SVG
                </button>
                <button
                  type="button"
                  className={styles.secondary}
                  onClick={() => {
                    setPasting(false);
                    setError("");
                  }}
                >
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <>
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
                  className={styles.secondary}
                  onClick={() => {
                    setPositioning(false);
                    setPasting(true);
                    setError("");
                    setCopyNotice("");
                  }}
                >
                  <ClipboardPaste aria-hidden="true" />
                  Paste SVG
                </button>
                <button
                  type="button"
                  className={styles.secondary}
                  onClick={() => void copySvg()}
                  disabled={!source || uploading}
                  title="Copy the artwork as SVG markup"
                >
                  <Copy aria-hidden="true" />
                  Copy artwork
                </button>
              </div>
              <div className={styles.actions}>
                <label className={styles.colorPicker}>
                  <input
                    type="color"
                    value={color ?? exampleColor}
                    disabled={!source || uploading}
                    onChange={(event) => {
                      setColor(event.currentTarget.value);
                      setCopyNotice("");
                      setCopiedState(null);
                    }}
                  />
                  Mascot color
                </label>
                <button
                  type="button"
                  onClick={() => setPositioning((current) => !current)}
                  className={styles.secondary}
                >
                  <Crosshair aria-hidden="true" />
                  {positioning ? "Done" : "Position eyes"}
                </button>
                {color && (
                  <button
                    type="button"
                    className={styles.reset}
                    onClick={() => {
                      setColor(null);
                      setCopyNotice("");
                      setCopiedState(null);
                    }}
                  >
                    Original color
                  </button>
                )}
              </div>
            </>
          )}

          <div className={styles.file}>
            {error ? (
              <p role="alert">{error}</p>
            ) : (
              <output title={asset.name}>
                {uploading ? "Opening SVG…" : copyNotice || asset.name}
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
            <button
              type="button"
              className={styles.copyAnimation}
              disabled={!source || uploading}
              aria-label={`Copy ${label} animated SVG`}
              title={copiedState === id ? "Copied" : "Copy animated SVG"}
              onClick={(event) =>
                void copySvg({ id, label }, event.currentTarget.parentElement)
              }
            >
              {copiedState === id ? (
                <Check aria-hidden="true" />
              ) : (
                <Copy aria-hidden="true" />
              )}
            </button>
            <div className={styles.avatar}>
              <BrandAvatar
                src={asset.src}
                artworkFilter={artworkFilter}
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
