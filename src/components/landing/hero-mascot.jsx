"use client";

import { useEffect, useState } from "react";
import { AudioLines, MousePointer2, Sparkles, UploadCloud } from "lucide-react";
import { BrandAvatar } from "@/components/mascot/brand-avatar";

const sequence = ["idle", "listening", "thinking", "speaking", "happy"];

export function HeroMascot() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setIndex((current) => (current + 1) % sequence.length);
    }, 2400);
    return () => clearInterval(timer);
  }, []);

  const state = sequence[index];

  return (
    <div className="relative mx-auto flex min-h-[520px] w-full max-w-[560px] items-center justify-center lg:min-h-[610px]">
      <div className="absolute inset-8 rounded-[42%] bg-[radial-gradient(circle_at_35%_25%,#facc15_0,#facc15_18%,transparent_19%),radial-gradient(circle_at_70%_70%,#67e8f9_0,#67e8f9_17%,transparent_18%),linear-gradient(135deg,#c4b5fd,#f0abfc)] opacity-80 blur-2xl" />
      <div className="absolute inset-10 rounded-full border-2 border-dashed border-[#6d4df6]/25" />
      <div className="absolute inset-0 rounded-full border border-[#6d4df6]/10" />

      <div className="animate-floaty absolute left-0 top-12 hidden rotate-[-7deg] rounded-3xl border-2 border-[#211a32] bg-white px-4 py-3 sticker-shadow-sm sm:block" style={{ "--float-rotate": "-7deg" }}>
        <div className="flex items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-2xl bg-[#cff4ff] text-[#0e7490]">
            <UploadCloud className="size-5" />
          </span>
          <div>
            <div className="text-sm font-bold">logo.svg</div>
            <div className="text-xs text-[#756f82]">dropped in</div>
          </div>
        </div>
      </div>

      <div className="animate-floaty absolute right-0 top-20 hidden rotate-[6deg] rounded-full border-2 border-[#211a32] bg-[#facc15] px-4 py-2 text-sm font-black text-[#211a32] sticker-shadow-sm sm:flex sm:items-center sm:gap-2" style={{ "--float-rotate": "6deg", animationDelay: "0.7s" }}>
        <AudioLines className="size-4" /> voice aware
      </div>

      <div className="animate-floaty absolute bottom-24 left-2 hidden rotate-[5deg] rounded-3xl border-2 border-[#211a32] bg-[#211a32] px-4 py-3 text-white sticker-shadow-sm sm:block" style={{ "--float-rotate": "5deg", animationDelay: "1.2s" }}>
        <div className="font-mono text-xs text-[#a7f3d0]">eyes: 37,43 / 63,43</div>
        <div className="mt-1 text-xs text-white/60">normalized rig</div>
      </div>

      <div className="animate-floaty absolute bottom-14 right-4 hidden rotate-[-5deg] rounded-full border-2 border-[#211a32] bg-white px-4 py-2 text-sm font-bold sticker-shadow-sm sm:flex sm:items-center sm:gap-2" style={{ "--float-rotate": "-5deg", animationDelay: "1.6s" }}>
        <MousePointer2 className="size-4 text-[#6d4df6]" /> follows cursor
      </div>

      <div className="relative rounded-[3rem] border-2 border-[#211a32] bg-[#fffdf8] p-6 sticker-shadow sm:p-8">
        <div className="grid-paper relative flex size-[300px] items-center justify-center overflow-hidden rounded-[2.4rem] bg-[#f4edff] sm:size-[360px]">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.9),transparent_55%)]" />
          <div className="absolute left-5 top-5 rounded-full bg-white/85 px-3 py-1 text-xs font-black uppercase tracking-[0.16em] text-[#6d4df6] shadow-sm">
            live mascot
          </div>
          <BrandAvatar state={state} size={238} trackMouse interactive audioLevel={0.72} className="relative z-10" />
          <div className="absolute bottom-5 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-full border border-[#e8dccf] bg-white/90 px-4 py-2 text-sm font-bold text-[#211a32] shadow-sm backdrop-blur">
            <Sparkles className="size-4 text-[#f59e0b]" />
            {state}
          </div>
        </div>
      </div>
    </div>
  );
}
