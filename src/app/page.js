import Link from "next/link";
import {
  ArrowRight,
  AudioLines,
  BadgeCheck,
  Bot,
  Braces,
  Code2,
  Eye,
  Gauge,
  Heart,
  Layers,
  MousePointer2,
  ScanFace,
  ShieldCheck,
  Sparkles,
  Upload,
  Wand2,
  Zap,
} from "lucide-react";

import { HeroMascot } from "@/components/landing/hero-mascot";
import { BrandAvatar } from "@/components/mascot/brand-avatar";
import { MASCOT_STATES } from "@/components/mascot/mascot-config";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const workflow = [
  {
    icon: Upload,
    color: "#cff4ff",
    title: "Drop your mark",
    description: "SVG is cleaned locally. Raster logos are measured for alpha bounds, dimensions, and dominant brand color.",
  },
  {
    icon: ScanFace,
    color: "#facc15",
    title: "Place the personality",
    description: "Drag two eye handles over the mark, mirror them with symmetry lock, then tune size, spacing, tilt, and motion.",
  },
  {
    icon: Braces,
    color: "#ffd6e7",
    title: "Ship the rig",
    description: "Copy a compact JSON config or React snippet. The same coordinates work at avatar, widget, and hero sizes.",
  },
];

const features = [
  {
    icon: Layers,
    title: "Logo stays untouched",
    description: "The base asset renders independently while the behavior layer floats above it in normalized SVG space.",
  },
  {
    icon: Eye,
    title: "Eyes that feel alive",
    description: "Blinking, scanning, reading, looking up, and pointer following are choreographed by state instead of random motion.",
  },
  {
    icon: Gauge,
    title: "60fps motion engine",
    description: "A shared rAF loop writes directly to SVG transforms, avoiding React re-renders on every pointer movement.",
  },
  {
    icon: AudioLines,
    title: "Voice-reactive speaking",
    description: "Feed in a 0–1 audio level from Web Audio or TTS and the sound bars move with the actual voice energy.",
  },
  {
    icon: ShieldCheck,
    title: "Silhouette-masked effects",
    description: "Shimmer, scan, and glow states are clipped to the logo shape rather than splashing across the whole canvas.",
  },
  {
    icon: BadgeCheck,
    title: "Production-minded defaults",
    description: "Reduced-motion support, keyboard-accessible interaction, deterministic SSR output, and zero heavy media files.",
  },
];

const stateColors = ["#fffdf8", "#f0e7ff", "#dff7ff", "#fff0c7", "#ffe4ec", "#dcfce7", "#e0f2fe", "#fef3c7"];

const marqueeItems = ["SVG", "PNG", "WEBP", "16 STATES", "0–100 RIG", "60FPS EYES", "VOICE REACTIVE", "COPY REACT"];

const snippet = `import { BrandAvatar } from "@/components/mascot/brand-avatar";

const rig = {
  accent: "#6d5df6",
  eyes: {
    left: { x: 37, y: 43 },
    right: { x: 63, y: 43 },
    size: 11,
    tilt: 0,
    style: "classic"
  }
};

<BrandAvatar
  src="/logo.svg"
  rig={rig}
  state={isStreaming ? "speaking" : "idle"}
  audioLevel={audioLevel}
  size={48}
  trackMouse
/>`;

export default function Home() {
  return (
    <main className="flex-1 overflow-hidden bg-[#fff8ee] text-[#211a32]">
      <header className="sticky top-0 z-40 border-b border-[#211a32]/10 bg-[#fff8ee]/88 backdrop-blur-xl">
        <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
          <Link href="/" className="group flex items-center gap-3">
            <span className="flex size-12 items-center justify-center rounded-[1.25rem] border-2 border-[#211a32] bg-white sticker-shadow-sm transition group-hover:rotate-3">
              <BrandAvatar size={34} state="happy" interactive={false} trackMouse={false} />
            </span>
            <span>
              <span className="block text-lg font-black tracking-[-0.03em]">Mascot AI</span>
              <span className="block text-xs font-bold uppercase tracking-[0.18em] text-[#8a6ce7]">living logos</span>
            </span>
          </Link>

          <nav className="hidden items-center rounded-full border border-[#211a32]/10 bg-white/70 p-1 text-sm font-bold text-[#756f82] shadow-sm lg:flex">
            <a href="#workflow" className="rounded-full px-4 py-2 transition hover:bg-[#efe7ff] hover:text-[#211a32]">Workflow</a>
            <a href="#states" className="rounded-full px-4 py-2 transition hover:bg-[#efe7ff] hover:text-[#211a32]">States</a>
            <a href="#anatomy" className="rounded-full px-4 py-2 transition hover:bg-[#efe7ff] hover:text-[#211a32]">Anatomy</a>
            <a href="#api" className="rounded-full px-4 py-2 transition hover:bg-[#efe7ff] hover:text-[#211a32]">API</a>
          </nav>

          <Button asChild className="h-11 rounded-full border-2 border-[#211a32] bg-[#211a32] px-5 font-bold text-white shadow-none hover:bg-[#37246f]">
            <Link href="/customize">
              Make a mascot <ArrowRight />
            </Link>
          </Button>
        </div>
      </header>

      <section className="relative">
        <div className="absolute left-[-8rem] top-24 size-80 rounded-full bg-[#cff4ff] blur-3xl" />
        <div className="absolute right-[-10rem] top-56 size-96 rounded-full bg-[#f0abfc] opacity-50 blur-3xl" />
        <div className="absolute left-1/2 top-8 size-56 rounded-full bg-[#facc15] opacity-30 blur-3xl" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 pb-16 pt-14 sm:px-6 lg:grid-cols-[0.94fr_1.06fr] lg:px-8 lg:pb-20 lg:pt-20">
          <div className="animate-pop-in">
            <div className="mb-6 inline-flex rotate-[-1deg] items-center gap-2 rounded-full border-2 border-[#211a32] bg-white px-4 py-2 text-sm font-black sticker-shadow-sm">
              <Sparkles className="size-4 text-[#f59e0b]" />
              AI avatars, but finally on-brand
            </div>

            <h1 className="max-w-4xl text-6xl font-black leading-[0.9] tracking-[-0.075em] sm:text-7xl lg:text-8xl">
              Your logo already has a face.
              <span className="relative mt-2 block text-[#6d4df6]">
                Wake it up.
                <svg className="absolute -bottom-3 left-0 w-full" viewBox="0 0 320 24" fill="none" aria-hidden="true">
                  <path d="M5 15C67 4 139 3 315 13" stroke="#facc15" strokeWidth="10" strokeLinecap="round" />
                </svg>
              </span>
            </h1>

            <p className="mt-8 max-w-xl text-lg font-medium leading-8 text-[#675f76] sm:text-xl">
              Upload any brand mark, rig expressive eyes in a visual studio, preview sixteen AI states, and copy a tiny React runtime. No motion designer, no Lottie file, no generic sparkle blob.
            </p>

            <div className="mt-9 flex flex-col gap-4 sm:flex-row">
              <Button asChild size="lg" className="h-14 rounded-full border-2 border-[#211a32] bg-[#6d4df6] px-7 text-base font-black text-white sticker-shadow-sm transition hover:-translate-y-0.5 hover:bg-[#5b3ceb]">
                <Link href="/customize">
                  Start rigging free <Wand2 />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="h-14 rounded-full border-2 border-[#211a32] bg-white px-7 text-base font-black text-[#211a32] shadow-none transition hover:-translate-y-0.5 hover:bg-[#cff4ff]">
                <a href="#states">See the states</a>
              </Button>
            </div>

            <div className="mt-10 flex flex-wrap gap-3">
              {[
                ["16", "expressive states"],
                ["0–100", "normalized rig"],
                ["<5kb", "runtime target"],
              ].map(([value, label]) => (
                <div key={label} className="rounded-2xl border border-[#211a32]/10 bg-white/72 px-4 py-3 shadow-sm backdrop-blur">
                  <div className="text-xl font-black">{value}</div>
                  <div className="text-xs font-bold uppercase tracking-[0.14em] text-[#756f82]">{label}</div>
                </div>
              ))}
            </div>
          </div>

          <HeroMascot />
        </div>
      </section>

      <section className="border-y-2 border-[#211a32] bg-[#211a32] py-4 text-white">
        <div className="overflow-hidden">
          <div className="animate-marquee flex w-max items-center gap-4 whitespace-nowrap">
            {[...marqueeItems, ...marqueeItems, ...marqueeItems, ...marqueeItems].map((item, index) => (
              <span key={`${item}-${index}`} className="flex items-center gap-4 text-sm font-black uppercase tracking-[0.22em]">
                {item} <span className="text-[#facc15]">✦</span>
              </span>
            ))}
          </div>
        </div>
      </section>

      <section id="workflow" className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
        <div className="mb-12 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <Badge className="mb-4 rounded-full border-2 border-[#211a32] bg-[#cff4ff] px-3 py-1 font-black text-[#164e63] shadow-none">Three-step rigging</Badge>
            <h2 className="text-4xl font-black tracking-[-0.05em] sm:text-5xl">A mascot workflow that feels like play, not motion design homework.</h2>
          </div>
          <p className="max-w-sm text-base font-medium leading-7 text-[#756f82]">The Studio turns a technical coordinate system into a tactile canvas: drag, preview, tune, copy.</p>
        </div>

        <div className="grid gap-7 md:grid-cols-3">
          {workflow.map((item, index) => (
            <Card key={item.title} className="group rounded-[2rem] border-2 border-[#211a32] bg-white py-0 sticker-shadow transition duration-300 hover:-translate-y-2 hover:rotate-[-1deg]">
              <CardHeader className="p-6">
                <div className="mb-5 flex items-start justify-between">
                  <span className="flex size-14 items-center justify-center rounded-2xl border-2 border-[#211a32]" style={{ backgroundColor: item.color }}>
                    <item.icon className="size-6" />
                  </span>
                  <span className="rounded-full border-2 border-[#211a32] bg-[#211a32] px-3 py-1 font-mono text-sm font-bold text-white">0{index + 1}</span>
                </div>
                <CardTitle className="text-2xl font-black tracking-[-0.03em]">{item.title}</CardTitle>
                <CardDescription className="pt-2 text-base font-medium leading-7 text-[#756f82]">{item.description}</CardDescription>
              </CardHeader>
            </Card>
          ))}
        </div>
      </section>

      <section id="states" className="relative border-y-2 border-[#211a32] bg-[#f0e7ff] py-20 lg:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-12 text-center">
            <Badge className="mb-4 rounded-full border-2 border-[#211a32] bg-[#facc15] px-3 py-1 font-black text-[#211a32] shadow-none">Live expression system</Badge>
            <h2 className="mx-auto max-w-3xl text-4xl font-black tracking-[-0.05em] sm:text-5xl">One rig. Sixteen little moments of personality.</h2>
            <p className="mx-auto mt-4 max-w-2xl text-base font-medium leading-7 text-[#756f82]">From retrieval to streaming voice to awkward error states, every moment gets a consistent brand reaction.</p>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-8 lg:gap-5">
            {MASCOT_STATES.map((item, index) => (
              <div
                key={item.id}
                className="group rounded-[1.6rem] border-2 border-[#211a32] p-4 text-center sticker-shadow-sm transition duration-300 hover:-translate-y-1.5 hover:rotate-1"
                style={{ backgroundColor: stateColors[index % stateColors.length] }}
              >
                <div className="flex h-24 items-center justify-center">
                  <BrandAvatar state={item.id} size={72} trackMouse={false} interactive={false} audioLevel={0.65} />
                </div>
                <div className="mt-2 text-sm font-black">{item.label}</div>
                <div className="mt-1 font-mono text-[10px] font-bold text-[#756f82]">{item.id}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="anatomy" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
        <div className="grid items-center gap-12 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <Badge className="mb-4 rounded-full border-2 border-[#211a32] bg-[#ffd6e7] px-3 py-1 font-black text-[#211a32] shadow-none">The rig sandwich</Badge>
            <h2 className="text-4xl font-black tracking-[-0.05em] sm:text-5xl">Simple architecture. Surprisingly alive output.</h2>
            <p className="mt-5 max-w-xl text-base font-medium leading-8 text-[#756f82]">A polished mascot does not need a video pipeline. It needs a stable coordinate system, direct DOM animation, and a few thoughtful state effects.</p>

            <div className="mt-8 space-y-4">
              {[
                ["01", "Logo base", "Your original SVG or raster asset, object-fit contained."],
                ["02", "Behavior overlay", "Eyes, pupils, badges, particles, and effects in 0–100 space."],
                ["03", "Silhouette effects", "Light sweeps masked to the mark itself for transparent assets."],
              ].map(([number, title, text]) => (
                <div key={number} className="flex gap-4 rounded-3xl border border-[#211a32]/10 bg-white/75 p-4 shadow-sm">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-[#211a32] font-mono text-sm font-bold text-white">{number}</span>
                  <div>
                    <div className="font-black">{title}</div>
                    <div className="mt-1 text-sm font-medium leading-6 text-[#756f82]">{text}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            {features.map((feature, index) => (
              <Card key={feature.title} className={`rounded-[1.8rem] border-2 border-[#211a32] bg-white py-0 sticker-shadow-sm ${index % 2 ? "sm:translate-y-6" : ""}`}>
                <CardHeader className="p-5">
                  <span className="mb-4 flex size-11 items-center justify-center rounded-2xl border-2 border-[#211a32] bg-[#cff4ff]">
                    <feature.icon className="size-5" />
                  </span>
                  <CardTitle className="text-lg font-black tracking-[-0.02em]">{feature.title}</CardTitle>
                  <CardDescription className="pt-1 text-sm font-medium leading-6 text-[#756f82]">{feature.description}</CardDescription>
                </CardHeader>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section id="api" className="border-y-2 border-[#211a32] bg-[#211a32] py-20 text-white lg:py-28">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:px-8">
          <div>
            <Badge className="mb-4 rounded-full border-2 border-white bg-[#facc15] px-3 py-1 font-black text-[#211a32] shadow-none">Developer API</Badge>
            <h2 className="text-4xl font-black tracking-[-0.05em] sm:text-5xl">Plug personality into the AI states you already have.</h2>
            <p className="mt-5 max-w-xl text-base font-medium leading-8 text-white/68">Streaming, thinking, listening, tool use, errors, voice output — the mascot is just another reflection of your product state machine, but a lot more memorable.</p>

            <div className="mt-8 grid gap-3">
              {[
                [Bot, "Works beside Vercel AI SDK chat state"],
                [Zap, "No React re-render on pointer frames"],
                [Heart, "Reduced-motion aware by default"],
              ].map(([Icon, text]) => (
                <div key={text} className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/6 px-4 py-3 text-sm font-bold text-white/82">
                  <Icon className="size-5 text-[#67e8f9]" />
                  {text}
                </div>
              ))}
            </div>
          </div>

          <Card className="overflow-hidden rounded-[2rem] border-2 border-white/20 bg-[#120d1d] py-0 text-white shadow-[12px_12px_0_rgba(103,232,249,0.28)]">
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
              <div className="flex items-center gap-2">
                <span className="size-3 rounded-full bg-[#fb7185]" />
                <span className="size-3 rounded-full bg-[#facc15]" />
                <span className="size-3 rounded-full bg-[#34d399]" />
              </div>
              <span className="font-mono text-xs font-bold text-white/45">ai-mascot.jsx</span>
            </div>
            <CardContent className="p-0">
              <pre className="overflow-x-auto p-6 font-mono text-sm leading-7 text-[#d8ccff]"><code>{snippet}</code></pre>
            </CardContent>
          </Card>
        </div>
      </section>

      <section className="px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
        <div className="relative mx-auto max-w-6xl overflow-hidden rounded-[3rem] border-2 border-[#211a32] bg-[#6d4df6] px-6 py-16 text-center text-white sticker-shadow sm:px-12">
          <div className="absolute -left-14 -top-14 size-48 rounded-full bg-[#facc15]" />
          <div className="absolute -bottom-20 -right-14 size-56 rounded-full bg-[#67e8f9]" />
          <div className="absolute right-12 top-10 hidden rotate-12 lg:block">
            <BrandAvatar size={92} state="celebrating" interactive={false} trackMouse={false} />
          </div>
          <div className="relative mx-auto max-w-3xl">
            <Badge className="mb-5 rounded-full border-2 border-[#211a32] bg-white px-3 py-1 font-black text-[#211a32] shadow-none">Ready when your logo is</Badge>
            <h2 className="text-4xl font-black tracking-[-0.055em] sm:text-6xl">Make the face of your AI impossible to forget.</h2>
            <p className="mx-auto mt-5 max-w-2xl text-lg font-medium leading-8 text-white/78">Open the Studio, drop in a mark, drag two eyes, and leave with a reusable production rig.</p>
            <Button asChild size="lg" className="mt-9 h-14 rounded-full border-2 border-[#211a32] bg-white px-8 text-base font-black text-[#211a32] sticker-shadow-sm hover:bg-[#facc15] hover:text-[#211a32]">
              <Link href="/customize">
                Launch Mascot Studio <ArrowRight />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      <footer className="border-t border-[#211a32]/10 py-8">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 text-sm font-bold text-[#756f82] sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <span>Mascot AI — expressive brand avatars for AI interfaces.</span>
          <span>Built with normalized rigs, client-side prep, and a tiny React runtime.</span>
        </div>
      </footer>
    </main>
  );
}
