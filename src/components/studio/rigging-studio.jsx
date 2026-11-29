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
  Sparkles,
  Sun,
  Upload,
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
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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
  const [previewDark, setPreviewDark] = useState(true);
  const [previewSize, setPreviewSize] = useState(148);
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

  const updateRig = (nextRig) => setRig(nextRig);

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
    <div className="dark min-h-screen bg-slate-950 text-slate-100">
      <header className="sticky top-0 z-40 border-b border-slate-800 bg-slate-950/86 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-[1680px] items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <Button
              asChild
              variant="ghost"
              size="icon"
              className="text-slate-300 hover:bg-slate-800 hover:text-white"
            >
              <Link href="/" aria-label="Back to landing page">
                <ArrowLeft />
              </Link>
            </Button>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-semibold tracking-tight">
                  Mascot Studio
                </h1>
                <Badge
                  variant="outline"
                  className="border-indigo-400/30 bg-indigo-400/10 text-indigo-200"
                >
                  beta
                </Badge>
              </div>
              <p className="text-xs text-slate-500">
                Upload, rig, preview, export
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              className="hidden border-slate-700 bg-slate-900 text-slate-200 hover:bg-slate-800 hover:text-white sm:inline-flex"
              onClick={resetAsset}
            >
              <RefreshCcw /> Reset
            </Button>
            <Button
              className="bg-indigo-500 text-white hover:bg-indigo-400"
              onClick={() => copyText("react", reactSnippet)}
            >
              {copied === "react" ? <Check /> : <Copy />}
              <span className="hidden sm:inline">Copy React</span>
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto grid max-w-[1680px] gap-5 px-4 py-5 sm:px-6 lg:grid-cols-[360px_minmax(0,1fr)] lg:px-8 xl:grid-cols-[370px_minmax(0,1fr)_380px]">
        <div className="space-y-5">
          <Card className="border-slate-800 bg-slate-900/78 text-slate-100 shadow-none">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Upload className="size-4 text-indigo-300" /> Logo asset
              </CardTitle>
              <CardDescription className="text-slate-400">
                Client-side prep only. Your logo never leaves this browser.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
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
                className="flex w-full flex-col items-center justify-center rounded-2xl border border-dashed border-slate-700 bg-slate-950/60 px-4 py-7 text-center transition hover:border-indigo-400/60 hover:bg-indigo-400/5"
              >
                {processing ? (
                  <Loader2 className="mb-3 size-8 animate-spin text-indigo-300" />
                ) : (
                  <FileImage className="mb-3 size-8 text-indigo-300" />
                )}
                <span className="text-sm font-medium text-slate-200">
                  Drop your logo here or browse
                </span>
                <span className="mt-1 text-xs text-slate-500">
                  SVG is sanitized • PNG/JPG/WebP analyzed locally
                </span>
              </button>

              {error && (
                <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-200">
                  {error}
                </div>
              )}

              <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-3">
                <div className="flex items-center gap-3">
                  <div className="flex size-14 shrink-0 items-center justify-center rounded-xl bg-white/95 p-1.5">
                    <img
                      src={asset.src}
                      alt="Uploaded logo preview"
                      className="max-h-full max-w-full object-contain"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-medium text-slate-200">
                      {asset.name}
                    </div>
                    <div className="mt-1 flex flex-wrap gap-1.5 text-[11px] text-slate-500">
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
              </div>

              <div className="flex items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-slate-950/50 p-3">
                <div>
                  <Label htmlFor="symmetry-lock" className="text-slate-200">
                    Symmetry lock
                  </Label>
                  <p className="mt-1 text-xs text-slate-500">
                    Mirror one eye while dragging.
                  </p>
                </div>
                <Switch
                  id="symmetry-lock"
                  checked={symmetryLock}
                  onCheckedChange={setSymmetryLock}
                />
              </div>

              <Button
                className="w-full bg-cyan-500 text-slate-950 hover:bg-cyan-400"
                onClick={autoPlaceEyes}
                disabled={autoPlacing}
              >
                {autoPlacing ? <Loader2 className="animate-spin" /> : <Wand2 />}
                Auto-place eyes
              </Button>
            </CardContent>
          </Card>

          <Card className="border-slate-800 bg-slate-900/78 text-slate-100 shadow-none">
            <CardHeader>
              <CardTitle className="text-base">Eye rig</CardTitle>
              <CardDescription className="text-slate-400">
                All positions are normalized from 0 to 100.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div>
                <Label className="mb-3 text-slate-300">Eye pack</Label>
                <div className="grid grid-cols-2 gap-2">
                  {EYE_STYLES.map((style) => (
                    <button
                      key={style.id}
                      type="button"
                      onClick={() => updateEyes({ style: style.id })}
                      className={cn(
                        "rounded-xl border px-3 py-2 text-sm transition",
                        rig.eyes.style === style.id
                          ? "border-indigo-400 bg-indigo-400/12 text-white"
                          : "border-slate-800 bg-slate-950/50 text-slate-400 hover:border-slate-600 hover:text-slate-200",
                      )}
                    >
                      {style.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label>Eye size</Label>
                  <span className="font-mono text-xs text-slate-500">
                    {rig.eyes.size}
                  </span>
                </div>
                <Slider
                  value={[rig.eyes.size]}
                  min={5}
                  max={20}
                  step={0.5}
                  onValueChange={([value]) => updateEyes({ size: value })}
                />
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label>Eye spacing</Label>
                  <span className="font-mono text-xs text-slate-500">
                    {rig.eyes.spacing}
                  </span>
                </div>
                <Slider
                  value={[rig.eyes.spacing]}
                  min={12}
                  max={48}
                  step={0.5}
                  onValueChange={([value]) => updateSpacing(value)}
                />
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label>Eye tilt</Label>
                  <span className="font-mono text-xs text-slate-500">
                    {rig.eyes.tilt}°
                  </span>
                </div>
                <Slider
                  value={[rig.eyes.tilt]}
                  min={-18}
                  max={18}
                  step={1}
                  onValueChange={([value]) => updateEyes({ tilt: value })}
                />
              </div>

              <div className="grid grid-cols-[52px_1fr] items-center gap-3">
                <Label htmlFor="accent-color">Accent</Label>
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
                    className="h-9 w-14 cursor-pointer p-1"
                  />
                  <Input
                    value={rig.accent}
                    onChange={(event) =>
                      setRig((current) => ({
                        ...current,
                        accent: event.target.value,
                      }))
                    }
                    className="font-mono"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-slate-800 bg-slate-900/78 text-slate-100 shadow-none">
            <CardHeader>
              <CardTitle className="text-base">Motion physics</CardTitle>
              <CardDescription className="text-slate-400">
                Tune the feel without editing keyframes.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label>Float speed</Label>
                  <span className="font-mono text-xs text-slate-500">
                    {rig.physics.floatSpeed}×
                  </span>
                </div>
                <Slider
                  value={[rig.physics.floatSpeed]}
                  min={0.4}
                  max={2}
                  step={0.05}
                  onValueChange={([value]) =>
                    updatePhysics({ floatSpeed: value })
                  }
                />
              </div>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label>Blink rate</Label>
                  <span className="font-mono text-xs text-slate-500">
                    {rig.physics.blinkRate}×
                  </span>
                </div>
                <Slider
                  value={[rig.physics.blinkRate]}
                  min={0.35}
                  max={2.4}
                  step={0.05}
                  onValueChange={([value]) =>
                    updatePhysics({ blinkRate: value })
                  }
                />
              </div>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label>Mouse tracking</Label>
                  <span className="font-mono text-xs text-slate-500">
                    {rig.physics.tracking}×
                  </span>
                </div>
                <Slider
                  value={[rig.physics.tracking]}
                  min={0}
                  max={1.6}
                  step={0.05}
                  onValueChange={([value]) =>
                    updatePhysics({ tracking: value })
                  }
                />
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-5">
          <Card className="border-slate-800 bg-slate-900/78 text-slate-100 shadow-none">
            <CardHeader className="pb-0">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <CardTitle className="text-base">
                    Visual rigging canvas
                  </CardTitle>
                  <CardDescription className="text-slate-400">
                    Drag the L/R handles. Positions scale perfectly at every
                    rendered size.
                  </CardDescription>
                </div>
                <Badge
                  variant="outline"
                  className="w-fit border-cyan-400/30 bg-cyan-400/10 text-cyan-200"
                >
                  {selectedState}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="pt-2">
              <EyeRigBoard
                src={asset.src}
                rig={rig}
                onRigChange={updateRig}
                symmetryLock={symmetryLock}
                state={selectedState}
              />
            </CardContent>
          </Card>

          <Card className="overflow-hidden border-slate-800 bg-slate-900/78 text-slate-100 shadow-none">
            <CardHeader>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <CardTitle className="text-base">
                    Product-size preview
                  </CardTitle>
                  <CardDescription className="text-slate-400">
                    Verify the same rig at chat-avatar scale.
                  </CardDescription>
                </div>
                <div className="flex items-center gap-2">
                  <Sun className="size-4 text-slate-500" />
                  <Switch
                    checked={previewDark}
                    onCheckedChange={setPreviewDark}
                    aria-label="Toggle preview background"
                  />
                  <Moon className="size-4 text-slate-400" />
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div
                className={cn(
                  "grid gap-5 rounded-3xl border p-5 transition-colors md:grid-cols-[1fr_210px]",
                  previewDark
                    ? "border-slate-800 bg-slate-950"
                    : "border-slate-200 bg-slate-100 text-slate-900",
                )}
              >
                <div className="flex min-h-72 flex-col items-center justify-center gap-6">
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
                      "rounded-full px-3 py-1 font-mono text-xs",
                      previewDark
                        ? "bg-slate-900 text-slate-400"
                        : "bg-white text-slate-500",
                    )}
                  >
                    size={previewSize} state={selectedState}
                  </div>
                </div>

                <div className="space-y-5 self-center">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <Label className={previewDark ? "" : "text-slate-700"}>
                        Preview size
                      </Label>
                      <span className="font-mono text-xs text-slate-500">
                        {previewSize}px
                      </span>
                    </div>
                    <Slider
                      value={[previewSize]}
                      min={48}
                      max={220}
                      step={2}
                      onValueChange={([value]) => setPreviewSize(value)}
                    />
                  </div>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <Label className={previewDark ? "" : "text-slate-700"}>
                        Audio level
                      </Label>
                      <span className="font-mono text-xs text-slate-500">
                        {Math.round(audioLevel * 100)}%
                      </span>
                    </div>
                    <Slider
                      value={[audioLevel]}
                      min={0}
                      max={1}
                      step={0.01}
                      onValueChange={([value]) => setAudioLevel(value)}
                    />
                  </div>
                  <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-700/60 p-3">
                    <Label
                      htmlFor="track-preview"
                      className={previewDark ? "" : "text-slate-700"}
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
            </CardContent>
          </Card>
        </div>

        <div className="space-y-5 lg:col-span-2 xl:col-span-1">
          <Card className="border-slate-800 bg-slate-900/78 text-slate-100 shadow-none">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Sparkles className="size-4 text-fuchsia-300" /> AI states
              </CardTitle>
              <CardDescription className="text-slate-400">
                Test every product moment against the current rig.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 xl:grid-cols-2">
                {MASCOT_STATES.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedState(item.id)}
                    className={cn(
                      "rounded-xl border px-3 py-2 text-left transition",
                      selectedState === item.id
                        ? "border-indigo-400 bg-indigo-400/12 text-white"
                        : "border-slate-800 bg-slate-950/50 text-slate-400 hover:border-slate-600 hover:text-slate-200",
                    )}
                  >
                    <span className="block text-sm font-medium">
                      {item.label}
                    </span>
                    <span className="mt-0.5 block font-mono text-[10px] text-slate-500">
                      {item.id}
                    </span>
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="border-slate-800 bg-slate-900/78 text-slate-100 shadow-none">
            <CardHeader>
              <CardTitle className="text-base">Export</CardTitle>
              <CardDescription className="text-slate-400">
                Copy the rig into your app, or save it as JSON for a team
                preset.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="react" className="w-full">
                <TabsList className="grid w-full grid-cols-2 bg-slate-950">
                  <TabsTrigger value="react">React</TabsTrigger>
                  <TabsTrigger value="json">JSON</TabsTrigger>
                </TabsList>
                <TabsContent value="react" className="space-y-3 pt-3">
                  <Textarea
                    readOnly
                    value={reactSnippet}
                    className="min-h-72 resize-none border-slate-800 bg-slate-950 font-mono text-xs leading-5 text-slate-300"
                  />
                  <Button
                    className="w-full bg-indigo-500 text-white hover:bg-indigo-400"
                    onClick={() => copyText("react", reactSnippet)}
                  >
                    {copied === "react" ? <Check /> : <Copy />} Copy React
                    snippet
                  </Button>
                </TabsContent>
                <TabsContent value="json" className="space-y-3 pt-3">
                  <Textarea
                    readOnly
                    value={configJson}
                    className="min-h-72 resize-none border-slate-800 bg-slate-950 font-mono text-xs leading-5 text-slate-300"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <Button
                      className="bg-indigo-500 text-white hover:bg-indigo-400"
                      onClick={() => copyText("json", configJson)}
                    >
                      {copied === "json" ? <Check /> : <Copy />} Copy
                    </Button>
                    <Button
                      variant="outline"
                      className="border-slate-700 bg-slate-900 text-slate-200 hover:bg-slate-800 hover:text-white"
                      onClick={downloadConfig}
                    >
                      <Download /> JSON
                    </Button>
                  </div>
                </TabsContent>
              </Tabs>
              <p className="mt-4 rounded-xl border border-slate-800 bg-slate-950/60 p-3 text-xs leading-5 text-slate-500">
                Replace <code className="text-cyan-300">/logo.svg</code> with
                your production asset path. The exported rig is normalized, so
                it works at 32px, 48px, and hero sizes without re-rigging.
              </p>
            </CardContent>
          </Card>
        </div>
      </main>

      {toast && (
        <div className="fixed bottom-5 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-full border border-slate-700 bg-slate-900 px-4 py-2 text-sm text-white shadow-2xl">
          <Check className="size-4 text-emerald-400" />
          {toast}
        </div>
      )}
    </div>
  );
}
