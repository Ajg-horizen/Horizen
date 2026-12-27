/**
 * Single source of truth for alle kunde-testimonials på tværs af siten.
 *
 * Tilføj ny testimonial: push til arrayet med et unikt `id`.
 * Marker featured: sæt `featured: true` — bruges som hero-testimonial
 * på webudvikling-siden (og andre steder der kalder getFeatured).
 *
 * Struktur er CMS-klar: en import kan senere udskiftes med fetch fra
 * fx Sanity, Payload eller Directus uden ændringer i konsumerende
 * komponenter.
 */

/**
 * Horizens profil på Trustpilot. Kun linket: score, stjerner og antal
 * anmeldelser må ikke vises uden for Trustpilots egne widgets.
 */
export const TRUSTPILOT = {
  url: "https://dk.trustpilot.com/review/horizen.dk",
} as const;

/**
 * Tallene fra Trustpilot-profilen til de skjulte Google-data (JSON-LD i
 * layoutet). Må ALDRIG vises på sitet. Rettes i hånden, når profilen ændrer
 * sig. Tjekket 27/12-2026: 4,5 og 14 anmeldelser.
 */
export const TRUSTPILOT_SCHEMA = {
  ratingValue: "4.5",
  reviewCount: 14,
} as const;

export type TestimonialSource = "trustpilot" | "direct" | "interview";

export type Testimonial = {
  id: string;
  quote: string;
  rating: 1 | 2 | 3 | 4 | 5;
  author: {
    name: string;
    role?: string;
    company?: string;
    location?: string;
    photo?: string;
    /** Kundens egen hjemmeside. Firmanavnet vises som link dertil (almindeligt link, ikke nofollow: ægte kunde, ægte anmeldelse). */
    website?: string;
  };
  source: TestimonialSource;
  featured?: boolean;
};

export const testimonials: Testimonial[] = [
  {
    id: "saxo-bettrplans",
    quote:
      "Jeg har haft en fantastisk oplevelse med teamet hos Horizen! Dette var min første hjemmeside, men de formåede at guide mig trygt gennem hele processen. Resultatet blev en flot og velfungerende hjemmeside.",
    rating: 5,
    author: {
      name: "Saxo",
      role: "Stifter",
      company: "BettrPlans",
    },
    source: "trustpilot",
    featured: true,
  },
  {
    id: "michael-seitz-malerfirma",
    quote:
      "Jeg er mega tilfreds med den hjemmeside, jeg har fået lavet af Horizen. Den er blevet super god, jeg har fået designet et unikt logo, og samarbejdet og kommunikationen har været en enestående oplevelse. Vil 100% anbefale Horizen videre.",
    rating: 5,
    author: {
      name: "Michael Seitz",
      role: "Malermester",
      company: "Malerfirma Seitz",
      website: "https://malerfirma-seitz.dk",
      photo: "/Clients/seitz-profil.webp",
    },
    source: "trustpilot",
  },
  {
    id: "ana-fajardo",
    quote:
      "Som en der går op i detaljer og kvalitet, har jeg sat stor pris på samarbejdet med Horizen. De kombinerer faglighed med en afslappet tilgang, hvor tingene bliver gjort ordentligt, uden unødvendig hast. Kan varmt anbefale Horizen til dem, der værdsætter ægte kvalitet.",
    rating: 5,
    author: { name: "Ana Fajardo" },
    source: "trustpilot",
  },
  {
    id: "anne-sofie-nordic-influence",
    quote:
      "Komplet visuel identitet til min virksomhed hos Horizen. Fra første kontakt til færdigt resultat var oplevelsen i top. Ærlig rådgivning, fleksibel og lydhør, professionelt håndværk og fair prissætning. Jeg kommer helt sikkert tilbage med næste projekt.",
    rating: 5,
    author: {
      name: "Anne Sofie Pedersen",
      company: "Nordic Influence",
    },
    source: "trustpilot",
  },
  {
    id: "ditte-never-another",
    quote:
      "Horizen har hjulpet os i NEVER ANOTHER med at skabe vores visuelle udtryk og logo. Engagementet har været tydeligt, og vi har altid kunnet regne med god sparring og vejledning. Hvis du ønsker et bureau, der brænder for det de laver, så anbefaler jeg klart Horizen.",
    rating: 5,
    author: {
      name: "Ditte Gade Jakobsen",
      company: "NEVER ANOTHER",
      website: "https://neveranother.dk",
      photo: "/Clients/Ditte-never-another.webp",
    },
    source: "trustpilot",
  },
  {
    id: "tatiana-tandsundhed",
    quote:
      "José var lydhør og hurtig til at forstå vores behov som NGO, og hele forløbet var trygt og effektivt. Der var aldrig noget, der føltes umuligt. Vores arbejde er nu meget bedre formidlet og synligt, og det gør en reel forskel. Vi kan varmt anbefale Horizen.",
    rating: 5,
    author: {
      name: "Tatiana",
      role: "Projektleder",
      company: "Tandsundhed Uden Grænser",
      website: "https://dhwb.dk",
      photo: "/Clients/Tatiana-TUG.webp",
    },
    source: "trustpilot",
  },
  {
    id: "nikolaj-lippert",
    quote:
      "Rigtig god service! Igennem hele forløbet var José både åben og transparent og havde et rigtig højt niveau af kommunikation. Stor anbefaling herfra!",
    rating: 5,
    author: {
      name: "Nikolaj Dybdal Lippert",
      location: "DK",
      photo: "/Clients/Nikolaj-LipsMusic.webp",
    },
    source: "trustpilot",
  },
  {
    id: "rebecca-hermes",
    quote:
      "José har været intet mindre end fantastisk at arbejde sammen med. Vi havde længe haft brug for en ny hjemmeside til vores klassiske strygeensemble, Ensemble Hermes, men det føltes som en uoverskuelig opgave. Han er yderst professionel og imødekommende og fik processen til at føles behagelig og spændende. Man mærker et oprigtigt ønske om at lære sine kunder at kende i dybden og præsentere dem elegant og tidssvarende. Vi vil til enhver tid anbefale Horizen.",
    rating: 5,
    author: {
      name: "Rebecca Fuglsig",
      company: "Ensemble Hermes",
      website: "https://ensemblehermes.dk",
      photo: "/Clients/Rebecca-Hermes.webp",
    },
    source: "trustpilot",
  },
];

/**
 * Anmeldelser, der kun vises på den enkelte case-side (ikke i forsidens
 * slider, på service-siderne eller i sitets strukturerede data).
 */
export const caseOnlyTestimonials: Testimonial[] = [
  {
    id: "ann-sofie-hos-dam",
    quote:
      "Der er styr på det! Horizen er effektive og åbne for idéer. Det er tydeligt at mærke, at de har masser af passion og erfaring.",
    rating: 5,
    author: {
      name: "Ann-Sofie Dam",
      role: "Kropsterapeut",
      company: "Hos Dam",
      website: "https://www.hosdam.dk",
      photo: "/Clients/ann-sofie-hos-dam.webp",
    },
    source: "trustpilot",
  },
  {
    id: "ramin-acp",
    // Let omskrevet fra Ramins Trustpilot-anmeldelse ("God og hurtig service.
    // Mega glad for min nye hjemmeside.") efter aftale med Andreas 27/11-2026.
    // Derfor source "direct" og ikke "trustpilot".
    quote: "Vi er virkelig glade for vores nye løsning og for samarbejdet med Horizen.",
    rating: 5,
    author: {
      name: "Ramin Agerli",
      company: "ACP",
      website: "https://www.ac-p.dk",
    },
    source: "direct",
  },
];

/** Hent testimonial efter id — throw hvis ikke fundet, så build-time catches det. */
export function getTestimonial(id: string): Testimonial {
  const t = [...testimonials, ...caseOnlyTestimonials].find(
    (x) => x.id === id,
  );
  if (!t) throw new Error(`Testimonial not found: ${id}`);
  return t;
}

/** Hent det (første) featured testimonial. Bruges som hero-testimonial. */
export function getFeaturedTestimonial(): Testimonial {
  const t = testimonials.find((x) => x.featured);
  if (!t) throw new Error("No featured testimonial found");
  return t;
}

/**
 * Pluk en testimonial deterministisk ud fra en nøgle (typisk side-slug).
 * Samme nøgle giver altid samme testimonial — så hver service-side viser
 * konsekvent én bestemt anmeldelse, men forskellig på tværs af siderne.
 */
export function pickTestimonialByKey(key: string): Testimonial {
  let h = 0;
  for (let i = 0; i < key.length; i++) {
    h = (h * 31 + key.charCodeAt(i)) | 0;
  }
  const idx = Math.abs(h) % testimonials.length;
  return testimonials[idx];
}
