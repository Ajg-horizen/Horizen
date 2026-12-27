"use client";

import { motion } from "framer-motion";
import { InfiniteSlider } from "@/components/ui/infinite-slider";
import TestimonialAvatar from "@/components/TestimonialAvatar";
import TestimonialCompany from "@/components/TestimonialCompany";
import ReviewStars from "@/components/ReviewStars";
import TrustpilotLink from "@/components/TrustpilotLink";
import { fadeIn } from "@/lib/animations";
import { testimonials } from "@/lib/testimonials";

export default function TrustpilotSection() {
  return (
    <section className="py-24 overflow-hidden">
      <motion.div
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-100px" }}
        custom={0}
        variants={fadeIn}
        className="mb-10 flex flex-col items-center justify-center gap-2"
      >
        <p className="text-base font-semibold tracking-wide">Det siger kunderne</p>
      </motion.div>

      <InfiniteSlider gap={24} duration={65} durationOnHover={130}>
        {testimonials.map((t) => {
          const displayName = t.author.name;
          // Sekundær linje: firma foretrækkes, ellers location
          const displaySub = t.author.company ?? t.author.location ?? "";
          return (
            <div
              key={t.id}
              className="w-[340px] shrink-0 rounded-2xl border border-foreground/[0.06] bg-background p-8 flex flex-col justify-between"
            >
              <div>
                <ReviewStars count={t.rating} />
                <p className="mt-5 text-sm leading-relaxed text-foreground/80">
                  &ldquo;{t.quote}&rdquo;
                </p>
              </div>
              <div className="mt-8 flex items-center gap-3">
                <TestimonialAvatar author={t.author} />
                <div>
                  <p className="text-sm font-semibold">{displayName}</p>
                  {displaySub && (
                    <p className="text-xs text-muted">
                      {t.author.company ? (
                        <TestimonialCompany author={t.author} />
                      ) : (
                        displaySub
                      )}
                    </p>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </InfiniteSlider>

      <div className="mt-10 flex justify-center">
        <TrustpilotLink />
      </div>
    </section>
  );
}
