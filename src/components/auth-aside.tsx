"use client";

import { AnimatePresence, motion } from "motion/react";
import dynamic from "next/dynamic";
import { EASE } from "./ui";

const PanelPreview = dynamic(() => import("./panel-preview").then((m) => m.PanelPreview), { ssr: false });

export function AuthAside({ signup }: { signup: boolean }) {
  const [title1, title2] = signup ? ["Minuta rejestracji.", "Spokój na długo."] : ["Wszystkie serwery", "w jednym panelu."];
  return (
    <aside className="sticky top-0 hidden h-[100svh] overflow-hidden border-l border-line bg-[#0a0b0c] lg:block">
      <div className="pointer-events-none absolute inset-0 select-none" aria-hidden>
        <div className="absolute left-1/2 top-0 h-[620px] w-[1100px] -translate-x-1/2 bg-[radial-gradient(ellipse_50%_50%_at_50%_0%,rgba(255,255,255,0.11),transparent_70%)]" />
        <div className="absolute inset-0 [background-image:linear-gradient(to_right,rgba(255,255,255,0.035)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.035)_1px,transparent_1px)] [background-size:80px_80px] [mask-image:radial-gradient(ellipse_70%_50%_at_50%_0%,#000,transparent)]" />
        <div className="relative flex h-full flex-col items-center pt-[12vh]">
          <AnimatePresence mode="wait" initial={false}>
            <motion.p
              key={title1}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.6, ease: EASE }}
              className="pb-1 text-center text-[clamp(32px,3.5vw,58px)] font-medium leading-[1.02] tracking-[-0.04em]"
            >
              <span className="block">{title1}</span>
              <span className="block text-white/45">{title2}</span>
            </motion.p>
          </AnimatePresence>
          <div className="mt-12 min-h-0 w-full flex-1 px-[9%] [mask-image:linear-gradient(#000_55%,transparent_96%)] [perspective:1400px]">
            <motion.div
              initial={{ opacity: 0, y: 80, rotateX: 34 }}
              animate={{ opacity: 1, y: 0, rotateX: 18 }}
              transition={{ duration: 1.4, ease: EASE, delay: 0.2 }}
              className="origin-top"
            >
              <PanelPreview />
            </motion.div>
          </div>
        </div>
      </div>
    </aside>
  );
}
