"use client";

import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import TextRoll from "@/components/ui/text-roll";
import { fadeUp } from "@/lib/animations";
import InteractiveHoverButton from "@/components/ui/interactive-hover-button";
import Container from "@/components/Container";
import TrustpilotLink from "@/components/TrustpilotLink";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export default function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!sectionRef.current || !contentRef.current) return;

    const ctx = gsap.context(() => {
      gsap.to(contentRef.current, {
        opacity: 0,
        scale: 1.15,
        ease: "none",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="sticky top-0 z-0 min-h-screen overflow-hidden relative"
    >
    <Container size="site" className="flex min-h-screen flex-col items-center justify-center pt-20 relative">
      {/* Grid background — fixed to viewport */}
      <div className="fixed inset-0 -z-10 pointer-events-none opacity-[0.55] lg:opacity-[0.45]" aria-hidden="true">
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: "url(/graphics/bg-control.svg)",
            backgroundSize: "cover",
            backgroundPosition: "center",
            backgroundRepeat: "no-repeat",
            maskImage: "linear-gradient(to bottom, transparent 0%, black 15%, black 85%, transparent 100%)",
            WebkitMaskImage: "linear-gradient(to bottom, transparent 0%, black 15%, black 85%, transparent 100%)",
          }}
        />
      </div>
      <div ref={contentRef}>
        {/* SEO H1 (lille eyebrow). Indeholder primary keyword "digitalt design bureau". */}
        <motion.h1
          custom={0.2}
          initial="hidden"
          animate="visible"
          variants={fadeUp}
          className="max-w-4xl text-left text-xs font-medium uppercase tracking-[0.2em] text-muted sm:text-center sm:text-sm"
        >
          Digitalt design bureau
        </motion.h1>

        {/* Visuel hovedoverskrift (brand). IKKE h1, da semantik gemmes til SEO-h1 ovenfor. */}
        <motion.p
          custom={0.4}
          initial="hidden"
          animate="visible"
          variants={fadeUp}
          className="mt-4 max-w-4xl text-left text-4xl font-black uppercase leading-[1.1] tracking-tight sm:text-center sm:text-5xl md:text-6xl lg:text-7xl"
        >
          SOLUTIONS CRAFTED{" "}
          WITH REAL{" "}
          <span className="lg:hidden">EXPERIENCE</span>
          <TextRoll className="hidden lg:inline-block cursor-pointer">EXPERIENCE</TextRoll>
        </motion.p>

        {/* Body copy */}
        <motion.p
          custom={1.0}
          initial="hidden"
          animate="visible"
          variants={fadeUp}
          className="mt-8 max-w-2xl sm:mx-auto text-left sm:text-center text-lg leading-relaxed text-muted sm:text-xl"
        >
          AI er ikke en undskyldning for at arbejde mindre. Det er
          værktøjet, der gør, at vi kan levere mere. Samme timer, samme
          dedikation, blot med endnu mere værdi for din forretning.
          Drevet af erfaring. Forstærket af AI.
        </motion.p>

        {/* Team avatars */}
        <motion.div
          custom={1.4}
          initial="hidden"
          animate="visible"
          variants={fadeUp}
          className="mt-10 flex justify-center"
        >
          <div className="flex flex-col items-center gap-2">
            <div className="flex -space-x-3">
              {[
                { src: "/staff/staff-jose-digital-design.jpg", name: "José", role: "Digital design lead hos Horizen" },
                { src: "/staff/staff-Marketing-ansvarlig-Anne-Sofie.webp", name: "Anne-Sofie", role: "Marketing-ansvarlig hos Horizen" },
                { src: "/staff/staff-Web-udvikler-designer-Johanne-horizen.avif", name: "Johanne", role: "Webudvikler og designer hos Horizen" },
                { src: "/staff/staff-kommunikation-og-salg-Ludvig.webp", name: "Ludvig", role: "Kommunikation og salg hos Horizen" },
                { src: "/staff/staff-.Sebastian-Meta-facebook.jpg", name: "Sebastian", role: "Meta-annoncering hos Horizen" },
                { src: "/staff/Kontor-Hund-Gurli-Web-udvikler.webp", name: "Gurli", role: "Kontorhund hos Horizen" },
              ].map((member, i) => (
                <img
                  key={i}
                  src={member.src}
                  alt={`${member.name}, ${member.role}`}
                  loading="lazy"
                  className="h-10 w-10 rounded-full border-2 border-background object-cover"
                />
              ))}
            </div>
            <span className="text-xs text-muted">Teamet bag Horizen</span>
          </div>
        </motion.div>

        {/* CTA */}
        <motion.div
          custom={2.0}
          initial="hidden"
          animate="visible"
          variants={fadeUp}
          className="mt-8 flex justify-center items-center gap-6"
        >
          <InteractiveHoverButton
            text="Book tid"
            href="#"
            data-cal-link="horizen-glarbjerg-d5urcd/15min"
            data-cal-namespace="15min"
            data-cal-config='{"layout":"month_view","useSlotsViewOnSmallScreen":"true"}'
            onClick={(e) => e.preventDefault()}
          />
          <a
            href="#cases"
            className="text-sm font-medium text-muted underline underline-offset-4 decoration-border transition-colors duration-300 hover:text-foreground hover:decoration-foreground"
          >
            Se vores arbejde →
          </a>
        </motion.div>

        {/* Link til anmeldelserne under knapperne: tillid lige dér, hvor man beslutter sig */}
        <motion.div
          custom={2.3}
          initial="hidden"
          animate="visible"
          variants={fadeUp}
          className="mt-16 flex justify-center md:mt-20"
        >
          <TrustpilotLink>Læs vores anmeldelser på Trustpilot</TrustpilotLink>
        </motion.div>
      </div>

      {/* Scroll indicator — bottom right */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2.8, duration: 1 }}
        className="absolute bottom-16 right-8 hidden sm:flex items-center gap-2 md:right-12 lg:right-20"
      >
        <span
          className="text-xs font-bold tracking-[0.2em] uppercase"
          style={{
            background:
              "linear-gradient(90deg, #0f0f0f 40%, #888 50%, #0f0f0f 60%)",
            backgroundSize: "200% 100%",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            animation: "shimmer-slow 6s linear infinite",
          }}
        >
          Scroll
        </span>
        <svg
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="none"
          className="animate-[bounce_2s_ease-in-out_infinite]"
        >
          <path
            d="M8 3v10m0 0l-3-3m3 3l3-3"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="text-muted"
          />
        </svg>
      </motion.div>
    </Container>
    </section>
  );
}
