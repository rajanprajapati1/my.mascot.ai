"use client";

import {
  ArrowLeft,
  Check,
  Copy,
  Download,
  FileImage,
  Loader2,
  Moon,
  RefreshCcw,
  Sun,
  Wand2,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";

import { BrandAvatar } from "@/components/mascot/brand-avatar";
import {
  clamp,
  DEFAULT_RIG,
  EYE_STYLES,
  MASCOT_STATES,
} from "@/components/mascot/mascot-config";
import { EyeRigBoard } from "@/components/studio/eye-rig-board";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { analyzeImage, formatBytes, sanitizeSvg } from "@/lib/mascot-image";
import { cn } from "@/lib/utils";

const DEFAULT_SRC = "/brand/mascot-mark.svg";
const acceptedTypes = new Set([
  "image/svg+xml",
  "image/png",
  "image/jpeg",
  "image/webp",
]);

function round(value) {
  return Number(value.toFixed(1));
}

function cloneDefaultRig() {
  return JSON.parse(JSON.stringify(DEFAULT_RIG));
}

function StudioPanel({ title, description, action, children, className }) {
  return (
    <section
      className={cn(
        "rounded-[1.5rem] border border-[#17151f]/8 bg-white shadow-[0_14px_42px_rgba(54,43,92,0.06)]",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-4 border-b border-[#17151f]/7 px-5 py-4">
        <div>
          <h2 className="text-sm font-extrabold tracking-[-0.01em] text-[#17151f]">
            {title}
          </h2>
          {description && (
            <p className="mt-1 text-xs font-medium leading-5 text-[#8b8496]">
              {description}
            </p>
          )}
        </div>
        {action}
      </div>
      <div className="p-5">{children}</div>
    </section>
  );
}

function ControlSlider({
  label,
  value,
  min,
  max,
  step,
  onChange,
  format = (next) => next,
}) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <Label className="text-xs font-bold text-[#555061]">{label}</Label>
        <span className="rounded-full bg-[#f2efeb] px-2 py-0.5 font-mono text-[11px] font-bold text-[#777183]">
          {format(value)}
        </span>
      </div>
      <Slider
        value={[value]}
        min={min}
        max={max}
        step={step}
        onValueChange={([next]) => onChange(next)}
      />
    </div>
  );
}

export function RiggingStudio() {
  const fileInputRef = useRef(null);
  const objectUrlRef = useRef(null);
  const toastTimerRef = useRef(null);
  const [asset, setAsset] = useState({
    src: DEFAULT_SRC,
    name: "mascot-mark.svg",
    type: "image/svg+xml",
    size: 1208,
    width: 200,
    height: 200,
    custom: false,
  });
  const [analysis, setAnalysis] = useState(null);
  const [rig, setRig] = useState(cloneDefaultRig);
  const [selectedState, setSelectedState] = useState("idle");
  const [symmetryLock, setSymmetryLock] = useState(true);
  const [previewDark, setPreviewDark] = useState(false);
  const [previewSize, setPreviewSize] = useState(132);
  const [audioLevel, setAudioLevel] = useState(0.62);
  const [trackMouse, setTrackMouse] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [autoPlacing, setAutoPlacing] = useState(false);
  const [copied, setCopied] = useState(null);
  const [toast, setToast] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    return () => {
      if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const showToast = (message) => {
    setToast(message);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(""), 2400);
  };

  const replaceObjectUrl = (url) => {
    if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
    objectUrlRef.current = url;
  };

  const updateEyes = (patch) => {
    setRig((current) => ({
      ...current,
      eyes: {
        ...current.eyes,
        ...patch,
      },
    }));
  };

  const updatePhysics = (patch) => {
    setRig((current) => ({
      ...current,
      physics: {
        ...current.physics,
        ...patch,
      },
    }));
  };

  const updateSpacing = (spacing) => {
    setRig((current) => {
      const centerX = (current.eyes.left.x + current.eyes.right.x) / 2;
      const half = spacing / 2;
      return {
        ...current,
        eyes: {
          ...current.eyes,
          spacing,
          left: {
            ...current.eyes.left,
            x: round(clamp(centerX - half, 8, 92)),
          },
          right: {
            ...current.eyes.right,
            x: round(clamp(centerX + half, 8, 92)),
          },
        },
      };
    });
  };

  const processFile = async (file) => {
    if (!file) return;
    const extension = file.name.split(".").pop()?.toLowerCase();
    const looksSupported =
      acceptedTypes.has(file.type) ||
      ["svg", "png", "jpg", "jpeg", "webp"].includes(extension);
    if (!looksSupported) {
      setError("Upload an SVG, PNG, JPG, or WebP image.");
      return;
    }

    setProcessing(true);
    setError("");

    try {
      let blob = file;
      if (file.type === "image/svg+xml" || extension === "svg") {
        const source = await file.text();
        const sanitized = sanitizeSvg(source);
        blob = new Blob([sanitized], { type: "image/svg+xml" });
      }

      const url = URL.createObjectURL(blob);
      replaceObjectUrl(url);
      const result = await analyzeImage(url).catch(() => null);

      setAsset({
        src: url,
        name: file.name,
        type: file.type || `image/${extension}`,
        size: file.size,
        width: result?.width || 0,
        height: result?.height || 0,
        custom: true,
      });
      setAnalysis(result);

      if (result?.dominantColor) {
        setRig((current) => ({ ...current, accent: result.dominantColor }));
      }

      showToast("Logo prepared. Drag the eye handles into place.");
    } catch (uploadError) {
      setError(uploadError.message || "This file could not be prepared.");
    } finally {
      setProcessing(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleDrop = (event) => {
    event.preventDefault();
    processFile(event.dataTransfer.files?.[0]);
  };

  const resetAsset = () => {
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }
    setAsset({
      src: DEFAULT_SRC,
      name: "mascot-mark.svg",
      type: "image/svg+xml",
      size: 1208,
      width: 200,
      height: 200,
      custom: false,
    });
    setAnalysis(null);
    setRig(cloneDefaultRig());
    setError("");
    showToast("Studio reset to the sample mascot.");
  };

  const autoPlaceEyes = async () => {
    setAutoPlacing(true);
    setError("");
    try {
      const result =
        analysis || (await analyzeImage(asset.src).catch(() => null));
      setAnalysis(result);

      const centerX = clamp(result?.centroid?.x ?? 50, 30, 70);
      const centerY = clamp((result?.centroid?.y ?? 50) - 7, 24, 70);
      const spacing = clamp(rig.eyes.spacing || 26, 16, 42);

      setRig((current) => ({
        ...current,
        eyes: {
          ...current.eyes,
          spacing,
          left: { x: round(centerX - spacing / 2), y: round(centerY) },
          right: { x: round(centerX + spacing / 2), y: round(centerY) },
        },
      }));
      showToast(
        result?.centroid
          ? "Eyes auto-placed from visual density."
          : "Eyes placed with the default symmetric rig.",
      );
    } finally {
      setAutoPlacing(false);
    }
  };

  const configJson = useMemo(() => JSON.stringify(rig, null, 2), [rig]);
  const reactSnippet = useMemo(
    () => `import { BrandAvatar } from "@/components/mascot/brand-avatar";

const rig = ${JSON.stringify(rig, null, 2)};

export function AiMascot({ state, audioLevel }) {
  return (
    <BrandAvatar
      src="/logo.svg"
      rig={rig}
      state={state}
      audioLevel={audioLevel}
      size={48}
      trackMouse
    />
  );
}`,
    [rig],
  );

  const copyText = async (kind, text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(kind);
      showToast(kind === "json" ? "Rig JSON copied." : "React snippet copied.");
      setTimeout(() => setCopied(null), 1800);
    } catch {
      setError("Clipboard access was blocked by the browser.");
    }
  };

  const downloadConfig = () => {
    const blob = new Blob([configJson], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "mascot-rig.json";
    link.click();
    URL.revokeObjectURL(url);
    showToast("mascot-rig.json downloaded.");
  };

  return (
    <div className="min-h-screen bg-[#f6f4f1] text-[#17151f]">
      <header className="sticky top-0 z-40 border-b border-[#17151f]/8 bg-white/86 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-[1500px] items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <Button
              asChild
              variant="ghost"
              size="icon"
              className="rounded-full text-[#777183] hover:bg-[#f0edff] hover:text-[#6750f5]"
            >
              <Link href="/" aria-label="Back to landing page">
                <ArrowLeft />
              </Link>
            </Button>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-extrabold tracking-[-0.02em]">
                  Mascot Studio
                </h1>
                <Badge
                  variant="outline"
                  className="rounded-full border-[#6750f5]/20 bg-[#f0edff] text-[#6750f5]"
                >
                  beta
                </Badge>
              </div>
              <p className="text-xs font-semibold text-[#9a93a5]">
                Upload → rig → preview → export
              </p>
            </div>
          </div>

          <div className="hidden items-center rounded-full border border-[#17151f]/8 bg-[#faf9f7] p-1 text-xs font-bold text-[#8b8496] lg:flex">
            {["Asset", "Rig", "Preview", "Export"].map((step, index) => (
              <span key={step} className="flex items-center">
                <span
                  className={cn(
                    "rounded-full px-3 py-1.5",
                    index === 1 && "bg-white text-[#6750f5] shadow-sm",
                  )}
                >
                  {step}
                </span>
                {index < 3 && <span className="text-[#d2cadf]">→</span>}
              </span>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              className="hidden rounded-full border-[#17151f]/10 bg-white font-bold text-[#555061] hover:bg-[#faf9f7] sm:inline-flex"
              onClick={resetAsset}
            >
              <RefreshCcw /> Reset
            </Button>
            <Button
              className="rounded-full bg-[#6750f5] font-bold text-white hover:bg-[#5843cf]"
              onClick={() => copyText("react", reactSnippet)}
            >
              {copied === "react" ? <Check /> : <Copy />}
              <span className="hidden sm:inline">Copy React</span>
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto grid max-w-[1500px] grid-cols-12 gap-5 px-4 py-5 sm:px-6 lg:py-6">
        <aside className="col-span-12 space-y-5 xl:col-span-3">
          <StudioPanel
            title="Logo asset"
            description="Prepared locally in your browser."
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".svg,.png,.jpg,.jpeg,.webp,image/svg+xml,image/png,image/jpeg,image/webp"
              className="hidden"
              onChange={(event) => processFile(event.target.files?.[0])}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              onDrop={handleDrop}
              onDragOver={(event) => event.preventDefault()}
              className="group flex w-full flex-col items-center justify-center rounded-[1.25rem] border border-dashed border-[#6750f5]/25 bg-[#f8f6ff] px-4 py-6 text-center transition hover:border-[#6750f5]/50 hover:bg-[#f0edff]"
            >
              {processing ? (
                <Loader2 className="mb-3 size-7 animate-spin text-[#6750f5]" />
              ) : (
                <FileImage className="mb-3 size-7 text-[#6750f5] transition group-hover:scale-110" />
              )}
              <span className="text-sm font-extrabold">
                Drop logo or browse
              </span>
              <span className="mt-1 text-xs font-medium text-[#8b8496]">
                SVG, PNG, JPG, WebP
              </span>
            </button>

            {error && (
              <div className="mt-3 rounded-2xl border border-[#ef476f]/20 bg-[#fff0f3] px-3 py-2 text-sm font-semibold text-[#b4234d]">
                {error}
              </div>
            )}

            <div className="mt-4 flex items-center gap-3 rounded-[1.25rem] border border-[#17151f]/8 bg-[#faf9f7] p-3">
              <div className="flex size-14 shrink-0 items-center justify-center rounded-2xl border border-[#17151f]/6 bg-white p-1.5 shadow-sm">
                {/* biome-ignore lint/performance/noImgElement: uploaded object URLs cannot be optimized statically */}
                <img
                  src={asset.src}
                  alt="Uploaded logo preview"
                  className="max-h-full max-w-full object-contain"
                />
              </div>
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-extrabold">
                  {asset.name}
                </div>
                <div className="mt-1 flex flex-wrap gap-1.5 text-[11px] font-semibold text-[#8b8496]">
                  <span>{formatBytes(asset.size)}</span>
                  {asset.width > 0 && (
                    <span>
                      • {asset.width}×{asset.height}
                    </span>
                  )}
                  <span>• {asset.custom ? "custom" : "sample"}</span>
                </div>
              </div>
            </div>

            <Button
              className="mt-4 w-full rounded-full bg-[#17151f] font-bold text-white hover:bg-[#332c42]"
              onClick={autoPlaceEyes}
              disabled={autoPlacing}
            >
              {autoPlacing ? <Loader2 className="animate-spin" /> : <Wand2 />}
              Auto-place eyes
            </Button>
          </StudioPanel>

          <StudioPanel
            title="Eye rig"
            description="Normalized positions from 0 to 100."
          >
            <div className="mb-5 grid grid-cols-2 gap-2">
              {EYE_STYLES.map((style) => (
                <button
                  key={style.id}
                  type="button"
                  onClick={() => updateEyes({ style: style.id })}
                  className={cn(
                    "rounded-2xl border px-3 py-2.5 text-sm font-bold transition",
                    rig.eyes.style === style.id
                      ? "border-[#6750f5]/30 bg-[#f0edff] text-[#5843cf]"
                      : "border-[#17151f]/8 bg-[#faf9f7] text-[#777183] hover:border-[#6750f5]/20 hover:text-[#17151f]",
                  )}
                >
                  {style.label}
                </button>
              ))}
            </div>

            <div className="space-y-5">
              <ControlSlider
                label="Eye size"
                value={rig.eyes.size}
                min={5}
                max={20}
                step={0.5}
                onChange={(value) => updateEyes({ size: value })}
              />
              <ControlSlider
                label="Eye spacing"
                value={rig.eyes.spacing}
                min={12}
                max={48}
                step={0.5}
                onChange={updateSpacing}
              />
              <ControlSlider
                label="Eye tilt"
                value={rig.eyes.tilt}
                min={-18}
                max={18}
                step={1}
                onChange={(value) => updateEyes({ tilt: value })}
                format={(value) => `${value}°`}
              />
            </div>

            <div className="mt-5 grid grid-cols-[52px_1fr] items-center gap-3">
              <Label
                htmlFor="accent-color"
                className="text-xs font-bold text-[#555061]"
              >
                Accent
              </Label>
              <div className="flex gap-2">
                <Input
                  id="accent-color"
                  type="color"
                  value={rig.accent}
                  onChange={(event) =>
                    setRig((current) => ({
                      ...current,
                      accent: event.target.value,
                    }))
                  }
                  className="h-10 w-14 cursor-pointer rounded-xl p-1"
                />
                <Input
                  value={rig.accent}
                  onChange={(event) =>
                    setRig((current) => ({
                      ...current,
                      accent: event.target.value,
                    }))
                  }
                  className="h-10 rounded-xl font-mono"
                />
              </div>
            </div>
          </StudioPanel>

          <StudioPanel
            title="Motion feel"
            description="Subtle physics controls for the runtime."
          >
            <div className="space-y-5">
              <ControlSlider
                label="Float speed"
                value={rig.physics.floatSpeed}
                min={0.4}
                max={2}
                step={0.05}
                onChange={(value) => updatePhysics({ floatSpeed: value })}
                format={(value) => `${value}×`}
              />
              <ControlSlider
                label="Blink rate"
                value={rig.physics.blinkRate}
                min={0.35}
                max={2.4}
                step={0.05}
                onChange={(value) => updatePhysics({ blinkRate: value })}
                format={(value) => `${value}×`}
              />
              <ControlSlider
                label="Mouse tracking"
                value={rig.physics.tracking}
                min={0}
                max={1.6}
                step={0.05}
                onChange={(value) => updatePhysics({ tracking: value })}
                format={(value) => `${value}×`}
              />
            </div>
          </StudioPanel>
        </aside>

        <section className="col-span-12 space-y-5 lg:col-span-7 xl:col-span-6">
          <StudioPanel
            title="Rigging canvas"
            description="Drag the eye handles directly onto the logo."
            action={
              <div className="flex items-center gap-2 rounded-full border border-[#17151f]/8 bg-[#faf9f7] px-3 py-1.5">
                <Label
                  htmlFor="symmetry-lock"
                  className="text-xs font-bold text-[#555061]"
                >
                  Mirror
                </Label>
                <Switch
                  id="symmetry-lock"
                  checked={symmetryLock}
                  onCheckedChange={setSymmetryLock}
                />
              </div>
            }
            className="overflow-hidden"
          >
            <EyeRigBoard
              src={asset.src}
              rig={rig}
              onRigChange={setRig}
              symmetryLock={symmetryLock}
              state={selectedState}
            />
          </StudioPanel>

          <StudioPanel
            title="Product preview"
            description="Check the exact rig at practical interface sizes."
            action={
              <div className="flex items-center gap-2 rounded-full border border-[#17151f]/8 bg-[#faf9f7] px-3 py-1.5">
                <Sun className="size-3.5 text-[#9a93a5]" />
                <Switch
                  checked={previewDark}
                  onCheckedChange={setPreviewDark}
                  aria-label="Toggle preview background"
                />
                <Moon className="size-3.5 text-[#555061]" />
              </div>
            }
          >
            <div
              className={cn(
                "grid gap-6 rounded-[1.4rem] border p-5 transition-colors md:grid-cols-[1fr_210px]",
                previewDark
                  ? "border-[#17151f] bg-[#17151f] text-white"
                  : "border-[#17151f]/8 bg-[#faf9f7]",
              )}
            >
              <div className="flex min-h-64 flex-col items-center justify-center gap-5">
                <BrandAvatar
                  src={asset.src}
                  rig={rig}
                  state={selectedState}
                  size={previewSize}
                  trackMouse={trackMouse}
                  interactive
                  audioLevel={audioLevel}
                />
                <div
                  className={cn(
                    "rounded-full px-3 py-1 font-mono text-xs font-bold",
                    previewDark
                      ? "bg-white/8 text-white/58"
                      : "bg-white text-[#8b8496] shadow-sm",
                  )}
                >
                  size={previewSize} · state={selectedState}
                </div>
              </div>

              <div className="space-y-5 self-center">
                <ControlSlider
                  label="Preview size"
                  value={previewSize}
                  min={48}
                  max={220}
                  step={2}
                  onChange={setPreviewSize}
                  format={(value) => `${value}px`}
                />
                <ControlSlider
                  label="Audio level"
                  value={audioLevel}
                  min={0}
                  max={1}
                  step={0.01}
                  onChange={setAudioLevel}
                  format={(value) => `${Math.round(value * 100)}%`}
                />
                <div
                  className={cn(
                    "flex items-center justify-between gap-3 rounded-2xl border p-3",
                    previewDark
                      ? "border-white/10 bg-white/5"
                      : "border-[#17151f]/8 bg-white",
                  )}
                >
                  <Label
                    htmlFor="track-preview"
                    className={cn(
                      "text-xs font-bold",
                      previewDark ? "text-white/75" : "text-[#555061]",
                    )}
                  >
                    Track cursor
                  </Label>
                  <Switch
                    id="track-preview"
                    checked={trackMouse}
                    onCheckedChange={setTrackMouse}
                  />
                </div>
              </div>
            </div>
          </StudioPanel>
        </section>

        <aside className="col-span-12 space-y-5 lg:col-span-5 xl:col-span-3">
          <StudioPanel
            title="AI states"
            description="Preview each product moment."
          >
            <div className="grid grid-cols-2 gap-2">
              {MASCOT_STATES.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedState(item.id)}
                  className={cn(
                    "rounded-2xl border px-3 py-2.5 text-left transition",
                    selectedState === item.id
                      ? "border-[#6750f5]/30 bg-[#f0edff] text-[#5843cf]"
                      : "border-[#17151f]/8 bg-[#faf9f7] text-[#777183] hover:border-[#6750f5]/20 hover:text-[#17151f]",
                  )}
                >
                  <span className="block text-sm font-extrabold">
                    {item.label}
                  </span>
                  <span className="mt-0.5 block font-mono text-[10px] font-semibold opacity-70">
                    {item.id}
                  </span>
                </button>
              ))}
            </div>
          </StudioPanel>

          <StudioPanel
            title="Export rig"
            description="Copy into your app or save as a preset."
          >
            <Tabs defaultValue="react" className="w-full">
              <TabsList className="grid h-10 w-full grid-cols-2 rounded-full bg-[#f2efeb] p-1">
                <TabsTrigger value="react" className="rounded-full font-bold">
                  React
                </TabsTrigger>
                <TabsTrigger value="json" className="rounded-full font-bold">
                  JSON
                </TabsTrigger>
              </TabsList>
              <TabsContent value="react" className="space-y-3 pt-4">
                <Textarea
                  readOnly
                  value={reactSnippet}
                  className="min-h-64 resize-none rounded-2xl border-[#17151f]/8 bg-[#17151f] font-mono text-xs leading-5 text-[#d8d0ff]"
                />
                <Button
                  className="w-full rounded-full bg-[#6750f5] font-bold text-white hover:bg-[#5843cf]"
                  onClick={() => copyText("react", reactSnippet)}
                >
                  {copied === "react" ? <Check /> : <Copy />} Copy React snippet
                </Button>
              </TabsContent>
              <TabsContent value="json" className="space-y-3 pt-4">
                <Textarea
                  readOnly
                  value={configJson}
                  className="min-h-64 resize-none rounded-2xl border-[#17151f]/8 bg-[#17151f] font-mono text-xs leading-5 text-[#d8d0ff]"
                />
                <div className="grid grid-cols-2 gap-2">
                  <Button
                    className="rounded-full bg-[#6750f5] font-bold text-white hover:bg-[#5843cf]"
                    onClick={() => copyText("json", configJson)}
                  >
                    {copied === "json" ? <Check /> : <Copy />} Copy
                  </Button>
                  <Button
                    variant="outline"
                    className="rounded-full border-[#17151f]/10 bg-white font-bold"
                    onClick={downloadConfig}
                  >
                    <Download /> JSON
                  </Button>
                </div>
              </TabsContent>
            </Tabs>
            <p className="mt-4 rounded-2xl bg-[#f8f6ff] p-3 text-xs font-medium leading-5 text-[#777183]">
              Replace{" "}
              <code className="font-bold text-[#6750f5]">/logo.svg</code> with
              your production asset path. The normalized rig scales without
              re-rigging.
            </p>
          </StudioPanel>
        </aside>
      </main>

      {toast && (
        <div className="fixed bottom-5 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-full border border-[#17151f]/8 bg-white px-4 py-2 text-sm font-bold text-[#17151f] shadow-[0_18px_50px_rgba(54,43,92,0.18)]">
          <Check className="size-4 text-[#169b72]" />
          {toast}
        </div>
      )}
    </div>
  );
}
