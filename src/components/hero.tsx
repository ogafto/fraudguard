"use client";

import { motion, useScroll, useTransform } from "motion/react";
import { useContent } from "./content-context";
import { IconDiscord } from "./icons";
import { useScrollTo } from "./nav";
import { useSite } from "./site-context";
import { Arrow, Badge, Button, EASE, SplitReveal } from "./ui";

export function Hero() {
  const scrollTo = useScrollTo();
  const { hero } = useContent("home");
  const { discordUrl } = useSite();
  const { scrollY } = useScroll();
  const copyY = useTransform(scrollY, [0, 600], [0, -90]);
  const copyOpacity = useTransform(scrollY, [0, 500], [1, 0.15]);

  const fadeUp = (delay: number) => ({
    initial: { opacity: 0, y: 16, filter: "blur(8px)" },
    animate: { opacity: 1, y: 0, filter: "blur(0px)" },
    transition: { duration: 1, ease: EASE, delay },
  });

  return (
    <section id="top" className="relative isolate overflow-hidden pb-20 pt-36 sm:pb-28 sm:pt-44">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute left-1/2 top-0 h-[720px] w-[1400px] -translate-x-1/2 bg-[radial-gradient(ellipse_50%_50%_at_50%_0%,rgba(255,255,255,0.11),transparent_70%)]" />
        <div className="absolute inset-0 [background-image:linear-gradient(to_right,rgba(255,255,255,0.04)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.04)_1px,transparent_1px)] [background-size:80px_80px] [mask-image:radial-gradient(ellipse_60%_45%_at_50%_0%,#000,transparent)]" />
      </div>

      <motion.div style={{ y: copyY, opacity: copyOpacity }} className="mx-auto flex max-w-[1100px] flex-col items-center px-5 text-center">
        <motion.a {...fadeUp(0.1)} href={discordUrl} target="_blank" rel="noopener noreferrer" className="group mb-8">
          <Badge className="py-1 pl-1 pr-3 transition-colors hover:bg-white/[0.06]">
            <span className="flex items-center gap-1.5 rounded-full bg-fg px-2 py-0.5 text-[12px] font-semibold text-bg">
              <IconDiscord className="size-3.5" />
              {hero.badgeTag}
            </span>
            <span className="text-muted transition-colors group-hover:text-fg">
              <span className="sm:hidden">{hero.badgeShort}</span>
              <span className="hidden sm:inline">{hero.badgeLong}</span>
            </span>
            <Arrow className="size-3 text-muted transition-transform duration-500 ease-out-expo group-hover:translate-x-0.5 group-hover:text-fg" />
          </Badge>
        </motion.a>

        <SplitReveal
          as="h1"
          play
          delay={0.2}
          segments={[hero.title1, "\n", { text: hero.title2, className: "text-white/45" }]}
          className="text-fg pb-2 text-[clamp(34px,7.2vw,92px)] font-medium leading-[1] tracking-[-0.045em]"
        />

        <motion.p {...fadeUp(0.55)} className="mt-6 max-w-[600px] text-balance text-[clamp(16px,1.35vw,19px)] leading-relaxed text-muted">
          {hero.lead}
        </motion.p>

        <motion.div {...fadeUp(0.7)} className="mt-10 flex flex-wrap items-center justify-center gap-3">
          <Button href="/rejestracja" arrow>
            {hero.primaryCta}
          </Button>
          <Button variant="secondary" onClick={() => scrollTo("#pricing")} href="#pricing">
            {hero.secondaryCta}
          </Button>
        </motion.div>
      </motion.div>
    </section>
  );
}
