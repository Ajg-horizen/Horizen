"use client";

import type { ReactNode } from "react";
import { motion } from "framer-motion";
import Container from "@/components/Container";
import ReviewStars from "@/components/ReviewStars";
import TestimonialAvatar from "@/components/TestimonialAvatar";
import TestimonialCompany from "@/components/TestimonialCompany";
import { fadeIn } from "@/lib/animations";
import { getFeaturedTestimonial, type Testimonial } from "@/lib/testimonials";

/**
 * Selve testimonial-indholdet (stjerner + citat + forfatter). Stjernerne er
 * neutrale (tekstfarven), aldrig Trustpilots grønne felter.
 * Eksporteret uden wrapper så forskellige sider kan ombryde den
 * med deres egen sektion-styling (card, bordered, plain osv.)
 */
export function TestimonialBody({
  testimonial,
  align = "responsive",
}: {
  testimonial: Testimonial;
  /** "responsive" = venstre på mobil, center på desktop. "center" = altid center. "left" = altid venstre. */
  align?: "responsive" | "center" | "left";
}) {
  const { quote, rating, author } = testimonial;
  // Label-hierarki: navn som hovedlinje, role/company/location som subtitle.
  // Fallback til company hvis navn ikke findes (undgå tom hovedlinje).
  const mainLabel = author.name || author.company || "";
  // Firmanavnet vises som link til kundens hjemmeside, hvis den findes.
  const subtitleParts: ReactNode[] = (
    author.name
      ? [author.role, author.company ? "company" : undefined, author.location]
      : [author.role, author.location]
  )
    .filter(Boolean)
    .map((part) =>
      part === "company" ? (
        <TestimonialCompany key="company" author={author} />
      ) : (
        <span key={part}>{part}</span>
      ),
    );
  const subtitle = subtitleParts.length
    ? subtitleParts.flatMap((node, i) => (i ? [", ", node] : [node]))
    : null;

  const outerAlign =
    align === "center"
      ? "text-center"
      : align === "left"
        ? "text-left"
        : "text-left lg:text-center";
  const flexAlign =
    align === "center"
      ? "justify-center"
      : align === "left"
        ? "justify-start"
        : "justify-start lg:justify-center";

  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-100px" }}
      custom={0}
      variants={fadeIn}
      className={`max-w-3xl mx-auto ${outerAlign}`}
    >
      <div className={`mb-8 flex ${flexAlign}`}>
        <ReviewStars count={rating} />
      </div>
      <blockquote className="text-2xl md:text-3xl font-light leading-relaxed tracking-tight">
        &ldquo;{quote}&rdquo;
      </blockquote>
      <div className={`mt-8 flex items-center gap-3 ${flexAlign}`}>
        <TestimonialAvatar author={author} />
        <div className="text-left">
          <p className="text-sm font-semibold">{mainLabel}</p>
          {subtitle && <p className="text-xs text-muted">{subtitle}</p>}
        </div>
      </div>
    </motion.div>
  );
}

/**
 * Hero-testimonial i accent-card på webudvikling-siden.
 * Henter featured-testimonial hvis ingen prop sendes.
 */
export default function FeaturedTestimonial({
  testimonial,
}: {
  testimonial?: Testimonial;
}) {
  const t = testimonial ?? getFeaturedTestimonial();
  return (
    <section className="py-24 bg-accent/50 rounded-3xl mx-4 md:mx-8">
      <Container size="site">
        <TestimonialBody testimonial={t} />
      </Container>
    </section>
  );
}
