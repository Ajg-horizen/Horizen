import type { MessageDraft } from './messageText'

/**
 * SEO-overblik, data (internt) — TEMPLATE-DEFAULT.
 *
 * Statisk øjebliksbillede af SEO-arbejdet for et site. Værdierne er typede
 * konstanter, så siden er selvstændig og ikke afhænger af eksterne filer ved
 * runtime. Opdatér denne fil manuelt når SEO-status ændrer sig.
 *
 * Dette er KUNDE-TOMT udgangspunkt: typerne er fulde, men indholdet er nulstillet
 * til neutrale placeholders + en generisk launch-/SEO-tjekliste, der fungerer som
 * "husk-det-hele ved launch"-default for et nyt site. Udfyld pr. kunde:
 *   - pages, recentActivity, pastAdhocActivity, siteMetrics, monthlyUsage/Extra
 *   - technicalItems (kryds af / tilføj efterhånden som fundamentet kommer på plads)
 *   - buildPages (hvilke sider der skal bygges)
 *   - keywordNotes, analyticsNote, retainerHours, lastUpdated, siteLaunchDate, brandQueryPattern
 */

export type SeoStatus = 'done' | 'partial' | 'missing'
export type SeoPriority = 'high' | 'medium' | 'low'

export type TechnicalItem = {
	category: string
	title: string
	status: SeoStatus
	priority: SeoPriority
	finding: string
	action: string
	/**
	 * Mangler, der først er relevante senere (fx blog-sitemap før bloggen findes,
	 * sprogversioner før sprogmodulet). Tælles som "Senere" i stedet for "Mangler",
	 * så et rødt tal ikke ligner et problem.
	 */
	later?: boolean
	/** ISO-dato ('ÅÅÅÅ-MM-DD') for hvornår punktet kom på listen. Åbne punkter over 3 mdr. får et alders-mærke. */
	addedAt?: string
}

export type PageDetail = {
	name: string
	slug: string
	status: SeoStatus
	keywords: {
		primary: string
		secondary: string[]
	}
	/**
	 * Sat (ISO-dato 'ÅÅÅÅ-MM-DD') når sidens søgeord er tjekket med rigtige data
	 * (fx Ubersuggest). Undefined = stadig en hypotese. Styrer mærket ved "Søgeord".
	 */
	keywordsVerified?: string
	nextStep: string
	completedTasks: string[]
	pendingTasks: string[]
	/**
	 * Målgruppe, fx 'Privat' eller 'Erhverv'. Valgfri. Filterknapperne på "Sider &
	 * søgeord" dannes ud fra de værdier, der findes; sider uden målgruppe vises som
	 * 'Øvrige'. Har ingen sider en målgruppe, skjules filteret og kolonnen.
	 */
	segment?: string
	/** Ny side, der endnu ikke er fuldt gennemgået. Giver et "Ny side"-mærke. */
	isNew?: boolean
	/**
	 * 'noindex' = bevidst holdt ude af Google (fx en landingsside til annoncer, der
	 * ellers ville konkurrere med en anden side om samme søgeord). Giver et
	 * "Ikke indekseret"-mærke, og SEO-tjekket forventer noindex på siden.
	 */
	indexing?: 'index' | 'noindex'
	/**
	 * Forslag til title, meta og overskrifter (on-page-plan). Vises på siden under
	 * "Sider & søgeord" som Nu / Forslag. `approved` sættes, når forslaget er godkendt;
	 * indtil da står det som "Afventer godkendelse", og intet ændres på sitet.
	 */
	plan?: PagePlan
}

export type PagePlan = {
	/** ISO-dato for godkendelse. Undefined = afventer godkendelse. */
	approved?: string
	/** Sidens nuværende title og H1, så forslaget kan læses op imod dem. */
	current: { title: string; meta?: string; h1: string }
	proposed: {
		title: string
		meta: string
		h1: string
		/** Nye eller ændrede H2'ere. */
		h2?: string[]
	}
	/** Hvorfor netop dette søgeord: data fra Search Console og søgeordsværktøj. */
	why: string
}

/**
 * Søgevolumen og sværhedsgrad pr. søgeord til tabellen på "Sider & søgeord".
 * Nøglen er søgeordet præcis som i pages[].keywords (parentes-suffikser som
 * "(lavt volumen)" renses fra ved opslag). SD = SEO-sværhedsgrad 0-100, lavere er
 * lettere. Tom = kolonnerne Vol./md og SD skjules.
 */
export type KeywordMetric = { volume: number; sd: number; cpc?: number }

/** Ubersuggest, Danmark, hentet 27/11-2026. cpc i kr. (Google Ads-klikpris). */
export const keywordMetrics: Record<string, KeywordMetric> = {
	// Forside og bureau-betegnelser
	"digitalt bureau aarhus": { volume: 70, sd: 56, cpc: 144 },
	"webbureau aarhus": { volume: 140, sd: 9, cpc: 57 },
	"webbureau århus": { volume: 140, sd: 8, cpc: 103 },
	"marketingbureau aarhus": { volume: 210, sd: 39, cpc: 30 },
	"designbureau": { volume: 210, sd: 20, cpc: 26 },
	"digitalt designbureau": { volume: 70, sd: 11, cpc: 26 },
	// Webudvikling
	"hjemmeside pris": { volume: 720, sd: 11, cpc: 83 },
	"pris på hjemmeside": { volume: 1000, sd: 17, cpc: 96 },
	"hvad koster en hjemmeside": { volume: 210, sd: 17, cpc: 58 },
	"ny hjemmeside": { volume: 480, sd: 32, cpc: 73 },
	"webdesigner": { volume: 210, sd: 13, cpc: 101 },
	"udvikling hjemmeside": { volume: 390, sd: 22, cpc: 72 },
	// UI/UX
	"ui ux design": { volume: 1600, sd: 26, cpc: 31 },
	"ux designer": { volume: 590, sd: 14, cpc: 13 },
	"ui ux": { volume: 170, sd: 15, cpc: 21 },
	"ux bureau": { volume: 50, sd: 11, cpc: 18 },
	"brugeroplevelse": { volume: 90, sd: 12, cpc: 28 },
	// Branding
	"visuel identitet": { volume: 210, sd: 7, cpc: 49 },
	"branding": { volume: 590, sd: 24, cpc: 21 },
	"branding strategi": { volume: 140, sd: 12, cpc: 58 },
	"designmanual": { volume: 260, sd: 22, cpc: 37 },
	"branding bureau": { volume: 70, sd: 9, cpc: 43 },
	// Grafisk design
	"grafiker": { volume: 880, sd: 18, cpc: 14 },
	"grafisk design": { volume: 1600, sd: 17, cpc: 18 },
	"grafiker pris": { volume: 70, sd: 7, cpc: 13 },
	"freelance grafiker": { volume: 70, sd: 14, cpc: 40 },
	"grafisk bureau": { volume: 90, sd: 29, cpc: 61 },
	// WordPress
	"wordpress hjælp": { volume: 140, sd: 8, cpc: 71 },
	"hjælp til wordpress hjemmeside": { volume: 110, sd: 8, cpc: 81 },
	"wordpress vedligeholdelse": { volume: 50, sd: 9, cpc: 56 },
	"wordpress hjemmeside hjælp": { volume: 140, sd: 19, cpc: 140 },
	"wordpress support": { volume: 50, sd: 51, cpc: 88 },
	// SEO (ny side)
	"seo bureau": { volume: 590, sd: 16, cpc: 93 },
	"seo optimering": { volume: 390, sd: 8, cpc: 121 },
	"seo priser": { volume: 480, sd: 7, cpc: 91 },
	"seo ekspert": { volume: 720, sd: 19, cpc: 154 },
	"seo konsulent": { volume: 320, sd: 16, cpc: 258 },
	"seo bureau aarhus": { volume: 110, sd: 24, cpc: 213 },
	// AI Search
	"geo optimering": { volume: 110, sd: 10, cpc: 40 },
	"geo seo": { volume: 210, sd: 23, cpc: 80 },
	"generative engine optimization": { volume: 140, sd: 31, cpc: 46 },
	"hvad er geo": { volume: 110, sd: 11 },
	"ai seo": { volume: 320, sd: 58, cpc: 77 },
	// Blog
	"hvad er seo": { volume: 480, sd: 33, cpc: 22 },
	"hvad er seo optimering": { volume: 90, sd: 11, cpc: 21 },
	"seo optimering for begyndere": { volume: 70, sd: 13, cpc: 68 },
	"søgeordsanalyse": { volume: 170, sd: 14 },
	"søgemaskineoptimering tips": { volume: 880, sd: 11 },
	"seo tips": { volume: 480, sd: 69 },
	"lokal seo": { volume: 170, sd: 11 },
	"ai webdesign": { volume: 30, sd: 30, cpc: 38 },
	// Ressourcer
	"designprincipper": { volume: 140, sd: 11 },
	"gestaltlove": { volume: 1600, sd: 14 },
	"normans designprincipper": { volume: 70, sd: 18 },
	"arbejdshukommelse": { volume: 320, sd: 12 },
	"flow teori": { volume: 390, sd: 23 },
	"kognitive bias": { volume: 210, sd: 15 },
	"ockhams ragekniv": { volume: 170, sd: 24 },
	"occam's razor": { volume: 1000, sd: 48 },
	"paretoprincippet": { volume: 70, sd: 9 },
	// Øvrige
	"hjemmeside til forening": { volume: 140, sd: 8, cpc: 36 },
	"hjemmeside forening": { volume: 210, sd: 11 },
}

type RoadmapPhase = {
	title: string
	subtitle: string
	items: string[]
}

export type ActionItem = {
	title: string
	description: string
	priority: SeoPriority
	/** ISO-dato for hvornår opgaven kom på listen. */
	addedAt?: string
	/** Løst. Løste opgaver foldes væk bag en knap på Plan-fanen. */
	done?: boolean
}

/**
 * "Fokus nu" øverst i Arbejdsrum: de få ting, der skal gøres snarest, med hvem
 * og hvornår. Hold listen kort (3-5 punkter). Sæt `done: true`, når et punkt er
 * klaret; så forsvinder det, og står der ingen åbne punkter, skjules sektionen.
 */
export type FocusItem = {
	title: string
	/** Én sætning: hvorfor det er vigtigt nu, eller hvad det giver. */
	why: string
	/** Hvornår i klar tekst, fx "Snarest", "Ca. 30/10", "Når siden er live". */
	when: string
	/** true = haster (fremhæves og står først). */
	urgent?: boolean
	/** Hvem gør det, fx "Horizen" eller kundens navn. */
	who: string
	addedAt: string
	done?: boolean
}

export const focusItems: FocusItem[] = [
	{
		title: "Godkend SEO-planen side for side",
		why: "Planen under Sider & søgeord foreslår nye søgeord, titler, meta og H1 på 19 sider. Intet ændres på sitet, før den er godkendt.",
		when: "Snarest",
		who: "Andreas",
		urgent: true,
		addedAt: "2026-11-27",
	},
	{
		title: "Forsiden: \"digitalt bureau og webbureau i Aarhus\"",
		why: "\"digitalt bureau aarhus\" giver ca. 1.450 visninger om måneden på pos. 6-7, men 0 klik, og \"webbureau aarhus\" er det letteste købsord (SD 8-9). Den største og billigste gevinst på sitet.",
		when: "Lige efter godkendelse",
		who: "Horizen",
		urgent: true,
		addedAt: "2026-11-27",
	},
	{
		title: "Byg SEO-siden (/marketing/seo)",
		why: "\"seo bureau\" 590/md (SD 16), \"seo priser\" 480/md (SD 7) og \"seo optimering\" 390/md (SD 8), med klikpriser på 90-260 kr. Menupunktet findes allerede, men giver 404.",
		when: "December",
		who: "Horizen",
		addedAt: "2026-11-27",
	},
	{
		title: "Webudvikling: beslut afsnit om pris",
		why: "Prisklyngen (\"hjemmeside pris\", \"pris på hjemmeside\" m.fl., op til 1.000/md pr. variant, SD 11-17) er sitets største lette købsord. Det kræver en prisramme, som kun Andreas kan sætte.",
		when: "Ca. 15/12",
		who: "Andreas",
		addedAt: "2026-11-27",
	},
]

export type BuildPriority = 1 | 2 | 3 | 4
export type ImpactLevel = 'high' | 'medium' | 'low'

export type BuildPage = {
	name: string
	priority: BuildPriority
	/** SEO-potentiale: hvor meget trafik/synlighed siden kan give. */
	impact: ImpactLevel
	/** Hvor svært det er at rangere: low = let, high = hård konkurrence. */
	competition: ImpactLevel
	note: string
}

export type ActivityEntry = {
	date: string
	title: string
	/** **fed** markerer det vigtige, ++grøn++ en forbedring; \n giver nyt afsnit. */
	description: string
	/** Valgfri opgavetid (timer) — vises som markør på ad hoc-poster. */
	hours?: number
	/**
	 * Mærket på posten: "SEO" (direkte SEO-indsats) eller "Udvikling" (alt andet
	 * arbejde på sitet). Udelades = listen bestemmer: recentActivity er SEO,
	 * pastAdhocActivity og løste opgaver er udvikling. Sæt det kun for at
	 * overstyre, fx en ad hoc-opgave, der reelt var SEO.
	 */
	kind?: ActivityKind
	/**
	 * Valgfri gul boks under beskrivelsen: noget, vi skal tage hensyn til og
	 * holde øje med, fx en Google-opdatering, der kan flytte placeringerne.
	 * Første linje vises fremhævet som overskrift.
	 */
	notice?: string
	/** _id på den løste opgave i Studio, som posten beskriver (så den ikke står to gange). */
	taskId?: string
}

export type ActivityKind = 'seo' | 'udvikling'

/* ─── Ad hoc-opgaver (SEO-inbox) ──────────────────────────────
 *
 * Kunden opretter opgaver via formularen på "Ad hoc"-fanen → gemmes som
 * `seoInboxItem` i Sanity (status "sendt") + notifikations-mail til bureauet.
 * Bureauet triagerer status i Studio. Løste opgaver flyder over i Aktivitet.
 * Typerne matcher schemaet i src/sanity/schemaTypes/documents/seoInboxItem.ts.
 */

export type InboxStatus = 'sendt' | 'godkendt' | 'igang' | 'loest' | 'blokeret'
export type InboxPriority = 'hoej' | 'middel' | 'lav'
export type InboxHandling = 'timer5' | 'timer10' | 'estimat'

export type InboxItem = {
	_id: string
	subject: string
	message: string
	priority: InboxPriority
	handling?: InboxHandling
	status: InboxStatus
	estimateHours?: number
	fromName?: string
	fromEmail?: string
	receivedAt?: string
	/** Køb af klippekort-timer: antal timer, pris ekskl. moms og status */
	orderHours?: number
	orderPrice?: number
	orderStatus?: OrderStatus
	/** "Få en SEO-aftale" / "Opgradér": pakken, fx "Vækst" eller "Vækst → Profil" */
	seoInterest?: string
}

/** Status på en bestilling af klippekort-timer (sættes af Horizen i Studio) */
export type OrderStatus = 'bestilt' | 'faktureret' | 'betalt' | 'annulleret'

/**
 * Kundens navn og domæne: toppen og hilsenen i dashboardet, afsenderen på
 * bestillinger af klippekort-timer og mailen om dem. Udfyld pr. kunde.
 */
export const brand = {
	client: 'Horizen',
	domain: 'horizen.dk',
	/**
	 * Kundens logo øverst i mailen, når kunden bestiller timer. PNG, fordi Gmail
	 * ikke viser SVG. Lav den med `node scripts/make-email-logo.mjs <logo.svg>`,
	 * som skriver public/email/kunde-logo.png og bredde/højde, der skal stå her.
	 * Tom = kundens navn som tekst i stedet for logo.
	 */
	emailLogo: '' as string,
	emailLogoWidth: 200,
	emailLogoHeight: 42,
}

/** Fast placeholder-dato. Bump denne (og opdatér indholdet) ved hver SEO-ændring;
 *  værdien driver også "nyt siden sidst"-prikken på Studio-værktøjet. */
export const lastUpdated = '2026-11-27'

/* ─── Timetæller (retainer) ───────────────────────────────────
 *
 * Månedligt timeforbrug vises mod en fast retainer-ramme. Opdatér manuelt:
 * `monthlyUsage` = brugte retainer-timer pr. måned, `monthlyExtra` = ekstra/
 * goodwill-timer ud over rammen (vises som "uden beregning"). Nøgle: 'ÅÅÅÅ-MM'.
 */
export const retainerHours = 0 // Horizens eget site: ingen timeaftale
export const monthlyUsage: Record<string, number> = {}
export const monthlyExtra: Record<string, number> = {}

/**
 * Sidste måned med fast retainer ('ÅÅÅÅ-MM'), hvis aftalen slutter; null =
 * løbende aftale. Efter den måned er rammen 0, og måleren viser "Ingen faste
 * timer i aftalen". Skift samtidig hourModel til 'klippekort'.
 */
export const retainerEndsAfter: string | null = null

/** Månedens timeramme (0 efter retainerEndsAfter) */
export function retainerFor(monthKey: string) {
	return retainerEndsAfter && monthKey > retainerEndsAfter ? 0 : retainerHours
}

/* ─── Klippekort (købte timer) ────────────────────────────────
 *
 * Hvad timemåleren på Overblik viser:
 * - 'retainer': den faste ramme pr. måned ("Timer i november"). Standard.
 * - 'klippekort': timer tilbage af de købte timer. Timerne bruges, når kunden
 *   har brug for dem, og nulstilles ikke hver måned.
 * Kunden kan købe timer fra dashboardet i begge tilfælde ("Køb flere timer"
 * under måleren). Bestillingen gemmes som en opgave i Sanity med antal, pris
 * og status, og Horizen sætter status i Studio: Bestilt → Faktura sendt →
 * Betalt. "Betalt" lægger timerne på klippekortet. Oversigten står under
 * Kun Horizen → Klippekort, så kunden ikke ser en liste over beløb.
 */
// Standard for nye kunder (Andreas 20/11-2026): klippekort med 0 timer, dvs.
// ingen aftale om timer endnu. Kortet viser "Ingen timer endnu" og ingen
// nulstilling. Sæt 'retainer', når kunden har en fast månedlig ramme (retainerHours).
// Horizens eget site: ingen timeaftale med sig selv, så ingen timemåler (page.tsx)
export const hourModel = 'retainer' as 'klippekort' | 'retainer'

/**
 * SEO-AFTALE: ÉN indstilling styrer det hele (Andreas 20/11-2026).
 *
 * null = ingen SEO-aftale. Det er standarden for nye kunder. Når kunden har
 * skrevet under, sættes værdien til pakkens id fra seoPackages længere nede:
 * 'start' | 'vaekst' | 'profil' | 'foerende' | 'enterprise'. Så åbner alt sig.
 *
 * Med en SEO-aftale åbnes (uden står de grå med lås og en smagsprøve):
 *   Synlighed: Mål og resultater, AI-søgning, Sæsoner
 *   Besøgende: Virksomheder, Henvendelser
 *   Strategi: Plan, Sider & søgeord, Teknisk SEO, Løbende drift, Muligheder
 *   Overblik: kortet "Månedens gennemgang" (månedens tjekliste)
 * Altid åbent: Overblik, Synlighed → SEO og Sidens helbred, Besøgende → Besøg,
 * Opgaver, Aktivitet og Indbakke. Alt måles i baggrunden uanset aftale.
 *
 * Når en aftale kommer i hus, skal ud over denne værdi også: season.ts udfyldes
 * med kundens ydelser og søgetal (uden dem er fanen tom), og mål aftales til
 * "Mål og resultater". Timerne (hourModel ovenfor) er udviklingstimer og har
 * ikke noget med SEO-aftalen at gøre.
 */
export const seoPackageId: 'start' | 'vaekst' | 'profil' | 'foerende' | 'enterprise' | null = null

/** Har kunden en SEO-aftale? Afledt af seoPackageId; ret den, ikke denne. */
export const seoAgreement: boolean = seoPackageId !== null

/**
 * SÆRAFTALE (Andreas 20/11-2026): kunder fra før pakkerne, som har fuld adgang
 * til dashboardet uden en SEO-pakke.
 *
 * null = ingen særaftale (standard). Med en særaftale:
 *   - alle faner er åbne, som med en SEO-pakke
 *   - kunden ser intet pakkemærke, men "Få en SEO-aftale" står stadig, så de
 *     kan gå over på en pakke
 *   - kun Horizen ser et lille mærke "Særaftale" på Overblik (ingen note: kunden
 *     må aldrig kunne se, hvorfor de har en særaftale)
 *   - Månedens tjekliste er der, som ved alle SEO-aftaler: et redskab, vi kan
 *     bruge, ikke et løfte om en gennemgang hver måned (Andreas 20/11-2026)
 * Sætter kunden over på en pakke: sæt seoPackageId og specialDeal = false.
 */
// Horizens eget site: alle faner åbne uden SEO-pakke
export const specialDeal: boolean = true

/**
 * Skjul "Få en SEO-aftale" (Andreas 20/11-2026). Til særaftale-kunder, der
 * allerede får SEO på deres faste timer (fx ACP og Seitz): de skal ikke tilbydes
 * en pakke, og flere timer købes med "Køb flere udviklingstimer". Pakkerne
 * gælder nye kunder. false = linket står, når kunden ikke har en SEO-pakke.
 */
// Horizens eget site: Horizen tilbyder ikke sig selv en SEO-aftale
export const seoOfferHidden: boolean = true

/** Om "Få en SEO-aftale" vises: kun uden SEO-pakke, og når det ikke er slået fra */
export const showSeoOffer: boolean = !seoAgreement && !seoOfferHidden

/**
 * Klippekort-timer købt UDEN om dashboardet (fx aftalt på et møde), fx
 * { date: '2026-12-02', hours: 10 }. Bestillinger fra dashboardet tæller
 * automatisk med, når de står som "Betalt" i Studio.
 */
export const klippekortKoeb: { date: string; hours: number; note?: string }[] = []

/**
 * Brugte klippekort-timer pr. måned (nøgle = 'ÅÅÅÅ-MM'). Holdes adskilt fra
 * monthlyUsage, så retainer-timer ikke trækkes fra klippekortet.
 */
export const klippekortForbrug: Record<string, number> = {}

/** Klippekortets saldo: købt, brugt og tilbage. `paidOrders` = betalte bestillinger fra dashboardet (timer). */
export function klippekortStatus(paidOrders = 0) {
	const total = klippekortKoeb.reduce((a, k) => a + k.hours, 0) + paidOrders
	const used = Object.values(klippekortForbrug).reduce((a, b) => a + b, 0)
	return { total, used, left: Math.max(0, total - used) }
}

/**
 * Timer til klippekortet, som kunden kan købe fra dashboardet: en skyder fra
 * 1 til 20 timer, 900 kr./time (templatens grundpris; ret pr. kunde). Fra 10
 * timer gives 10 % rabat, ved 20 timer 20 %. Højst 20 timer pr. bestilling.
 * Prisen regnes igen på serveren (src/lib/hourOrderMail.ts), og der betales
 * ikke på sitet: Horizen sender en faktura.
 */
export const hourPackages = {
	pricePerHour: 900,
	min: 1,
	max: 20,
	/** Udgangspunkt på skyderen */
	start: 10,
	/** Genvejskort over skyderen */
	presets: [1, 10, 20],
	/** Rabattrin: fra så mange timer gælder rabatten (højeste trin vinder) */
	tiers: [
		{ from: 10, discount: 0.1 },
		{ from: 20, discount: 0.2 },
	],
	note: 'Priserne er ekskl. moms. Timerne bruges på rettelser, nye funktioner og SEO på hjemmesiden.',
}

/**
 * SEO-pakker (Andreas 20/11-2026): SEO sælges som faste pakker, ikke timer.
 * Udviklingstimer holdes adskilt og sælges som timer (hourPackages ovenfor).
 * Vises i vinduet "Interesseret i en SEO-aftale" på de låste faner
 * (SeoLocked.tsx). Priser pr. måned ekskl. moms; ret pr. kunde her.
 * `hours` er pakkens ANBEFALEDE timer om måneden og vises for kunden
 * (Andreas 25/11-2026, prototype): kunden kan skrue timerne op og ned i
 * vinduet i stedet for at springe til en anden pakke. Se seoPackagePrice.
 *
 * Ingen faste kvoter på indhold (Andreas 20/11-2026): nye sider og blogindlæg
 * laves, når de giver mest effekt, så pakkerne beskrives med det tekniske
 * SEO-arbejde, ikke med "ét blogindlæg om måneden". Lov aldrig placeringer som
 * "nummer ét": resultatet afhænger også af, hvor meget konkurrenterne investerer.
 */
export type SeoPackage = {
	id: string
	name: string
	/** Pris pr. måned ekskl. moms; null = efter aftale */
	price: number | null
	/** Vises foran prisen, fx "Fra" */
	pricePrefix?: string
	fits: string
	includes: string[]
	badge?: string
	hours?: number
}

/**
 * Ingen binding (Andreas 20/11-2026): en måneds opsigelse, og vi ANBEFALER at
 * give det mindst recommendedMonths, før resultatet vurderes. Det tunge arbejde
 * i starten (analyse og opsætning) dækkes af en opstart, som står i tilbuddet.
 */
export const seoPackageTerms = {
	recommendedMonths: 6,
	noticeMonths: 1,
	note: 'Priser pr. måned ekskl. moms. Opstart og eventuelle udviklingstimer står i tilbuddet.',
}

/**
 * SEO-timeprisen (Andreas 25/11-2026): samme 900 kr. som udviklingstimerne.
 * Alle pakkepriser er timer × timepris, så regnestykket altid går op, også når
 * kunden skruer timerne op eller ned.
 */
export const seoHourPrice = hourPackages.pricePerHour

export const seoPackages: SeoPackage[] = [
	{
		id: 'start',
		name: 'Start',
		price: 3 * seoHourPrice,
		fits: 'Til den lokale virksomhed, der vil findes i sit eget område, fx én by. Passer bedst, hvor konkurrencen lokalt er til at overskue.',
		includes: [
			'Teknisk SEO-tjek hver måned: fejl, døde links og sider, Google ikke kan finde',
			'Core Web Vitals: hastigheden, som Google selv måler',
			'Lokal SEO: Google-profilen og ens kontaktoplysninger overalt',
			'Titler og beskrivelser, der matcher det, jeres kunder søger efter',
			'Fuld adgang til SEO-dashboardet',
		],
		hours: 3,
	},
	{
		id: 'vaekst',
		name: 'Vækst',
		price: 6 * seoHourPrice,
		badge: 'Mest valgt',
		fits: 'Til virksomheden, der vil ud over sit lokalområde: flere byer, flere ydelser eller hele landet. Valget for de fleste, når lokal synlighed ikke er nok.',
		includes: [
			'Alt i Start',
			'Strukturerede data (schema): Google forstår, hvem I er, og hvad I tilbyder',
			'Intern linkstruktur: styrken samles på de sider, der skal sælge',
			'Søgeintention: hver side svarer på det, folk faktisk leder efter',
			'Synlighed i AI-søgning som ChatGPT, Perplexity og Googles AI-svar',
		],
		hours: 6,
	},
	{
		id: 'profil',
		name: 'Profil',
		price: 12 * seoHourPrice,
		fits: 'Til virksomheden, der vil stå stærkt på landsplan eller i en hel region, eller er i en branche med hård konkurrence.',
		includes: [
			'Alt i Vækst',
			'Indeksering og crawl: Google bruger tiden på de rigtige sider',
			'Kannibalisering: jeres egne sider konkurrerer ikke om de samme søgninger',
			'E-E-A-T: den ekspertise og troværdighed, Google belønner',
			'Linkprofil og omtale fra relevante sider',
			'Statusmøde hver måned',
		],
		hours: 12,
	},
	{
		id: 'foerende',
		name: 'Førende',
		price: 20 * seoHourPrice,
		fits: 'Til virksomheden med store ambitioner: mange sider og ydelser eller en større webshop, hvor det tekniske skal sidde lige i skabet.',
		includes: [
			'Alt i Profil',
			'Konkurrent- og SERP-overvågning hver måned',
			'Konverteringsoptimering: flere besøgende bliver til henvendelser',
			'Strategimøde hvert kvartal',
			'Førsteprioritet på opgaver',
		],
		hours: 20,
	},
	{
		id: 'enterprise',
		name: 'Enterprise',
		price: 30000,
		pricePrefix: 'Fra',
		fits: 'Til de helt store sites med hundredvis eller tusindvis af sider, fx store webshops, og til flere markeder eller sprog.',
		includes: [
			'Alt i Førende',
			'Hreflang og SEO på flere sprog og markeder',
			'Teknisk SEO på store sites: crawl-budget, logfiler og migreringer',
			'Fast kontaktperson og et team efter behov',
			'Strategi og mål aftalt med ledelsen',
		],
	},
]

/**
 * Justérbare timer i SEO-pakkerne (Andreas 25/11-2026, prototype): "så trækker
 * vi bare en time fra". Prisen er timer × seoHourPrice, så samme pakke med
 * færre timer bliver billigere uden rabat på timeprisen.
 */
export const seoHourStep = 1
/**
 * Laveste antal timer i en pakke (Andreas 25/11-2026): lige over pakken under,
 * så ingen kan få fx Profils indhold til Starts pris ved at skrue ned.
 * Den mindste pakke kan højst gå ned til seoHourFloor.
 */
export const seoHourFloor = 2
export function seoHourMin(p: SeoPackage) {
	const prev = seoPackages[seoPackages.indexOf(p) - 1]
	return prev?.hours ? prev.hours + seoHourStep : seoHourFloor
}
/** Højeste antal timer i en pakke: lige under næste pakke (ellers +10 t) */
export function seoHourMax(p: SeoPackage) {
	const next = seoPackages[seoPackages.indexOf(p) + 1]
	if (!p.hours) return 0
	return next?.hours ? next.hours - seoHourStep : p.hours + 10
}
export function seoPackagePrice(p: SeoPackage, hours = p.hours): number | null {
	if (p.price == null || !p.hours || hours == null) return p.price
	return hours * seoHourPrice
}

/**
 * Introtilbud (Andreas 25/11-2026, model C "bonustimer"): nye kunder får 30 %
 * flere timer de første 6 måneder til samme pris. Ingen rabat i kroner, så
 * prisen er den samme hele vejen, og der kommer intet prischok i måned 7.
 * Gælder ved de anbefalede timer eller flere, ikke når kunden skruer ned.
 * Ikke ved opgradering af en eksisterende aftale. Sæt percent: 0 for at slå fra.
 */
export const seoIntroBonus = { percent: 0.3, months: 6 }

/** Bonustimer om måneden i introperioden (hele timer, mindst 1); 0 = ingen */
export function seoBonusHours(p: SeoPackage, hours = p.hours): number {
	if (!seoIntroBonus.percent || !p.hours || hours == null || hours < p.hours) return 0
	return Math.max(1, Math.round(hours * seoIntroBonus.percent))
}

/**
 * Introtilbuddet for en kunde MED aftale (Andreas 25/11-2026). Sæt
 * seoAgreementStart ('ÅÅÅÅ-MM-DD'), når aftalen begynder; så regner dashboardet
 * selv resten ud. Perioden er de seoIntroBonus.months kalendermåneder fra
 * startmåneden, og bonustimerne stopper automatisk bagefter.
 * Bonustimerne LÅSES til det, kunden startede med: seoIntroBonusAgreed, eller
 * (null) regnet ud fra pakken og retainerHours. Skruer kunden op undervejs,
 * er de nye timer almindelige, betalte timer. Vises på timekortet på Overblik
 * som lilla timer med start- og slutdato.
 */
export const seoAgreementStart: string | null = null
export const seoIntroBonusAgreed: number | null = null

const addMonths = (key: string, n: number) => {
	const [y, m] = key.split('-').map(Number)
	const d = new Date(Date.UTC(y, m - 1 + n, 1))
	return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`
}

/** Introtilbuddet i en given måned ('ÅÅÅÅ-MM'); null = intet tilbud den måned */
export function seoIntroFor(monthKey: string): { hours: number; start: string; end: string } | null {
	if (!seoAgreementStart || !seoIntroBonus.months) return null
	const pkg = seoPackages.find((p) => p.id === seoPackageId)
	const hours = seoIntroBonusAgreed ?? (pkg ? seoBonusHours(pkg, retainerHours) : 0)
	if (!hours) return null
	const startMonth = seoAgreementStart.slice(0, 7)
	const lastMonth = addMonths(startMonth, seoIntroBonus.months - 1)
	if (monthKey < startMonth || monthKey > lastMonth) return null
	// Sidste dag i den sidste måned
	const [y, m] = lastMonth.split('-').map(Number)
	const end = new Date(Date.UTC(y, m, 0)).toISOString().slice(0, 10)
	return { hours, start: seoAgreementStart, end }
}

/** Rabatten for et antal timer (0, 0,1 eller 0,2) */
export function hourDiscount(hours: number) {
	return hourPackages.tiers.reduce((d, t) => (hours >= t.from ? t.discount : d), 0)
}

/**
 * Hvor mange af månedens timer (monthlyUsage) der gik til udvikling af sitet
 * (nye funktioner, Studio, rettelser). Resten tæller som SEO. Vises som kortet
 * "Hvad timerne er gået til" øverst i Aktivitet → Samlet oversigt. Nøgle:
 * 'ÅÅÅÅ-MM'. Tom = kortet skjules; en måned med ren SEO skrives som 0.
 */
export const monthlyDevelopment: Record<string, number> = {}

/* ─── Sidens helbred (Performance) ───────────────────────────────
 *
 * Forsiden måles automatisk den 3. i hver måned. Kunden kan også selv trykke
 * "Mål nu" (giver en følelse af kontrol og en grund til at komme tilbage);
 * der står, hvornår der sidst blev målt og af hvem. Sæt til false, hvis kun
 * Horizen skal have knappen. Udviklingen regnes stadig måned for måned.
 */
export const healthCheckCustomerCanRun = true

/**
 * "Anmod om optimering" under Sidens helbred: timeskønnet, kunden ser
 * ("ca. 1 times arbejde"). Anmodningen bliver en opgave under Opgaver.
 * 0 = knappen vises ikke.
 */
export const healthOptimizeHours = 1

/**
 * GENERISK launch-/SEO-tjekliste — templatens default. Dækker et nyt site fra
 * teknisk fundament (før launch) over indeksering (ved launch) til løbende
 * optimering (efter launch). Statusserne er sat konservativt for et frisk site:
 * "partial" = templaten scaffolder det, men det skal verificeres/tilpasses pr.
 * kunde; "missing" = skal sættes op pr. kunde. Kryds af til "done" når det er
 * verificeret på det konkrete site.
 */
export const technicalItems: TechnicalItem[] = [
	{
		category: 'Sitemap',
		title: 'Dynamisk sitemap (sitemap.xml)',
		status: 'partial',
		priority: 'high',
		finding:
			'Sitet har et dynamisk src/app/sitemap.ts, der dækker sider og blogindlæg fra Sanity.',
		action:
			'Verificér at alle vigtige sider er med, og indsend sitemap.xml i Search Console (se Plan → Action items).',
	},
	{
		category: 'Robots',
		title: 'robots.txt',
		status: 'partial',
		priority: 'high',
		finding:
			'src/app/robots.ts er på plads: allow /, disallow /dashboard + /admin + /api, og peger på sitemap.',
		action:
			'Sæt NEXT_PUBLIC_BASE_URL, så sitemap- og host-URL i robots peger på det rigtige domæne.',
	},
	{
		category: 'Metadata',
		title: 'metadataBase + canonical',
		status: 'missing',
		priority: 'high',
		finding:
			'Uden metadataBase kan Open Graph-/canonical-URL’er med relative stier ikke resolve korrekt.',
		action:
			'Sæt metadataBase: new URL(BASE_URL) i root-metadata, og sørg for en self-canonical pr. side.',
	},
	{
		category: 'Metadata',
		title: 'Per-side title + meta description',
		status: 'missing',
		priority: 'high',
		finding:
			'Nye sider mangler ofte unikke, søgeordsbærende titler og beskrivelser.',
		action:
			'Skriv unikke title + meta description pr. side (Metadata-feltet i Studio). Overvej en title.template.',
	},
	{
		category: 'Metadata',
		title: 'OG-delebillede',
		status: 'missing',
		priority: 'medium',
		finding:
			'Uden et Open Graph-billede ser links tomme/kedelige ud når de deles på sociale medier.',
		action:
			'Kobl et OG-billede på delings-metadata (fx en /api/og-route eller et statisk billede). Kræver metadataBase.',
	},
	{
		category: 'Strukturerede data (JSON-LD)',
		title: 'Organization / relevant JSON-LD',
		status: 'missing',
		priority: 'medium',
		finding:
			'Ingen strukturerede data endnu. Organization/WebSite-schema hjælper Google med at forstå brandet.',
		action:
			'Tilføj Organization + WebSite JSON-LD på forsiden, og udbyg med sidetype-relevant schema (Article, Product, Event m.fl.).',
	},
	{
		category: 'Billeder',
		title: 'Alt-tekster',
		status: 'missing',
		priority: 'medium',
		finding:
			'Informative billeder uden beskrivende alt-tekst svækker både tilgængelighed og billed-SEO.',
		action:
			'Gennemgå billederne: dekorative kan beholde alt="", informative får beskrivende alt-tekst.',
	},
	{
		category: 'Overskrifter',
		title: 'Unik H1 + semantisk hierarki',
		status: 'partial',
		priority: 'medium',
		finding:
			'Én tydelig H1 pr. side og et logisk h2/h3-hierarki er afgørende for både SEO og tilgængelighed.',
		action:
			'Verificér pr. side at der er præcis én H1, og at underoverskrifter følger et logisk niveau.',
	},
	{
		category: 'Fejlsider',
		title: '404-side',
		status: 'partial',
		priority: 'low',
		finding:
			'Sitet har en not-found.tsx. En god 404 fastholder besøgende der rammer en død URL.',
		action:
			'Tilpas 404-sidens indhold og links (fx til forside og de vigtigste sektioner).',
	},
	{
		category: 'Rendering',
		title: 'SSG/ISR-prerendering',
		status: 'partial',
		priority: 'high',
		finding:
			'Statisk prerendering (SSG) med ISR giver hurtige, indekserbare sider. Dynamiske ruter kræver generateStaticParams.',
		action:
			'Verificér at [slug]-ruter har generateStaticParams, og at revalidate/ISR er sat. Undgå unødig force-dynamic på offentlige sider.',
	},
	{
		category: 'Måling',
		title: 'Google Search Console',
		status: 'missing',
		priority: 'high',
		finding:
			'Uden Search Console er der intet nulpunkt, og man kan ikke se hvad der virker.',
		action:
			'Opret en Domæne-property (DNS TXT-verificering) og indsend sitemap.xml. Fundamentet for al måling.',
	},
	{
		category: 'Måling',
		title: 'Google Analytics 4 + cookie-samtykke',
		status: 'missing',
		priority: 'medium',
		finding:
			'GA4 viser adfærd PÅ sitet (klik, henvendelser). Kræver en samtykkeløsning for at være lovlig i EU.',
		action:
			'Opsæt GA4 og et cookie-samtykke (Consent Mode v2), så måling først sker efter samtykke.',
	},
	{
		category: 'Performance',
		title: 'Core Web Vitals',
		status: 'partial',
		priority: 'low',
		finding:
			'LCP, INP og CLS påvirker både brugeroplevelse og ranking. next/image og next/font giver et godt udgangspunkt.',
		action:
			'Kør en Lighthouse/CWV-måling efter de første rigtige besøg og ret de største flaskehalse.',
	},
	{
		category: 'Indhold',
		title: 'Intern linking',
		status: 'missing',
		priority: 'medium',
		finding:
			'Intern linking spreder autoritet mellem sider og hjælper Google med at finde og forstå indholdet.',
		action:
			'Byg naturlige interne links mellem relaterede sider (fx fra blog til service-/produktsider).',
	},
]

export const keywordNotes =
	'Strategi (27/11-2026): hver side går efter det stærkeste ord i sin kategori, målt på søgevolumen, sværhedsgrad (SD), klikpris og om sitet allerede rangerer. Forsiden er "digitalt bureau og webbureau i Aarhus", SEO-siden tager "seo bureau", og ingen to sider går efter samme ord. Vol./md og SD er fra Ubersuggest (Danmark); visninger og positioner er fra Search Console (seneste 3 måneder). Ubersuggest undervurderer lokale ord: "digitalt bureau aarhus" står til 70/md, men giver ca. 1.450 visninger om måneden i Search Console. Forslagene afventer godkendelse, og intet er ændret på sitet endnu.'

export const pages: PageDetail[] = [
	/* ── Forside ─────────────────────────────────────────────── */
	{
		name: "Forsiden",
		slug: "/",
		status: "partial",
		segment: "Kerne",
		keywords: {
			primary: "digitalt bureau aarhus",
			secondary: ["webbureau aarhus", "webbureau århus", "digital marketing bureau aarhus", "marketingbureau aarhus"],
		},
		keywordsVerified: "2026-11-27",
		nextStep:
			"Forsiden skal være \"digitalt bureau og webbureau i Aarhus\". Uden \"design\": den betegnelse var aldrig en søgning. \"digitalt bureau aarhus\" er det, der har mest varme i virkeligheden (ca. 1.450 visninger om måneden, pos. 6-7), og \"webbureau aarhus\" er det letteste købsord (SD 8-9). Marketing-, SEO- og AI-bureau er vejet og fravalgt til forsiden. Afventer godkendelse.",
		completedTasks: [
			"Title-tag opdateret med primary keyword",
			"Meta description med 8+ års erfaring + service-paletten",
			"Schema.org ProfessionalService + PostalAddress (Aarhus) + hasOfferCatalog",
			"Trustpilot review-schema: AggregateRating + Review-objekter",
			"Google Tag Manager + GA4 lazy-loaded",
			"Bureau-betegnelser sammenlignet: digitalt, web, marketing, SEO, reklame, design og AI (27/11)",
		],
		pendingTasks: [
			"Godkend betegnelsen og forslaget til title, meta og H1",
			"Ret title, meta og H1 i koden (og footer-beskrivelse og schema-description, så de siger det samme)",
			"Interne links fra Om os, cases og blog med ankerteksten \"digitalt bureau i Aarhus\"",
			"Mål klik og position på begge klynger 4 uger efter ændringen",
		],
		plan: {
			current: {
				title: "Digitalt design bureau i Aarhus, Horizen",
				meta: "Digitalt design bureau i Aarhus med 8+ års erfaring. Vi laver hjemmesider, branding og UI/UX, og AI er værktøjet, der gør, at vi kan levere mere.",
				h1: "Digitalt design bureau",
			},
			proposed: {
				title: "Digitalt bureau og webbureau i Aarhus | Horizen",
				meta: "Horizen er et digitalt bureau og webbureau i Aarhus. Vi bygger hjemmesider og står for SEO, branding og UI/UX, så I bliver fundet i Google og AI-søgning.",
				h1: "Digitalt bureau i Aarhus",
				h2: ["Services: \"Hjemmesider, SEO og design fra ét bureau\""],
			},
			why: "Bureau-betegnelser for Aarhus sammenlignet (Ubersuggest vol./md og SD, Search Console-visninger på 3 mdr. og position): \"digitalt bureau aarhus\" 70/SD 56, men 4.371 visninger på fire stavemåder, pos. 6-7. Ubersuggest undervurderer den kraftigt. \"webbureau aarhus\" + \"århus\" 140+140/SD 8-9, 779 visninger, pos. 43-49. \"marketingbureau aarhus\" 210/SD 39 og \"marketing bureau aarhus\" 170/SD 51, 683 visninger, pos. 19-48. \"digital marketing bureau aarhus\" 731 visninger, pos. 15,5. \"seo bureau aarhus\" 110/SD 24 (hører til SEO-siden, så de to sider ikke konkurrerer). \"reklamebureau aarhus\" 110/SD 25. \"ai bureau\" 30/SD 33. \"digital design bureau\" 70/SD 71. Konklusion: digitalt bureau har mest varme og er tættest på top 3; webbureau er lettest og har tydeligst købsintention. Begge står i title og meta.",
		},
	},

	/* ── Ydelsessider ────────────────────────────────────────── */
	{
		name: 'Webudvikling',
		slug: '/services/webudvikling',
		status: 'partial',
		segment: 'Ydelser',
		keywords: {
			primary: 'hjemmeside pris',
			secondary: ['pris på hjemmeside', 'hvad koster en hjemmeside', 'ny hjemmeside', 'webdesigner', 'udvikling hjemmeside'],
		},
		keywordsVerified: '2026-11-27',
		nextStep:
			'Gå efter priskluster: "hjemmeside pris" og dens varianter er den største købsklynge i hele researchen (op til ca. 1.000/md pr. variant, SD 11-19). Det kræver en ny sektion om pris på siden. Afventer godkendelse og en prisramme.',
		completedTasks: [
			'Search Console- og Ubersuggest-research (juli)',
			'Title og meta med "ny hjemmeside" (juli)',
			'Søgeord tjekket bredt igen (27/11): skift til priskluster foreslået',
		],
		pendingTasks: [
			'Beslut prisramme til sektionen "Hvad koster en ny hjemmeside?"',
			'Skriv sektionen: hvad prisen afhænger af, og hvad der er med',
			'Ret title, meta og H1 i src/data/services/webudvikling.ts',
			'FAQPage-schema på prisspørgsmålene',
		],
		plan: {
			current: {
				title: 'Ny hjemmeside, bygget til at holde | Horizen',
				meta: 'Professionel hjemmeside med Next.js og React. 100-300 timers teknisk fundament. Webudvikling der konverterer, performer og holder i årevis.',
				h1: 'Hjemmesider er blevet en commodity. Vi kombinerer erfaring med AI, ikke omvendt.',
			},
			proposed: {
				title: 'Hvad koster en ny hjemmeside? Priser og proces | Horizen',
				meta: 'Se hvad en ny hjemmeside koster, og hvad prisen dækker: design, udvikling, SEO og et teknisk fundament, der holder i årevis. Webbureau i Aarhus.',
				h1: 'En ny hjemmeside, bygget til at holde.',
				h2: [
					'Ny sektion: "Hvad koster en ny hjemmeside?" med prisramme',
					'Ny sektion: "Hvad får du for prisen?"',
					'"Hjemmesider er blevet en commodity. Vi kombinerer erfaring med AI, ikke omvendt." flyttes ned som intro under H1',
				],
			},
			why: 'Ubersuggest: "hjemmeside pris" 720/md (SD 11), "pris for hjemmeside" 880 (SD 11), "pris på hjemmeside" 1.000 (SD 17) og "hvad koster en hjemmeside" 210 (SD 17), alle med klikpris 58-96 kr. Varianterne overlapper, så den reelle samlede volumen er lavere end summen, men klyngen er stadig sitets største lette købsord. "ny hjemmeside" (480/md, SD 32) står fortsat i title og H1. "webdesigner" (210/md, SD 13) er et godt sekundært ord. Forslaget siger "moderne kode" frem for Next.js og React, i tråd med reglen om ikke at nævne webstack-produkter.',
		},
	},
	{
		name: 'UI/UX Design',
		slug: '/services/ui-ux-design',
		status: 'missing',
		segment: 'Ydelser',
		keywords: {
			primary: 'ui ux design',
			secondary: ['ux designer', 'ui ux', 'ux bureau', 'brugeroplevelse'],
		},
		keywordsVerified: '2026-11-27',
		nextStep:
			'Title er i dag kun "UI/UX Design | Horizen". Udvid title og meta med "UX designer", og ret stavefejlen "siste handoff". Kategorien har lav klikpris (4-21 kr.), så den giver mere synlighed end salg. Afventer godkendelse.',
		completedTasks: ['Søgeord tjekket bredt i Ubersuggest og Search Console (27/11)'],
		pendingTasks: [
			'Godkend forslaget til title, meta og H1',
			'Ret stavefejl: H2 "Fra første sketch til siste handoff" skal være "sidste"',
			'Ret title, meta og H1 i src/data/services/ui-ux-design.ts',
			'Link til designprincipperne fra siden (de rangerer allerede)',
		],
		plan: {
			current: {
				title: 'UI/UX Design | Horizen',
				meta: 'Strategisk UX og håndværksbåret UI. Brugerflow, hierarki, typografi og mikrointeraktioner. Design der både virker og ser rigtigt ud.',
				h1: 'UI/UX baseret på brugeradfærd og data. Ikke subjektive holdninger.',
			},
			proposed: {
				title: 'UI/UX design og UX designer i Aarhus | Horizen',
				meta: 'UI/UX design bygget på brugeradfærd og data. Vores UX designere laver brugerflow, prototyper og design til hjemmesider, apps og platforme.',
				h1: 'UI/UX design baseret på brugeradfærd og data. Ikke subjektive holdninger.',
				h2: ['"Fra første sketch til sidste handoff" (stavefejl rettet)'],
			},
			why: 'Ubersuggest: "ui ux design" 1.600/md (SD 26) og "ux designer" 590/md (SD 14). En del af søgningerne handler om job og uddannelse, men begge er realistiske at rangere på, og siden ligger allerede på pos. 3,6 på sine få visninger. "ux bureau" (50/md, SD 11) er den rene købssøgning. H1 ændres kun med ét ord ("design").',
		},
	},
	{
		name: 'Branding',
		slug: '/services/branding',
		status: 'missing',
		segment: 'Ydelser',
		keywords: {
			primary: 'visuel identitet',
			secondary: ['branding', 'branding strategi', 'designmanual', 'branding bureau'],
		},
		keywordsVerified: '2026-11-27',
		nextStep:
			'"visuel identitet" er sitets letteste kommercielle ord (SD 7) og præcis det, siden sælger. Det skal i title, H1 og første afsnit. Afventer godkendelse.',
		completedTasks: ['Slug omdøbt fra "branding-logo" til "branding"', 'Søgeord tjekket bredt i Ubersuggest og Search Console (27/11)'],
		pendingTasks: [
			'Godkend forslaget til title, meta og H1',
			'Ret title, meta og H1 i src/data/services/branding.ts',
			'Nævn "designmanual" i leverancerne (i dag "brandguide")',
			'Link fra Never Another-casen med ankerteksten "visuel identitet"',
		],
		plan: {
			current: {
				title: 'Branding | Horizen',
				meta: 'Holdbar visuel identitet bygget på strategi og fundament. Logo, farver, typografi, tone of voice og brandguide. Design der holder.',
				h1: 'Branding starter ikke med et logo. Det starter med hvem I er.',
			},
			proposed: {
				title: 'Branding og visuel identitet i Aarhus | Horizen',
				meta: 'En visuel identitet bygget på en branding strategi: logo, farver, typografi, tone of voice og en designmanual, I kan arbejde videre med.',
				h1: 'En visuel identitet starter ikke med et logo. Den starter med, hvem I er.',
			},
			why: 'Ubersuggest: "visuel identitet" 210/md, SD 7, klikpris ca. 49 kr. "branding" 590/md (SD 24) er bredt, men realistisk som sekundært. "branding strategi" 140/md (SD 12) og "designmanual" 260/md (SD 22) er tæt på et køb. "branding bureau" (70/md, SD 9) bliver sekundært. H1 beholder sin pointe; kun ordet "branding" byttes ud med "en visuel identitet".',
		},
	},
	{
		name: 'Grafisk Design',
		slug: '/services/grafisk-design',
		status: 'missing',
		segment: 'Ydelser',
		keywords: {
			primary: 'grafiker',
			secondary: ['grafisk design', 'grafiker pris', 'freelance grafiker', 'grafisk bureau'],
		},
		keywordsVerified: '2026-11-27',
		nextStep:
			'Folk søger "grafiker" (880/md, SD 18), ikke "grafisk bureau" (90/md). Gør "grafiker" til hovedord og tilføj en kort sektion om pris ("grafiker pris", SD 7). Afventer godkendelse.',
		completedTasks: ['Søgeord tjekket bredt i Ubersuggest og Search Console (27/11)'],
		pendingTasks: [
			'Godkend forslaget til title, meta og H2',
			'Ret title og meta i src/data/services/grafisk-design.ts',
			'Ny kort sektion: "Hvad koster en grafiker?"',
		],
		plan: {
			current: {
				title: 'Grafisk Design | Horizen',
				meta: 'Plakater, kampagner, sociale medier, præsentationer og print. Grafisk design der bærer brandet videre uden at fortynde det.',
				h1: 'Branding er strategien. Grafisk design er håndværket.',
			},
			proposed: {
				title: 'Grafiker og grafisk design i Aarhus | Horizen',
				meta: 'Brug for en grafiker? Vi laver plakater, kampagner, sociale medier, præsentationer og print, der bærer jeres brand videre uden at fortynde det.',
				h1: 'Branding er strategien. Grafisk design er håndværket.',
				h2: ['Ny sektion: "Hvad koster en grafiker?"'],
			},
			why: 'Ubersuggest: "grafiker" 880/md (SD 18), "grafiker pris" 70/md (SD 7), "freelance grafiker" 70/md (SD 14). "grafisk design" (1.600/md) og "grafisk designer" (1.300/md, SD 38) er mest job og uddannelse, så de bliver sekundære. H1 indeholder allerede "grafisk design" og beholdes.',
		},
	},
	{
		name: 'WordPress',
		slug: '/services/wordpress',
		status: 'missing',
		segment: 'Ydelser',
		keywords: {
			primary: 'wordpress hjælp',
			secondary: ['hjælp til wordpress hjemmeside', 'wordpress vedligeholdelse', 'wordpress hjemmeside hjælp', 'wordpress support'],
		},
		keywordsVerified: '2026-11-27',
		nextStep:
			'Gå efter driftklyngen med "wordpress hjælp" som hovedord (SD 8, klikpris 70-140 kr.). Siden ligger allerede på pos. 3,6 for "wordpress vedligeholdelse", som bliver i title. Afventer godkendelse.',
		completedTasks: ['Søgeord tjekket bredt i Ubersuggest og Search Console (27/11)'],
		pendingTasks: [
			'Godkend forslaget til title, meta og H1',
			'Ret title, meta og H1 i src/data/services/wordpress.ts',
			'FAQ: "Hvad koster hjælp til WordPress?"',
		],
		plan: {
			current: {
				title: 'WordPress support & vedligehold | Horizen',
				meta: 'Vi tager over hvor andre slap. Sikkerhed, opdateringer, backup, performance og småfejl. Din WordPress-side skal være klar når kunden kommer forbi.',
				h1: 'WordPress driver over 40% af alle hjemmesider. De færreste får det fulde potentiale ud.',
			},
			proposed: {
				title: 'WordPress hjælp og vedligeholdelse | Horizen',
				meta: 'Hjælp til WordPress, når noget driller, og vedligeholdelse, så det ikke sker igen: opdateringer, sikkerhed, backup, hastighed og småfejl.',
				h1: 'Hjælp til WordPress. De færreste får det fulde potentiale ud af platformen.',
				h2: ['Ny FAQ: "Hvad koster hjælp til WordPress?"'],
			},
			why: 'Ubersuggest: "wordpress hjælp" 140/md (SD 8), "hjælp til wordpress hjemmeside" 110/md (SD 8), "wordpress hjemmeside hjælp" 140/md (SD 19) og "wordpress vedligeholdelse" 50/md (SD 9). Search Console: siden ligger på pos. 3,6 for "wordpress vedligeholdelse". Prisklyngen "wordpress hjemmeside pris" (op til 320/md, SD 6) er udeladt, fordi Horizen ikke bygger nye WordPress-sider. Den kan tages med, hvis det ændrer sig.',
		},
	},

	/* ── Marketing ───────────────────────────────────────────── */
	{
		name: 'SEO (ny side)',
		slug: '/marketing/seo',
		status: 'missing',
		isNew: true,
		segment: 'Marketing',
		keywords: {
			primary: 'seo bureau',
			secondary: ['seo optimering', 'seo priser', 'seo ekspert', 'seo konsulent', 'seo bureau aarhus'],
		},
		keywordsVerified: '2026-11-27',
		nextStep:
			'Den nye side med størst værdi på hele sitet. SEO-klyngen er stor, let og dyr i Google Ads: "seo bureau" 590/md (SD 16), "seo priser" 480/md (SD 7), "seo optimering" 390/md (SD 8). Menupunktet findes allerede og giver 404. Byg den med cases som bevis og jeres SEO-pakker som priser. Afventer beslutning.',
		completedTasks: ['Søgeord tjekket bredt i Ubersuggest og Search Console (27/11)'],
		pendingTasks: [
			'Beslut adresse: /marketing/seo (som menuen) eller /services/seo',
			'Beslut om siden skal vise SEO-pakkerne med priser (de findes allerede i dashboardet)',
			'Skriv indholdet med ydelsessidernes byggeklodser',
			'Fjern "Under opbygning" i menuen, tilføj til sitemap',
			'Link fra "Hvad er SEO?" og "5 SEO-fejl" til siden',
		],
		plan: {
			current: { title: '(siden findes ikke)', h1: '(siden findes ikke)' },
			proposed: {
				title: 'SEO bureau i Aarhus: SEO optimering og priser | Horizen',
				meta: 'SEO bureau i Aarhus. Vi bygger det tekniske fundament, skriver indhold efter rigtige søgedata og måler hver måned. Se priser på SEO optimering.',
				h1: 'SEO bureau, der viser jer, hvad der virker.',
				h2: ['Sådan arbejder vi med SEO optimering', 'Hvad koster SEO? Priser og pakker', 'Resultater fra vores kunder', 'Ofte stillede spørgsmål om SEO'],
			},
			why: 'Ubersuggest: "seo bureau" 590/md (SD 16, klikpris ca. 93 kr.), "seo ekspert" 720/md (SD 19), "seo priser" 480/md (SD 7), "seo pris" 390/md (SD 8), "seo optimering" 390/md (SD 8), "seo konsulent" 320/md (SD 16, klikpris ca. 258 kr.). Search Console: sitet får allerede 731 visninger på "digital marketing bureau aarhus" og 550 på "marketing bureau aarhus" uden en side, der svarer. "seo" alene (2.900/md, SD 32) er informationelt og ikke et mål for denne side.',
		},
	},
	{
		name: 'AI Search (GEO)',
		slug: '/services/ai-search',
		status: 'partial',
		segment: 'Marketing',
		keywords: {
			primary: 'geo optimering',
			secondary: ['geo seo', 'generative engine optimization', 'hvad er geo', 'ai seo'],
		},
		keywordsVerified: '2026-11-27',
		nextStep:
			'Siden ligger i Sanity, så ændringen laves i Studio (/admin), ikke i koden. Danskerne søger på de engelske fagord: "GEO" skal forrest i title, og FAQ\'en skal svare på "Hvad er GEO?". Afventer godkendelse.',
		completedTasks: ['Siden flyttet til Sanity', 'FAQ med FAQPage-schema', 'Søgeord tjekket bredt i Ubersuggest og Search Console (27/11)'],
		pendingTasks: [
			'Godkend forslaget til title, meta og FAQ',
			'Ret title og meta i Studio (Horizen · live)',
			'Nyt FAQ-spørgsmål: "Hvad er GEO?"',
		],
		plan: {
			current: {
				title: 'AI Search optimering: bliv fundet af ChatGPT og Google | Horizen',
				meta: 'AI Search optimering og GEO. Vi gør din virksomhed synlig og citérbar i ChatGPT, Google AI Overviews og Perplexity, med de samme greb som solid SEO.',
				h1: 'Et paradigmeskifte. Flere og flere spørger AI, og AI bliver mere og mere kildekritisk.',
			},
			proposed: {
				title: 'GEO SEO og GEO optimering: bliv fundet i ChatGPT | Horizen',
				meta: 'GEO optimering og AI Search: vi gør din virksomhed synlig og citérbar i ChatGPT, Google AI Overviews og Perplexity, med de samme greb som solid SEO.',
				h1: 'Et paradigmeskifte. Flere og flere spørger AI, og AI bliver mere og mere kildekritisk.',
				h2: ['Nyt FAQ-spørgsmål: "Hvad er GEO?"'],
			},
			why: 'Ubersuggest: "geo optimering" 110/md (SD 10), "geo seo" 210/md (SD 23), "generative engine optimization" 140/md (SD 31), "hvad er geo" 110/md (SD 11). "ai seo" (320/md) har SD 58 og er svært, og "ai synlighed" har ingen volumen. Search Console: siden har 187 visninger på pos. 14,4. Den nuværende title er 64 tegn og bliver kortet af; forslaget er 57.',
		},
	},

	/* ── Om, kontakt og cases ────────────────────────────────── */
	{
		name: 'Om os',
		slug: '/om-os',
		status: 'missing',
		segment: 'Øvrige',
		keywords: {
			primary: 'designbureau',
			secondary: ['kreativt bureau aarhus', 'digitalt designbureau', 'designbureau aarhus'],
		},
		keywordsVerified: '2026-11-27',
		nextStep:
			'Om os kan bære "designbureau" (210/md, SD 20) og "kreativt bureau aarhus", som i dag lander på forsiden. Så får forsiden lov at koncentrere sig om "digitalt bureau" og "webbureau". Afventer godkendelse.',
		completedTasks: ['Title og meta med Aarhus og 8+ års erfaring'],
		pendingTasks: ['Godkend forslaget til title og meta', 'Link til forsiden med ankerteksten "digitalt bureau i Aarhus"'],
		plan: {
			current: {
				title: 'Om Horizen: holdet bag bureauet i Aarhus',
				meta: 'Mød menneskene bag Horizen. Et digitalt design bureau i Aarhus med 8+ års erfaring i hjemmesider, branding og UI/UX.',
				h1: 'Alle sælger hjemmesider. Vi bygger det, der sparer jer tid hver dag.',
			},
			proposed: {
				title: 'Om Horizen: kreativt designbureau i Aarhus',
				meta: 'Mød holdet bag Horizen, et kreativt designbureau i Aarhus med 8+ års erfaring i hjemmesider, branding, UI/UX og SEO.',
				h1: 'Alle sælger hjemmesider. Vi bygger det, der sparer jer tid hver dag.',
			},
			why: 'Ubersuggest: "designbureau" 210/md (SD 20), "digitalt designbureau" 70/md (SD 11). Search Console: "kreativt bureau aarhus" 258 visninger (pos. 16,5) og "designbureau aarhus" 206 (pos. 15,8), begge fra forsiden. H1 beholdes.',
		},
	},
	{
		name: 'Kontakt',
		slug: '/kontakt',
		status: 'done',
		segment: 'Øvrige',
		keywords: { primary: 'horizen kontakt', secondary: [] },
		keywordsVerified: '2026-11-27',
		nextStep: 'Står stærkt på brand-søgninger (pos. 2,0, 121 visninger). Kun en lille title-rettelse.',
		completedTasks: [],
		pendingTasks: ['Godkend ny title og meta'],
		plan: {
			current: {
				title: 'Kontakt | Horizen',
				meta: 'Har du et projekt, en idé eller bare brug for en sparring? Skriv til os.',
				h1: 'Lad os tage en snak.',
			},
			proposed: {
				title: 'Kontakt Horizen: digitalt bureau i Aarhus',
				meta: 'Har du et projekt, en idé eller brug for sparring? Skriv eller ring til Horizen, et digitalt bureau og webbureau i Aarhus.',
				h1: 'Lad os tage en snak.',
			},
			why: 'Brand-søgninger. Title og meta skal bekræfte, at man er det rigtige sted, og at man kan booke et møde.',
		},
	},
	{
		name: 'Cases (oversigt)',
		slug: '/cases',
		status: 'missing',
		segment: 'Øvrige',
		keywords: { primary: 'horizen cases', secondary: [] },
		keywordsVerified: '2026-11-27',
		nextStep:
			'Ingen målbar søgevolumen på "cases". Værdien er som bevis og som interne links: hver ydelsesside bør linke til 1-2 relevante cases.',
		completedTasks: ['Ny oversigt med 8 cases (26/11)'],
		pendingTasks: ['Godkend ny title', 'Link fra ydelsessiderne til relevante cases (fx SEO-siden til Miljøkontoret, ACP og Hos Dam)'],
		plan: {
			current: {
				title: 'Case studies | Horizen',
				meta: 'Udvalgte projekter fra Horizen. Webdesign, branding og udvikling, og hvad det har gjort for vores kunder.',
				h1: 'Det vi har bygget, og hvad det har gjort for kunderne',
			},
			proposed: {
				title: 'Cases: hjemmesider, branding og SEO | Horizen',
				meta: 'Udvalgte projekter fra Horizen: hjemmesider, branding, UI/UX og SEO, og hvad det har gjort for vores kunder i tal.',
				h1: 'Det vi har bygget, og hvad det har gjort for kunderne',
			},
			why: '"Case studies" er engelsk og søges ikke på dansk. Siden rangerer på brand, så opgaven er at sende autoritet videre til ydelsessiderne via links.',
		},
	},
	{
		name: 'Case-sider (10 stk.)',
		slug: '/cases/*',
		status: 'done',
		segment: 'Øvrige',
		keywords: { primary: '', secondary: [] },
		keywordsVerified: '2026-11-27',
		nextStep:
			'Ingen ændring af overskrifter: H1 er kundens navn, og det er rigtigt. Meta bør nævne branche og by, fx "rengøringsfirma i Horsens", så casen også hjælper lokale søgninger.',
		completedTasks: ['Title med kundenavn og ydelse på alle 10 cases', 'Meta med resultat i tal på de fleste'],
		pendingTasks: [
			'Gennemgå meta på BettrPlans, Never Another og Tandsundhed Uden Grænser (mangler by eller resultat)',
			'Link fra hver case til den ydelsesside, den viser (fx ACP til SEO-siden)',
		],
	},

	/* ── Blog ────────────────────────────────────────────────── */
	{
		name: 'Blog (oversigt)',
		slug: '/blog',
		status: 'missing',
		segment: 'Blog',
		keywords: { primary: 'blog om seo og webdesign', secondary: [] },
		keywordsVerified: '2026-11-27',
		nextStep: 'Lav prioritet. H1 er kun "Blog"; giv den emnerne med. Nye artikler, der kan bringe trafik, står under "Sider der skal bygges".',
		completedTasks: [],
		pendingTasks: ['Godkend ny title og H1'],
		plan: {
			current: {
				title: 'Blog | Horizen',
				meta: 'Indsigt, tips og artikler om webdesign, SEO, branding og digital strategi fra teamet bag Horizen.',
				h1: 'Blog',
			},
			proposed: {
				title: 'Blog om SEO, webdesign og UX | Horizen',
				meta: 'Artikler om SEO, webdesign, UX og branding fra teamet bag Horizen i Aarhus. Konkrete råd, du kan bruge på din egen hjemmeside.',
				h1: 'Blog om SEO, webdesign og UX',
			},
			why: 'Oversigten rangerer kun på brand (38 visninger, pos. 2,2). En beskrivende H1 hjælper Google med at forstå, hvad artiklerne handler om.',
		},
	},
	{
		name: 'Hvad er SEO?',
		slug: '/blog/hvad-er-seo',
		status: 'missing',
		segment: 'Blog',
		keywords: {
			primary: 'hvad er seo',
			secondary: ['hvad er seo optimering', 'seo optimering for begyndere', 'søgeordsanalyse'],
		},
		keywordsVerified: '2026-11-27',
		nextStep:
			'Sitets mest viste artikel (356 visninger), men på side 2 (pos. 14,4). Kortere title med "SEO optimering", et afsnit der svarer direkte på "hvad er SEO optimering", og et link til SEO-siden, når den findes.',
		completedTasks: ['FAQ-sektion', 'Begyndervenlig struktur med H2 pr. spørgsmål'],
		pendingTasks: ['Godkend ny title, meta og H2', 'Afsnit om søgeordsanalyse (170/md, SD 14)', 'Link til SEO-siden, når den er bygget'],
		plan: {
			current: {
				title: 'Hvad er SEO? Byg fundamentet i den rigtige rækkefølge | Horizen',
				meta: 'Hvad er SEO, og i hvilken rækkefølge bygger man det? En begyndervenlig guide til fundament, on-page, indhold og links, og hvornår du kan forvente resultater.',
				h1: 'Hvad er SEO? Sådan bygger du fundamentet i den rigtige rækkefølge',
			},
			proposed: {
				title: 'Hvad er SEO? En guide til SEO optimering | Horizen',
				meta: 'Hvad er SEO optimering, og i hvilken rækkefølge bygger man det? En guide for begyndere til fundament, indhold og links, og hvornår du ser resultater.',
				h1: 'Hvad er SEO? Sådan bygger du fundamentet i den rigtige rækkefølge',
				h2: ['"Hvad er SEO optimering?" (i stedet for "Hvad er SEO?", som gentager H1)', 'Ny H2: "Sådan laver du en søgeordsanalyse"'],
			},
			why: 'Ubersuggest: "hvad er seo" 480/md (SD 33), "hvad er seo optimering" 90/md (SD 11), "seo optimering for begyndere" 70/md (SD 13), "søgeordsanalyse" 170/md (SD 14). Den nuværende title (63 tegn) og meta (157 tegn) bliver kortet af i Google.',
		},
	},
	{
		name: '5 SEO-fejl',
		slug: '/blog/seo-fejl-2026',
		status: 'missing',
		segment: 'Blog',
		keywords: { primary: 'søgemaskineoptimering tips', secondary: ['seo fejl', 'seo tips', 'lokal seo'] },
		keywordsVerified: '2026-11-27',
		nextStep:
			'Vinkl artiklen mod "søgemaskineoptimering tips" (880/md, SD 11), som er et af de største lette ord i researchen. Bevar "seo fejl", hvor siden allerede er på side 1 (pos. 6,4). Årstallet i title bliver forældet om en måned.',
		completedTasks: [],
		pendingTasks: [
			'Godkend ny vinkel, title og meta',
			'Udvid afsnittet om lokal SEO (170/md, SD 11)',
			'Beslut: fjern årstal fra title, eller opdatér det hvert år',
			'Link til SEO-siden, når den er bygget',
		],
		plan: {
			current: {
				title: '5 SEO-fejl der koster dig kunder i 2026 | Horizen',
				meta: 'De fleste virksomheder begår stadig grundlæggende SEO-fejl. Her er de fem mest kritiske, og hvordan du fikser dem.',
				h1: '5 SEO-fejl der koster dig kunder i 2026',
			},
			proposed: {
				title: '5 SEO-fejl og tips til søgemaskineoptimering | Horizen',
				meta: 'Tips til søgemaskineoptimering: de fem SEO-fejl, vi oftest ser på danske hjemmesider, og hvordan du retter dem, så kunderne kan finde dig.',
				h1: '5 SEO-fejl der koster dig kunder, og sådan retter du dem',
			},
			why: 'Ubersuggest: "søgemaskineoptimering tips" 880/md, SD 11, mens "seo tips" (480/md) har SD 69. Search Console: "seo fejl" 120 visninger på pos. 6,4, men CTR er kun 0,6 %. Adressen /seo-fejl-2026 beholdes; en ny adresse ville koste den placering, siden har.',
		},
	},
	{
		name: 'AI webdesign',
		slug: '/blog/ai-webdesign',
		status: 'missing',
		segment: 'Blog',
		keywords: { primary: 'ai webdesign', secondary: [] },
		keywordsVerified: '2026-11-27',
		nextStep: 'Lav prioritet. Lille søgeord (30/md), men siden ligger på pos. 8,6. Søgeordet forrest i title.',
		completedTasks: [],
		pendingTasks: ['Godkend ny title og meta'],
		plan: {
			current: {
				title: 'Sådan bruger vi AI til at levere bedre webdesign | Horizen',
				meta: 'Vi dykker ned i hvordan kunstig intelligens ændrer vores designproces, og hvad det betyder for dig som kunde.',
				h1: 'Sådan bruger vi AI til at levere bedre webdesign',
			},
			proposed: {
				title: 'AI webdesign: sådan bruger vi AI i designprocessen | Horizen',
				meta: 'Sådan bruger vi AI i webdesign: research, prototyper og kode går hurtigere, mens mennesker træffer de kreative beslutninger.',
				h1: 'Sådan bruger vi AI til at levere bedre webdesign',
			},
			why: 'Ubersuggest: "ai webdesign" 30/md, SD 30. Search Console: 79 visninger på pos. 8,6.',
		},
	},
	{
		name: 'Figma til kode',
		slug: '/blog/figma-til-kode',
		status: 'done',
		segment: 'Blog',
		keywords: { primary: 'figma til kode', secondary: [] },
		keywordsVerified: '2026-11-27',
		nextStep: 'Ingen målbar søgevolumen (18 visninger, pos. 26). Lad den være; den fortæller om processen og er ikke en søgeside.',
		completedTasks: [],
		pendingTasks: [],
	},

	/* ── Ressourcer ──────────────────────────────────────────── */
	{
		name: 'Designprincipper (oversigt)',
		slug: '/ressourcer/designprincipper',
		status: 'missing',
		segment: 'Ressourcer',
		keywords: {
			primary: 'designprincipper',
			secondary: ['gestaltlove', 'normans designprincipper', 'ux principper'],
		},
		keywordsVerified: '2026-11-27',
		nextStep:
			'Oversigten ligger på pos. 31,8 for "designprincipper" (140/md, SD 11). Den største gevinst her er en samleside om gestaltlovene (ca. 2.150/md samlet, se "Sider der skal bygges"), som oversigten linker til.',
		completedTasks: ['30 principper med egne sider', 'Krediteret Jon Yablonskis Laws of UX'],
		pendingTasks: ['Godkend ny title og H1', 'Byg samleside om gestaltlove'],
		plan: {
			current: {
				title: 'Designprincipper | Horizen',
				meta: 'Bibliotek over de UX- og designprincipper vi arbejder ud fra hos Horizen. Forskningsbaserede principper omsat til praksis, krediteret Jon Yablonskis Laws of UX.',
				h1: 'Designprincipper',
			},
			proposed: {
				title: 'Designprincipper: 30 UX-love forklaret på dansk | Horizen',
				meta: '30 designprincipper og UX-love forklaret på dansk, og hvordan du bruger dem i design: gestaltlovene, Hicks lov, Fitts lov og mange flere.',
				h1: 'Designprincipper og UX-love',
			},
			why: 'Ubersuggest: "designprincipper" 140/md (SD 11), "normans designprincipper" 70/md (SD 18). Gestalt-ordene ("gestaltlove" 1.600/md, SD 14, "gestalt betydning" 170/md, SD 9) giver mere end de 12 målbare principsider tilsammen.',
		},
	},
	{
		name: 'Designprincipper (enkeltsider)',
		slug: '/ressourcer/designprincipper/*',
		status: 'missing',
		segment: 'Ressourcer',
		keywords: {
			primary: 'arbejdshukommelse',
			secondary: ['flow teori', 'kognitive bias', 'ockhams ragekniv', "occam's razor", 'paretoprincippet'],
		},
		keywordsVerified: '2026-11-27',
		nextStep:
			'Kun 12 af de 30 sider har målbar dansk volumen. Brug det navn, folk søger på, forrest i title og H1: dansk for psykologibegreberne, engelsk i parentes, hvor det engelske er størst. De 18 sider uden volumen får lov at være, som de er.',
		completedTasks: [],
		pendingTasks: [
			'Arbejdshukommelse: "arbejdshukommelse" 320/md, SD 12 (dansk navn er allerede rigtigt, tjek title)',
			'Flow: "flow teori" 390/md, SD 23, title "Flow teori i design"',
			'Kognitive bias: "kognitive bias" 210/md, SD 15',
			'Occams ragekniv: "ockhams ragekniv" 170/md (SD 24) og "occam\'s razor" 1.000/md (SD 48), begge i title',
			'Pareto: "paretoprincippet" 70/md (SD 9) og "pareto principle" 260/md (SD 53)',
			'Parkinsons lov: "parkinson\'s law" 210/md (SD 57)',
			'Zeigarnik: "zeigarnik effect" 140/md (SD 51)',
			'Kognitiv belastning: "cognitive load" 110/md (SD 42)',
			'Mentale modeller: "mental models" 90/md (SD 18)',
			'Hicks lov: "hick\'s law" 70/md (SD 16)',
			'Selektiv opmærksomhed: 70/md (SD 18)',
		],
		plan: {
			current: {
				title: "Occam's Razor | Designprincipper | Horizen",
				meta: 'Blandt løsninger der virker, er den enkleste oftest den bedste. Skær fra, indtil det stadig virker.',
				h1: "Occam's Razor",
			},
			proposed: {
				title: "Ockhams ragekniv (Occam's Razor) i design | Horizen",
				meta: 'Ockhams ragekniv i design: blandt løsninger, der virker, er den enkleste oftest den bedste. Sådan bruger du princippet på en hjemmeside.',
				h1: "Ockhams ragekniv (Occam's Razor)",
			},
			why: 'Eksemplet er den mest viste principside: 260 visninger på pos. 6,7 og 0 klik. Folk søger "ockhams ragekniv" (Search Console 107 visninger, Ubersuggest 170/md) og "occam\'s razor" (1.000/md). Med begge navne i title og H1 rammer siden begge. Samme mønster bruges på de øvrige sider i listen.',
		},
	},

	/* ── Øvrige ──────────────────────────────────────────────── */
	{
		name: 'Godt formål',
		slug: '/godt-formaal',
		status: 'missing',
		segment: 'Øvrige',
		keywords: { primary: 'hjemmeside til forening', secondary: ['hjemmeside forening', 'gratis hjemmeside til forening'] },
		keywordsVerified: '2026-11-27',
		nextStep:
			'"hjemmeside til forening" (140/md, SD 8) og "hjemmeside forening" (210/md, SD 11) er lette, og siden ligger allerede på pos. 2,4. Afklar først, om I vil have flere ansøgninger.',
		completedTasks: [],
		pendingTasks: ['Beslut om siden skal trække flere ansøgninger', 'Godkend ny title, meta og H1'],
		plan: {
			current: {
				title: 'Godt formål | Horizen',
				meta: 'Driver I en forening eller NGO med et godt formål? Søg om en gratis hjemmeside. Vi vurderer hver ansøgning personligt.',
				h1: 'Ansøg om en gratis hjemmeside.',
			},
			proposed: {
				title: "Gratis hjemmeside til foreninger og NGO'er | Horizen",
				meta: 'Driver I en forening eller NGO med et godt formål? Søg om en gratis hjemmeside fra Horizen. Vi vurderer hver ansøgning personligt.',
				h1: 'Ansøg om en gratis hjemmeside til jeres forening.',
			},
			why: 'Ubersuggest: "hjemmeside til forening" 140/md (SD 8), "hjemmeside forening" 210/md (SD 11). Search Console: 69 visninger på pos. 2,4. Title er i dag "Godt formål", som ingen søger på.',
		},
	},
]

/**
 * Roadmap: tre faser — teknisk fundament nu, indhold, og løbende vækst.
 */
export const roadmap: RoadmapPhase[] = [
	{
		title: 'Fundament (nu)',
		subtitle: 'Tekniske fixes der får SEO-grundlaget på plads',
		items: [
			'Sæt metadataBase + self-canonical i root layout.',
			'Tilføj Open Graph/Twitter-metadata og et delebillede.',
			'Tilføj Organization/WebSite JSON-LD på forsiden.',
			'Verificér robots.txt + sitemap.xml mod det rigtige domæne.',
			'Gennemgå alt-tekster på informative billeder.',
		],
	},
	{
		title: 'Indhold',
		subtitle: 'On-page søgeoptimering pr. side',
		items: [
			'Skriv unikke titler, beskrivelser og indhold pr. side.',
			'Bekræft søgeord pr. side med rigtige data, når der er trafik.',
			'Byg intern linking mellem relaterede sider.',
			'Tilføj sidetype-relevant JSON-LD (Article, Product, Event m.fl.).',
		],
	},
	{
		title: 'Vækst',
		subtitle: 'Løbende arbejde der bygger synlighed over tid',
		items: [
			'Blog/journal med long-tail-emner der støtter de vigtige sider.',
			'Nye landingssider til de stærkeste søgeintentioner.',
			'Linkbuilding, omtaler og evt. Google Business Profile.',
			'Månedlig måling og rapportering på placeringer og trafik.',
		],
	},
]

/* ─── Kom i gang: skridtvis launch-plan ──────────────────────
 *
 * Best practice når et nyt site lanceres, i rækkefølge (før → ved → efter launch).
 */

export type LaunchStep = {
	title: string
	detail: string
	done?: boolean
}

export type LaunchPhase = {
	title: string
	when: string
	intro: string
	steps: LaunchStep[]
}

export const launchIntro =
	'Sådan får vi et nyt site godt fra start i Google — i rækkefølge. Tag én fase ad gangen oppefra og ned. De første to faser er det vigtigste: et færdigt teknisk fundament, og at Google overhovedet ved sitet findes. Det egentlige optimerings-arbejde giver først mening når der er data.'

export const launchPlan: LaunchPhase[] = [
	{
		title: 'Fase 1 — Teknisk fundament',
		when: 'Før launch, i koden',
		intro:
			'Google skal møde et færdigt hus, ikke et med stilladser. Disse fixes bør være på plads INDEN vi beder Google indeksere, så siderne ikke skal crawles om igen.',
		steps: [
			{
				title: 'robots.txt + sitemap.xml',
				detail:
					'Verificér at robots peger på sitemap og holder /admin + /dashboard ude, og at sitemap dækker alle vigtige sider.',
			},
			{
				title: 'metadataBase + Open Graph/Twitter',
				detail:
					'Så links ser rigtige ud når de deles, og canonical/OG-billeder kan resolve.',
			},
			{
				title: 'Organization/relevant JSON-LD',
				detail:
					'Fortæller Google hvad brandet/siden er. Udbyg med sidetype-relevant schema.',
			},
			{
				title: 'Titler, beskrivelser + alt-tekster',
				detail:
					'Unikke titler og meta-beskrivelser pr. side, og beskrivende alt-tekster på informative billeder.',
			},
			{
				title: 'SSG/ISR verificeret',
				detail:
					'Sider prerenderes statisk (generateStaticParams på [slug]-ruter, revalidate/ISR sat).',
			},
		],
	},
	{
		title: 'Fase 2 — Search Console & måling',
		when: 'Ved/efter launch',
		intro:
			'Fundamentet for AL måling. Uden det er der intet nulpunkt. Det er kundens opgaver — de tager tilsammen under en time. Se huskerådene under planen.',
		steps: [
			{
				title: 'Bekræft det endelige domæne er live',
				detail:
					'Sitet skal køre på det endelige domæne (ikke en *.vercel.app-adresse) FØR du indsender sitemap.',
			},
			{
				title: 'Opret Search Console + verificér (Domæne-property)',
				detail:
					'Vælg "Domæne" (ikke "URL-præfiks") og verificér med en DNS TXT-record. Dækker www, non-www, http og https i ét.',
			},
			{
				title: 'Indsend sitemap.xml',
				detail:
					'Search Console → Sitemaps → skriv "sitemap.xml" → Indsend. Sitemap er allerede dynamisk og klar.',
			},
			{
				title: 'Opsæt GA4 + cookie-samtykke',
				detail:
					'Hvis I vil måle adfærd PÅ sitet. Kræver en samtykkeløsning (Consent Mode) for at være lovlig i EU.',
			},
			{
				title: 'Anmod om indeksering af nøgle-URL’er',
				detail:
					'URL-inspektion på de vigtigste sider → "Anmod om indeksering". Fremskynder at Google ser dem.',
			},
			{
				title: 'Opret Bing Webmaster Tools + indsend sitemap',
				detail:
					'Importér sitet fra Search Console, og indsend sitemap.xml bagefter, for importen tager det ikke med. Dækker også DuckDuckGo, Yahoo og Copilot.',
			},
		],
	},
	{
		title: 'Fase 3 — Efter lancering',
		when: 'Når der er data (~30 dage)',
		intro:
			'Nu kan vi skabe resultater på rigtige tal i stedet for gæt. Det er her den løbende SEO (typisk tilkøb) for alvor begynder.',
		steps: [
			{
				title: 'Tjek at Bing har indekseret sitet',
				detail:
					'URL-inspektion af forsiden i Bing Webmaster Tools og en søgning på firmanavnet på bing.com. Ved en relancering: viser Bing stadig gamle adresser, og sender de videre til de nye?',
			},
			{
				title: 'Læs Search Console',
				detail:
					'Hvilke søgninger vises sitet allerede på? Hvor ligger I? Det styrer prioriteringen.',
			},
			{
				title: 'Verificér søgeord mod rigtige tal',
				detail:
					'Erstat hypoteserne i "Sider & søgeord" med bekræftede søgeord ud fra data.',
			},
			{
				title: 'On-page-optimering pr. side',
				detail:
					'Skærp title, beskrivelse og indhold pr. side, prioriteret efter hurtigst gevinst.',
			},
			{
				title: 'Byg de første sider fra "Sider der skal bygges"',
				detail: 'Start med spor 1. Se Plan-fanen.',
			},
		],
	},
]

export const searchConsoleTips: string[] = [
	'Vælg "Domæne"-property (DNS-verificering) frem for "URL-præfiks" — så dækker den www, non-www, http og https i ét, og du undgår blinde vinkler.',
	'Sørg for at det endelige domæne (ikke en *.vercel.app-adresse) er sat i produktion FØR du indsender sitemap.',
	'Indsend sitemap som "sitemap.xml" — ikke hele URL-listen manuelt. Det dynamiske sitemap holder sig selv opdateret.',
	'Forvent ikke data med det samme. Der går typisk dage til et par uger før Google har crawlet og viser tal.',
	'Brug URL-inspektion → "Anmod om indeksering" på de vigtigste sider for at skubbe på.',
]

/**
 * Action items: ting kunden selv skal gøre uden for koden.
 */
/* ─── Mål og resultater pr. måned (Performance) ─────────────────
 *
 * Hver måned: de mål, vi arbejdede hen imod, og hvad målingen viste. Supplerer
 * aktivitetsloggen (hvad vi lavede) med effekten (hvad det flyttede). Tallene
 * skrives ind manuelt ved månedens måling i Search Console. Kunden kan se fanen,
 * så en måned skrives først ind, når målene er aftalt med kunden. Fanen vises
 * for kunden, så snart der står mindst én måned her.
 */

export type GoalStatus = 'naaet' | 'paa-vej' | 'ikke-naaet' | 'maales'

export type MonthlyGoal = {
	title: string
	/** Hvad der måles, fx "Snitplads på miljøscreening-søgninger". */
	metric: string
	page?: string
	before: string
	goal: string
	/** Udfyldes ved målingen. */
	result?: string
	status: GoalStatus
	/** ++dobbelte plusser++ markerer et godt tal (vises grønt). */
	note?: string
}

export type GoalMonth = {
	/** 'ÅÅÅÅ-MM' */
	month: string
	measuredAt?: string
	/**
	 * Andre målte fremskridt, der ikke var sat som mål på forhånd. Vises for sig, så
	 * "mål nået" kun tæller de aftalte mål.
	 */
	progress?: { title: string; before: string; now: string; badge?: string; detail?: string }[]
	/** Sitets samlede tal for måneden mod perioden før (Search Console, 28 dage). */
	keyNumbers?: { label: string; before: string; now: string }[]
	goals: MonthlyGoal[]
}

export const goalMonths: GoalMonth[] = []

export const actionItems: ActionItem[] = [
	{
		"title": "Afindeksér 5 gamle spøgelses-subdomæner",
		"description": "webinsight., estimator., hjemmeside., seo. og mysite.horizen.dk hænger stadig i Googles indeks fra det gamle WordPress-site. FUND 22. juli: der er INGEN DNS-records at slette — en wildcard (* ALIAS → Vercel, låst/auto) fanger alle subdomæner og 404'er dem (bekræftet: selv tilfældige subdomæner 404'er). 216.150.x.x = Vercel, ikke gammel host. Rør IKKE wildcarden. HANDLING: kun Search Console → Removals → indsend de 5 subdomæner (præfiks-fjern) for hurtig af-indeksering; 404 rydder resten over tid.",
		"priority": "high",
		"addedAt": "2026-08-12"
	},
	{
		"title": "Gamle WordPress-URL'er — verificeret, minimal handling",
		"description": "FUND 22. juli: de gamle service-URL'er redirecter korrekt (/digital-design→ui-ux-design, /branding, /hjemmeside→webudvikling, /paid-ads→forsiden). Junk-URL'erne /wereme/, /hyundai/, /arena-randers/, /cookie-policy/ 404'er allerede — Google af-indekserer dem selv, ingen handling nødvendig. Kun /digital-design/ (399 visn) bar reel trafik, og den er redirectet.",
		"priority": "low",
		"addedAt": "2026-08-12"
	},
	{
		"title": "Bekræft www-dublet forsvinder efter kanonisering",
		"description": "www.horizen.dk/ havde 1.586 visninger på pos 26 uden klik (dublet af forsiden). Efter dagens 308-redirect + canonical skal den gradvist forsvinde fra Pages-rapporten. Tjek ved næste måling (20. aug).",
		"priority": "medium",
		"addedAt": "2026-08-12"
	},
	{
		"title": "Byg blog/guides-spor (long-tail → autoritet)",
		"description": "PÅ SIGT, ingen fast plan endnu. Ram long-tail-søgeord med dedikerede guides ('Hvad koster en ny hjemmeside i Aarhus?', 'WordPress eller custom?') der linker ind til service-siderne. Hver guide bygger autoritet til pengesiden uden at røre dens design (hub-and-spoke). Rolig rytme, 1-2 guides/md. Hvorfor: en lille virksomhed vinder på long-tail først og klatrer op ad SD-trappen. Se fanen 'Teknikker & tips'.",
		"priority": "low",
		"addedAt": "2026-08-12"
	},
	{
		"title": "Opret Google Business Profile",
		"description": "Kritisk for lokal pack-visning på Aarhus-søgninger.",
		"priority": "medium",
		"addedAt": "2026-08-12"
	},
	{
		"title": "Outreach til nicolaisoerensen.dk",
		"description": "Komme på 12-bedste-webbureauer-listen. Ranker pos 2 for relaterede keywords.",
		"priority": "medium",
		"addedAt": "2026-08-12"
	},
	{
		"title": "Liste Horizen på webbureauer.dk",
		"description": "Directory der ranker pos 1 for 'webbureau' i Danmark.",
		"priority": "low",
		"addedAt": "2026-08-12"
	},
	{
		"title": "Skift <img> til next/image (avatar + logo-marquee)",
		"description": "Perf/Core Web Vitals: et par billeder (team-avatars, partner-logoer) bruger stadig <img> i stedet for next/image, så de ikke auto-optimeres (webp, sizing, lazy). Ikke kritisk, det er små billeder og næppe LCP-elementet, men en let hastigheds-gevinst der hjælper CWV. Kirurgisk skift der kræver width/height plus test af layout. Fundet under kode-oprydningen 12. aug.",
		"priority": "low",
		"addedAt": "2026-08-12"
	}
]

/* ─── Efter lancering: betalt tilkøb ─────────────────────────── */

export type AddonDiscipline = 'indhold' | 'sider' | 'drift'
export type AddonScope = 'engang' | 'pr-styk' | 'lobende'

export type AddonService = {
	category: string
	title: string
	description: string
	scope: AddonScope
	discipline: AddonDiscipline
}

export const addonIntro =
	'De tekniske fundament-fixes hører til leverancen af sitet. Selve den løbende søgemaskineoptimering — at skrive blogindlæg, bygge nye sider og optimere indhold måned efter måned — er ydelser der kan tilkøbes efter launch. Nedenfor er hvad et tilkøb kan indeholde.'

export const addonServices: AddonService[] = [
	{
		category: 'Indhold',
		title: 'Blog / journal',
		description:
			'Artikler der fanger long-tail-søgninger og bygger autoritet. Hver artikel støtter en konkret sides synlighed via intern linking.',
		scope: 'pr-styk',
		discipline: 'indhold',
	},
	{
		category: 'Indhold',
		title: 'On-page søgeoptimering pr. side',
		description:
			'Skærpede titler, meta-beskrivelser og indhold pr. side ud fra rigtige søgedata, plus sidetype-relevant JSON-LD.',
		scope: 'pr-styk',
		discipline: 'indhold',
	},
	{
		category: 'Nye sider',
		title: 'Landingssider',
		description:
			'Egne sider til de stærkeste søgeintentioner, der både uddyber fortællingen og fanger søgninger.',
		scope: 'engang',
		discipline: 'sider',
	},
	{
		category: 'Løbende',
		title: 'Linkbuilding & omtale',
		description:
			'Branche-relevante links og omtaler der opbygger domænets troværdighed over for Google. Tålmodigt arbejde der betaler sig over tid.',
		scope: 'lobende',
		discipline: 'drift',
	},
	{
		category: 'Løbende',
		title: 'Måling & månedsrapport',
		description:
			'Gennemgang af placeringer, klik og trafik i Search Console, quick wins og en månedlig rapport på udviklingen.',
		scope: 'lobende',
		discipline: 'drift',
	},
]

/**
 * Sider der skal bygges — prioriteret efter SEO-impact og konkurrence, grupperet
 * i fire spor. Tomt som default; udfyld buildPages pr. kunde.
 */
export const upcomingPagesNote =
	'Sider/indhold der kan bygges, prioriteret efter SEO-impact (mest værdi først) og konkurrence (hvor svært det er at rangere). Alle nye sider er typisk betalt tilkøb (se "Efter lancering"). Udfyld listen når noget besluttes.'

export const buildTiers: {
	priority: BuildPriority
	title: string
	subtitle: string
}[] = [
	{
		priority: 1,
		title: 'Spor 1 — Kerneindhold',
		subtitle: 'Byg først: høj værdi, lav konkurrence, tæt på kernefortællingen.',
	},
	{
		priority: 2,
		title: 'Spor 2 — Blog & long-tail',
		subtitle:
			'Indhold der fanger informationelle søgninger og støtter de øvrige sider.',
	},
	{
		priority: 3,
		title: 'Spor 3 — Kommercielt',
		subtitle: 'Sider der konverterer henvendelser: services, priser, kontakt.',
	},
	{
		priority: 4,
		title: 'Spor 4 — Bredere indhold',
		subtitle: 'Nice-to-have der runder oplevelsen af, lavere SEO-prioritet.',
	},
]

export const buildPages: BuildPage[] = [
	{
		"name": "AI automatisering",
		"priority": 1,
		"impact": "high",
		"competition": "low",
		"note": ""
	},
	{
		"name": "AI integration",
		"priority": 1,
		"impact": "high",
		"competition": "low",
		"note": ""
	},
	{
		"name": "AI assistenter",
		"priority": 1,
		"impact": "high",
		"competition": "medium",
		"note": ""
	},
	{
		"name": "AI Search (GEO)",
		"priority": 1,
		"impact": "high",
		"competition": "low",
		"note": ""
	},
	{
		"name": "Email marketing",
		"priority": 2,
		"impact": "medium",
		"competition": "medium",
		"note": ""
	},
	{
		"name": "Analytics tracking",
		"priority": 2,
		"impact": "medium",
		"competition": "low",
		"note": ""
	},
	{
		"name": "Kursus og workshops",
		"priority": 2,
		"impact": "medium",
		"competition": "medium",
		"note": ""
	},
	{
		"name": "Webshop",
		"priority": 2,
		"impact": "medium",
		"competition": "high",
		"note": ""
	},
	{
		"name": "Google Ads",
		"priority": 3,
		"impact": "low",
		"competition": "high",
		"note": ""
	},
	{
		"name": "SEO",
		"priority": 1,
		"impact": "high",
		"competition": "medium",
		"note": "Opgraderet 27/11 efter søgeordstjek: \"seo bureau\" 590/md (SD 16), \"seo ekspert\" 720/md (SD 19), \"seo priser\" 480/md (SD 7), \"seo optimering\" 390/md (SD 8), \"seo konsulent\" 320/md (klikpris ca. 258 kr.). Menupunktet /marketing/seo findes allerede og giver 404. Se planen under Sider & søgeord."
	},
	{
		"name": "Gestaltlove (samleside under designprincipper)",
		"impact": "high",
		"competition": "low",
		"priority": 1,
		"note": "\"gestaltlove\" har 1.600 søgninger om måneden og SD 14, og gestalt-ordene giver ca. 2.150/md samlet, mere end de 12 målbare principsider tilsammen. Sitet har allerede siderne om nærhed, lighed, prægnans, fælles område og ensartet forbindelse; en samleside binder dem sammen og linker til dem."
	},
	{
		"name": "SEO-tekster (ydelse, sektion eller egen side)",
		"priority": 2,
		"impact": "high",
		"competition": "low",
		"note": "\"seo tekster\" 480/md og SD 8. Kan starte som en sektion på SEO-siden og blive en egen side, hvis den trækker."
	},
	{
		"name": "Blog: Hvad er branding? (og visuel identitet)",
		"priority": 2,
		"impact": "medium",
		"competition": "low",
		"note": "\"hvad er branding\" 210/md (SD 12). Linker til Branding-siden med \"visuel identitet\"."
	},
	{
		"name": "Blog: Lokal SEO",
		"priority": 2,
		"impact": "medium",
		"competition": "low",
		"note": "\"lokal seo\" 170/md (SD 11). Kan bruge ACP og Hos Dam som eksempler og linke til SEO-siden."
	},
	{
		"name": "Blog: Designmanual (hvad den indeholder, med eksempler)",
		"priority": 2,
		"impact": "medium",
		"competition": "medium",
		"note": "\"designmanual\" 260/md (SD 22), klikpris ca. 37 kr., tæt på et køb. Linker til Branding-siden."
	},
	{
		"name": "Social media",
		"priority": 3,
		"impact": "low",
		"competition": "high",
		"note": ""
	},
	{
		"name": "Tips og tricks",
		"priority": 4,
		"impact": "low",
		"competition": "low",
		"note": ""
	},
	{
		"name": "Videos and tutorials",
		"priority": 4,
		"impact": "low",
		"competition": "low",
		"note": ""
	}
]

/**
 * SEO-aktivitet: kun arbejde, der direkte handler om at blive fundet i Google
 * (teknisk SEO, måling, søgeord, indhold). Får mærket "SEO". Nyeste øverst.
 * Udvikling af sitet (nye funktioner, Studio, rettelser) hører til i
 * pastAdhocActivity herunder.
 */
export const recentActivity: ActivityEntry[] = [
	{
		"date": "2026-11-21",
		"title": "Hjemmesiden er meldt ind hos Bing",
		"description": "Jeg har meldt hjemmesiden ind i Bing Webmaster Tools, Microsofts udgave af Google Search Console, og sendt Bing en liste over alle sidens 48 sider (sitemap). Bings søgeresultater bruges også af DuckDuckGo, Yahoo og Microsoft Copilot, og ChatGPT henter en del af sine søgninger fra Bing. Når Bing kender alle siderne, kan de også dukke op dér. Fra nu af kan jeg følge, hvordan horizen.dk klarer sig på Bing. De første tal kommer i løbet af et par dage.",
	},
	{
		"date": "2026-08-12",
		"title": "Forside: notifikations-popup live (designprincipper + gratis hjemmeside)",
		"description": "Roterende popup nederst til højre (tablet og op, 1×/session): to notifikationer der veksler — Designprincipper → /ressourcer/designprincipper og 'Gratis hjemmeside?' → /godt-formaal. Baseline for at måle om den driver trafik til designprincipperne, øger returbesøg og spreder gratis-hjemmeside-tilbuddet. NB: alle 30 designprincipper gik også live dagen før (11/8), så et udslag kan skyldes begge."
	},
	{
		"date": "2026-07-22",
		"title": "Dashboard opdateret med friske GSC- + GA4-tal + bloat-analyse",
		"description": "Performance-kort skiftet til 3-mdr GSC-data (68 klik, 3.129 visn, pos 20,2) med forklaring på at faldet er impression bloat fra www-dublet + gammelt indhold, ikke reel forringelse. GA4 efter-relancering fyldt (517 brugere, Facebook-gruppe-trafik dominerer, København > Aarhus). Kommende-datoer ryddet op."
	},
	{
		"date": "2026-07-22",
		"title": "Gamle subdomæner + WordPress-URL'er kortlagt, Removals kørt",
		"description": "5 spøgelses-subdomæner (webinsight/estimator/hjemmeside/seo/mysite) + 4 døde WordPress-URL'er identificeret som kilde til bloat. Fund: subdomænerne 404'er via Vercel-wildcard (intet DNS at slette), gamle service-URL'er redirecter korrekt. GSC Removals indsendt på alle 9."
	},
	{
		"date": "2026-07-22",
		"title": "Domæne-kanonisering: horizen.dk (non-www) gjort primær",
		"description": "Vercel production domain skiftet fra www til horizen.dk. www.horizen.dk laver nu 308 permanent redirect ind til horizen.dk. Fjerner den modstridende situation hvor koden pegede på non-www mens sitet blev serveret på www."
	},
	{
		"date": "2026-07-22",
		"title": "Canonical-tags tilføjet på alle 14 sider",
		"description": "Self-referencing alternates.canonical (non-www) på forside, kontakt, godt-formaal, blog + artikler, cases, designprincipper og de dynamiske service- og principper-routes. Canonical var før helt fraværende. Live i prod."
	},
	{
		"date": "2026-07-22",
		"title": "Search Console: re-indeksering anmodet + sitemap bekræftet",
		"description": "Sitemap allerede indsendt (Success, 22 sider, sidst læst 20. juli). Re-indeksering anmodet for forside + webudvikling + ui-ux-design + branding + kontakt, så Google opdager domæne-skift + canonical hurtigere."
	},
	{
		"date": "2026-05-14",
		"title": "Forside: Trustpilot review-schema tilføjet (gratis rich snippets)",
		"description": "AggregateRating 5.0 fra 7 reviews + alle review-objekter i ProfessionalService schema. Genereres dynamisk fra testimonials.ts. Google kan nu vise stjerner i søgeresultater."
	},
	{
		"date": "2026-05-14",
		"title": "Footer: synlig 'Aarhus, Danmark' geo-signal",
		"description": "Lokal SEO-forstærkning. Adressen var allerede i Schema.org, nu også synlig i footer."
	},
	{
		"date": "2026-05-13",
		"title": "Forside: PageSpeed audit + lazy-load af Google-scripts",
		"description": "Mobile LCP 15,2s (rødt). Lazy-load deployed for 245 kb GTM/GA-JS. Venter på Vercel domain-fix (skift primary til horizen.dk) for at lukke loopet."
	},
	{
		"date": "2026-05-13",
		"title": "Webudvikling: SEO deployed",
		"description": "Title, meta, schema og hero-body opdateret. Targeter 'ny hjemmeside' (590 vol) + 'professionel hjemmeside' (480) + 'webudvikling' (210). H1 urørt."
	},
	{
		"date": "2026-05-13",
		"title": "Webudvikling: keyword-strategi besluttet",
		"description": "Primary 'ny hjemmeside' (590 vol) + 'professionel hjemmeside' (480) + 'webudvikling' (210). Total ~1.300 vol/md."
	},
	{
		"date": "2026-05-13",
		"title": "Forside SEO komplet færdig",
		"description": "Schema.org udvidet, alt-tekster, subtekster, aria-labels, footer-tekst"
	},
	{
		"date": "2026-05-13",
		"title": "Semantisk h1 + title/meta deployed",
		"description": "'Digital design bureau' som lille eyebrow + brand-tekst bevaret"
	},
	{
		"date": "2026-05-13",
		"title": "Reviderede forside-keywords efter 28-dages data",
		"description": "'digitalt bureau aarhus' droppet → 'digital design bureau' nu primary"
	},
	{
		"date": "2026-05-12",
		"title": "Redirects deployed",
		"description": "/digital-design/, /hjemmeside/, /branding/ + slug-ændring branding-logo → branding"
	},
	{
		"date": "2026-05-12",
		"title": "Baseline trukket fra Search Console",
		"description": "Maj 2026: 110 klik, 1.338 visninger (3-måneders data)"
	}
]

/**
 * Opsætningsgennemgang (fanen "Opsætning", punkterne står i setup.ts):
 * manuelt afkrydsede punkter, id → dato ('ÅÅÅÅ-MM-DD'). Udfyldes pr. projekt,
 * når punktet er tjekket. Punkter med automatisk tjek behøver ikke stå her.
 * Eksempel: { 'gsc-property': '2026-10-14' }
 */
export const setupChecked: Record<string, string> = {
	'bing': '2026-11-21', // Bing Webmaster Tools: oprettet og sitemap indsendt
}

/**
 * Udvikling af sitet (ad hoc): nye funktioner, Studio og rettelser, der IKKE
 * kom ind via dashboardets formular. Får mærket "Udvikling" og står i "Ad hoc
 * aktivitetslog". Løste opgaver fra Sanity flettes automatisk ind; beskriver en
 * post her en løst opgave, sættes `taskId` til opgavens _id, så den ikke står
 * to gange. Tom som default.
 */
export const pastAdhocActivity: ActivityEntry[] = []

/* ─── Analytics (Search Console-performance) ──────────────────
 *
 * Analytics-fanen (Performance → SEO) viser tomme felter ("Afventer data")
 * indtil sitet har Search Console-data. Når cron-motoren er koblet på (se
 * src/app/api/cron/seo-snapshot), hentes tallene automatisk den 3. i hver
 * måned og gemmes som `seoSnapshot`-dokumenter i Sanity — så viser fanen
 * rigtige nøgletal, udvikling måned for måned og top-søgninger uden manuel
 * indtastning. siteMetrics bruges som fallback-labels indtil første snapshot.
 */

type SiteMetric = {
	key: string
	label: string
	hint: string
}

/** Ét søgeord fra Search Console med dets tal for måneden. */
export type SearchQuery = {
	query: string
	clicks: number
	impressions: number
	ctr: number
	position: number
}

/** Ét månedligt datapunkt fra Search Console — matcher seoSnapshot-schemaet. */
export type SeoSnapshot = {
	month: string // 'ÅÅÅÅ-MM'
	clicks?: number
	impressions?: number
	ctr?: number
	avgPosition?: number
	capturedAt?: string
	topQueries?: SearchQuery[]
}

/**
 * Dagen det nye site gik live ('ÅÅÅÅ-MM-DD'). Markeres som "Nyt site" i grafen
 * på SEO-fanen, så tallene før og efter lanceringen ikke sammenlignes ukritisk.
 * Udfyld pr. kunde; null = ingen markering.
 */
export const siteLaunchDate: string | null = '2026-05-08'

/**
 * Søgninger på firmanavnet (regex, fx /firmanavn|firma navn/i). Holdes ude af
 * "Søgeord i bevægelse", så listen viser de søgninger, SEO-arbejdet skal flytte.
 * Udfyld pr. kunde ud fra kundens søgninger i Search Console; null = ingen filtrering.
 */
export const brandQueryPattern: RegExp | null = /horizen|horisen/i

/**
 * Sidste dag, tallene fra Google Analytics må bruges på fanen Performance →
 * Besøg ('ÅÅÅÅ-MM-DD'), hvis GA's tal efter den dag ikke er retvisende. Dagene
 * frem til sitets egen tæller udelades så, og fanen siger det. null = GA bruges
 * frem til dagen før tælleren startede.
 */
export const ga4Until: string | null = null

export const analyticsNote =
	'Tallene hentes automatisk den 3. i hver måned fra Google Search Console (første gang typisk ~30 dage efter launch, når der er data). Indtil da står felterne tomme med vilje, så der ikke vises opdigtede tal.'

/** Fallback-labels: vises som tomme "Afventer data"-kort før første snapshot. */
export const siteMetrics: SiteMetric[] = [
	{ key: 'clicks', label: 'Klik', hint: 'Samlede klik fra Google-søgning' },
	{
		key: 'impressions',
		label: 'Visninger',
		hint: 'Hvor ofte sitet er vist i søgeresultaterne',
	},
	{ key: 'ctr', label: 'CTR', hint: 'Klikrate: klik delt med visninger' },
	{
		key: 'avgPosition',
		label: 'Snit-position',
		hint: 'Gennemsnitlig placering på tværs af alle søgninger',
	},
]

/* ─── Løbende drift (den månedlige SEO-motor) ─────────────────
 *
 * Audit-backloggen under Teknisk SEO er engangsarbejde der tømmes.
 * recurringTasks er den tilbagevendende motor: de opgaver der skal gås
 * igennem hver måned, når sitet er live. Grupperet efter disciplin
 * (on-page, off-page, måling). Vis kadence og retning, ikke timer.
 * GENERISK default — tilpas pr. kunde hvis noget er branchespecifikt.
 */

export type DriftCadence = 'monthly' | 'ongoing' | 'quarterly'
export type DriftDiscipline = 'onpage' | 'offpage' | 'analysis'

export type RecurringTask = {
	category: string
	title: string
	description: string
	cadence: DriftCadence
	discipline: DriftDiscipline
}

export const driftIntro =
	'Audit-backloggen under Teknisk SEO er engangsarbejde, der bliver løst og forsvinder. Det her er den tilbagevendende motor: SEO skal plejes hver måned, fordi Google, konkurrenterne og sidernes egen ydeevne hele tiden bevæger sig. Opgaverne er delt i on-page, off-page og måling, så listen kan gås igennem hver måned. Der vises kadence og retning, ikke per-opgave-timer.'

export const recurringTasks: RecurringTask[] = [
	{
		category: 'On-page',
		title: 'On-page-iteration',
		description:
			'Vælg 1 til 2 sider og forfin dem ud fra data: title, meta description og H1, udvid tyndt indhold, tilføj FAQ og styrk den interne linking ud fra hvad Search Console viser siden rangerer på.',
		cadence: 'monthly',
		discipline: 'onpage',
	},
	{
		category: 'Indhold',
		title: 'Indholdsproduktion',
		description:
			'Én gennemarbejdet side eller artikel om måneden, der støtter en konkret sides autoritet. Fx en guide til et af sitets kerneemner eller en long-tail-artikel, der fanger en specifik søgning. Typisk den største enkeltpost.',
		cadence: 'monthly',
		discipline: 'onpage',
	},
	{
		category: 'Teknik',
		title: 'Teknisk sundhedstjek',
		description:
			'Kør et crawl af sitet: brudte links, Core Web Vitals, sidehastighed, schema-validering, sitemap-friskhed og mobil-brugervenlighed.',
		cadence: 'monthly',
		discipline: 'onpage',
	},
	{
		category: 'Lokal synlighed',
		title: 'Google Business Profile',
		description:
			'Hold virksomhedens Google-profil levende med opslag og billeder, svar på anmeldelser, og hold navn, adresse og telefonnummer ensartet på tværs af nettet. Vigtigt for lokale søgninger.',
		cadence: 'ongoing',
		discipline: 'offpage',
	},
	{
		category: 'Autoritet',
		title: 'Linkbuilding og omtale',
		description:
			'Opbyg links og omtaler fra branche-relevante sites, medier, kataloger og samarbejdspartnere. Naturlige signaler der styrker domænets troværdighed over for Google. Tålmodigt, løbende arbejde der betaler sig over tid.',
		cadence: 'ongoing',
		discipline: 'offpage',
	},
	{
		category: 'Måling',
		title: 'Search Console-gennemgang',
		description:
			'Gennemgå klik, visninger, CTR og snit-position under Performance → SEO. Find søgninger der stiger eller falder, sider der glider i ranking, og fang nye crawl-fejl og 404-sider tidligt.',
		cadence: 'monthly',
		discipline: 'analysis',
	},
	{
		category: 'Måling',
		title: 'Ranking-tracking og nyprioritering',
		description:
			'Følg de vigtigste søgeords placeringer og find quick wins: søgninger der ligger på plads 5 til 15 og kan skubbes højere med små on-page-justeringer. Dashboardet markerer dem grønt under "Google-søgning".',
		cadence: 'monthly',
		discipline: 'analysis',
	},
	{
		category: 'Måling',
		title: 'SERP-tjek af søgeintent',
		description:
			'Søg på de vigtigste søgeord (de valgte og dem på side 2) og se, hvad Google faktisk viser øverst: et kort med lokale firmaer, prissider, guides, AI-svar eller noget helt andet. Passer det ikke med den side, vi har bygget, justerer vi siden eller skifter søgeord. Google har allerede afgjort, hvad folk mener med en søgning, så vi læser det i stedet for at gætte.',
		cadence: 'monthly',
		discipline: 'analysis',
	},
	{
		category: 'Analyse',
		title: 'Konkurrentovervågning',
		description:
			'Hold øje med konkurrenterne i samme branche og område: hvad rangerer de på, hvor er der huller i deres dækning, og hvilke emner bør sitet tage før dem.',
		cadence: 'quarterly',
		discipline: 'analysis',
	},
	{
		category: 'Rapportering',
		title: 'Månedsrapport',
		description:
			'Saml månedens udvikling i rankings, trafik og publiceret indhold, og sæt fokus for næste måned. Det er reelt det, dette dashboard dokumenterer.',
		cadence: 'monthly',
		discipline: 'analysis',
	},
]

/**
 * SEO-teknikker & modeller — en intern opslagsbog.
 * Gradvist udvidbar: tilføj en ny post når vi lærer eller bruger en teknik.
 * Formålet er at Andreas kan læse op på HVORFOR vi gør som vi gør.
 */
export type SeoTechnique = {
  title: string;
  category: "Søgeord" | "Indhold" | "Teknisk" | "Lokal" | "Off-page";
  /** Én linje: hvad er det. */
  summary: string;
  /** Hvornår / hvorfor bruger vi det. */
  whenToUse: string;
  /** Forklaring i afsnit (menneskeligt sprog, ingen jargon uden forklaring). */
  body: string[];
  /** Valgfrit kode-eksempel til at gøre teknikken håndgribelig. */
  codeExample?: { label: string; code: string };
  /** Valgfri fordele/ulemper. */
  pros?: string[];
  cons?: string[];
};

export const seoTechniques: SeoTechnique[] = [
  {
    title: "SERP-tjek: hvad viser Google?",
    category: "Søgeord",
    summary:
      "Før vi vælger eller vurderer et søgeord, ser vi på Googles første side. Den viser, hvad folk mener med søgningen (søgeintent).",
    whenToUse:
      "Hver måned i data-gennemgangen for de 5-10 vigtigste søgeord, og altid før et nyt søgeord vælges til en side.",
    body: [
      "SERP står for Search Engine Results Page, altså Googles resultatside. Et SERP-tjek betyder, at man søger på ordet og ser, hvilken slags resultater der ligger øverst. Det er standard i SEO, fordi ordet alene ikke fortæller, hvad folk vil.",
      "Resultaterne afslører søgeintent: et kort med lokale firmaer betyder, at folk vil købe i nærheden. Prissider betyder, at de sammenligner pris. Guides og 'Folk spørger også om' betyder, at de vil vide noget. Et AI-svar øverst betyder, at simple spørgsmål bliver besvaret direkte, og at færre klikker videre.",
      "Eksempel: et ord kan lyde som en ydelse, man sælger, mens Google mest viser guides og gør-det-selv-råd. Et andet ord kan ligne et spørgsmål, mens Google viser lokale firmaer og en prisside øverst. Begge fund ændrer, hvad siden skal svare på.",
      "Sådan gør vi: tag de valgte søgeord og dem, der ligger på side 2. Notér typen af resultater øverst (lokalt kort, prisside, guide, AI-svar, andet) og sammenlign med vores side. Passer det ikke, justerer vi siden eller vælger et mere præcist søgeord. Værktøj: Ubersuggest (SERP-analyse) eller en privat søgning på google.dk.",
    ],
  },
  {
    title: "Long-tail-strategien",
    category: "Søgeord",
    summary:
      "En lille virksomhed vinder nedefra: start på lange, specifikke søgeord med lav konkurrence og klatr op efterhånden som autoriteten vokser.",
    whenToUse:
      "Når vi vælger keywords til en ny eller lille side. Aldrig gå frontalt efter de brede, høj-konkurrence-ord fra dag ét.",
    body: [
      "Brede søgeord som 'hjemmeside' eller 'webbureau' (SEO-sværhedsgrad 70-100) er ejet af sites med årtiers autoritet og tusindvis af links. En ny virksomhed slår dem ikke frontalt. Det er som at åbne en café og forvente at slå Starbucks på ordet 'kaffe'.",
      "Long-tail betyder lange, specifikke søgninger: 'hvad koster en ny hjemmeside i Aarhus' har måske 20 søgninger/md, men sværhedsgrad tæt på 0. De store gider ikke optimere efter det, så et nyt site kan blive nr. 1 på uger.",
      "To fordele udover at man kan vinde: (1) høj intent, folk der søger så specifikt ved hvad de vil have og er tæt på at købe; (2) hver gang du rangerer på et lille ord, stiger dit domænes troværdighed, og det er DEN autoritet der på sigt låser de brede ord op.",
      "Trappen: long-tail (SD 0-15) → lokale/niche (SD 15-30) → mellemsvære (SD 30-50) → brede (SD 50+). Man klatrer, man springer ikke.",
    ],
  },
  {
    title: "Hub-and-spoke (indholdsklynger)",
    category: "Indhold",
    summary:
      "Hold service-siden (pengesiden) ren og bred, og ram long-tail-søgeord med separate guides der linker ind til den og bygger dens autoritet.",
    whenToUse:
      "Når vi vil rangere en service-side på et bredt keyword uden at fylde siden med long-tail-tekst der ødelægger designet.",
    body: [
      "Pengesiden (hub) er f.eks. /services/webudvikling. Den targeter det brede 'ny hjemmeside', er visuel og bygget til at konvertere. Vi rører ikke dens design. Kun title/meta/schema optimeres, og det er usynligt for besøgende.",
      "Guides (spokes) er blogindlæg, ét pr. spørgsmål: 'Hvad koster en ny hjemmeside i Aarhus?', 'Hvor lang tid tager det at bygge en hjemmeside?', 'WordPress eller custom?'. De lever i bloggen, som er bygget til lang tekst, så de ser ikke smadrede ud.",
      "Broen er intern linking: hver guide linker tilbage til pengesiden. Google ser en klynge af indhold om samme tema, der alle peger på service-siden, og konkluderer at den side er autoritativ på temaet. Over måneder kan den så klatre op på det brede keyword, uden at vi har rørt dens design.",
      "Rytmen er rolig og separat: service-siderne bygges i deres eget tempo, guides lægges oveni med f.eks. 1-2 om måneden. Autoritet bygges af små, konsistente tiltag over tid.",
    ],
  },
  {
    title: "Structured data & rich snippets (Schema.org)",
    category: "Teknisk",
    summary:
      "En blok JSON-kode i sidens kode der forklarer Google hvad siden handler om. Driver de forbedrede søgeresultater (stjerner, FAQ, priser) og hjælper Google forstå din virksomhed.",
    whenToUse:
      "På alle vigtige sider. Særligt nyttigt for nye sider hvor Google er i tvivl om emnet, og for sider hvor vi vil have rich snippets (anmeldelser, FAQ).",
    body: [
      "Structured data skrives som JSON-LD (et lille stykke kode i sidens <head>). Det er usynligt for besøgende, men Google læser det og bruger det til at forstå indholdet og vise 'rich snippets': stjerner, FAQ-dropdowns, priser, brødkrummer i søgeresultatet.",
      "Entity-disambiguering: Google har en intern database (Knowledge Graph) over ting i verden. Med egenskaben 'sameAs' kan man linke sin virksomhed til autoritative kilder som LinkedIn, Wikipedia eller Wikidata, og dermed sige 'denne virksomhed er den samme som den kendte reference'. Det hjælper Google placere dig hurtigere.",
      "Ærlig nuance: 'sameAs' til Wikipedia for EMNER (ikke virksomheden selv) har typisk beskeden effekt for små sites. Det der virkelig rykker er schema for virksomheden (ProfessionalService, adresse, LinkedIn) og for anmeldelser (AggregateRating + Review), som giver synlige stjerner i Google.",
      "Horizen bruger allerede dette: forsiden har ProfessionalService + PostalAddress + hasOfferCatalog + Trustpilot-anmeldelser (AggregateRating + 7 reviews). Det er derfor vi kan få stjerner i søgeresultater gratis.",
    ],
    codeExample: {
      label: "JSON-LD i sidens <head> (forenklet, tæt på Horizens forside)",
      code: `<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "ProfessionalService",
  "name": "Horizen",
  "address": {
    "@type": "PostalAddress",
    "addressLocality": "Aarhus"
  },
  "sameAs": [
    "https://www.linkedin.com/company/horizen",
    "https://www.instagram.com/horizen"
  ],
  "aggregateRating": {
    "@type": "AggregateRating",
    "ratingValue": "5.0",
    "reviewCount": "7"
  }
}
</script>`,
    },
    pros: [
      "Rich snippets (stjerner, FAQ, priser) får dig til at skille dig ud i søgeresultatet → højere klikrate",
      "Hjælper Google forstå siden hurtigere → bedre indeksering, især for nye sider",
      "Kan give plads i Knowledge Graph (info-panelet til højre i Google)",
      "Gratis, det er bare kode",
      "Fremtidssikrer: AI-søgning (Google AI Overviews, ChatGPT) bruger structured data til at forstå hvem I er",
    ],
    cons: [
      "Ingen garanti — Google beslutter selv om rich snippets vises",
      "Ingen direkte ranking-boost — det forbedrer hvordan du VISES (klikrate), ikke din placering",
      "Skal holdes ægte og opdateret — pyntet eller falsk markup (fx uægte anmeldelser) kan give manuel straf",
      "Nogle dele har beskeden effekt (fx sameAs til Wikipedia for emner)",
    ],
  },
  {
    title: "Static Site Generation (SSG)",
    category: "Teknisk",
    summary:
      "Siderne bygges til færdige HTML-filer på forhånd (ved deploy), så de serveres lynhurtigt. Et af de stærkeste tekniske fundamenter for SEO.",
    whenToUse:
      "På alt indhold der ikke ændrer sig ved hvert besøg: forsider, service-sider, blog, cases. Standarden for SEO-sider. Horizen kører allerede fuld SSG.",
    body: [
      "Der er tre måder en side kan bygges på. SSG (statisk): siderne laves til færdige HTML-filer på forhånd, når sitet deployes. Når Google eller en besøgende kommer, serveres den færdige side med det samme. SSR (server-rendered): siden bygges på serveren ved hvert besøg, frisk men lidt langsommere. CSR (client-rendered): siden bygges i browseren med JavaScript, dårligst for SEO.",
      "Hvorfor SSG er bedst for SEO: (1) Hastighed, færdig HTML serveres øjeblikkeligt, hvilket giver bedre Core Web Vitals, og Google belønner hurtige sider. (2) Google ser indholdet med det samme, uden at skulle køre JavaScript først, så indekseringen er pålidelig. (3) Stabilitet, færdige filer betyder ingen server-fejl ved besøg.",
      "I Next.js aktiveres SSG for dynamiske sider (fx /services/[slug]) med funktionen generateStaticParams, der fortæller build-processen hvilke sider der skal genereres på forhånd. Almindelige sider er statiske af sig selv, medmindre man aktivt slår det fra.",
      "Horizen bruger det allerede fuldt ud: begge dynamiske ruter (service-sider + designprincipper) har generateStaticParams, og der er ingen force-dynamic nogen steder. Alle sider er statiske.",
    ],
    codeExample: {
      label: "Sådan aktiveres SSG i Next.js (fra /services/[slug])",
      code: `// Fortæller build-processen hvilke sider der skal
// genereres til færdig HTML på forhånd.
export async function generateStaticParams() {
  return getAllServiceSlugs().map((slug) => ({ slug }));
}`,
    },
    pros: [
      "Lynhurtig levering (færdig HTML) → bedre Core Web Vitals → Google belønner hastighed",
      "Google ser indholdet uden at køre JavaScript → pålidelig indeksering",
      "Stabilt og sikkert — ingen server der kan fejle ved besøg",
      "Billig, skalerbar hosting (statiske filer kan ligge på et CDN)",
    ],
    cons: [
      "Indholdet er 'frosset' ved build — ændringer (fx i Sanity) kræver et nyt build eller revalidering for at slå igennem",
      "Ikke egnet til stærkt personaliseret eller live-data (fx et bruger-dashboard) — det hører til SSR",
      "Mange sider kan give lange build-tider",
    ],
  },
  {
    title: "Parasite SEO (og den sunde udgave: platform-SEO)",
    category: "Off-page",
    summary:
      "At lægge indhold på et stærkt, fremmed domæne (YouTube, Reddit, LinkedIn, Medium m.fl.) for at komme op i Google hurtigere, end ens eget domæne kan. Det kan være klogt eller være spam, alt efter hvordan det gøres.",
    whenToUse:
      "Når eget domæne er nyt og svagt, når Google allerede viser videoer, forumtråde eller opslag i top 10 for søgningen, og når søgeresultatet for firmanavnet skal fyldes ud. Aldrig som erstatning for egen hjemmeside.",
    body: [
      'Hvad det er: et stærkt domæne har autoritet, et nyt har ikke. Indhold på det stærke domæne kan derfor ranke på dage i stedet for måneder. Navnet kommer af, at man "låner" værtens styrke.',
      'Der findes to slags. Den sunde (kaldes også barnacle SEO eller platform-SEO) er rigtigt indhold i eget navn på platforme med et rigtigt publikum, hvor platformen selv er det, folk leder efter: en YouTube-video i Googles videofelt, et svar i en Reddit-tråd i feltet med diskussioner og fora, en LinkedIn-artikel eller en profil på Trustpilot eller Krak. Den grå/sorte slags er tynde sider, der kun findes for at ranke: lejet plads på nyhedssites, engangssider på Google Sites, Blogger, gratis Wix eller myshopify. Google kalder det "site reputation abuse" og har straffet det siden marts 2024 (skærpet i november 2024).',
      "Hvor i processen: (1) I søgeordsanalysen: se på søgeresultatet. Ligger Reddit, YouTube eller LinkedIn i top 10, belønner Google den type indhold på søgningen, og platform-SEO er en genvej. (2) Ved lanceringen: de første 3-12 måneder, hvor eget domæne endnu ikke ranker, kan platformindhold give synlighed, trafik og omtale. (3) Brand: fyld første side for firmanavnet med egne profiler og opslag, så man selv styrer, hvad folk ser. (4) Test: afprøv et emne på en platform, før man bygger en side til det.",
      "Tier-listen fra oktober 2026, vurderet: S (YouTube, Reddit): ja, hvis indholdet er rigtigt og passer til publikum; Reddit kræver ægte deltagelse, og salgstekster bliver fjernet. A (LinkedIn- og Facebook-opslag): stærke til B2B og brand, men opslag ranker sjældent på andet end navnet. Google Sites står også i A, men hører til den grå slags og er en risiko. B (Medium, Substack, Ghost): fint til faglige artikler med et publikum, svagt som rene rankingsider; Spotify kun, hvis der er en podcast. C (Wix, Blogger, myshopify): engangssider med lav værdi og høj risiko.",
    ],
    pros: [
      "Hurtig synlighed, mens eget domæne bygges op.",
      "Rammer folk på de platforme, de allerede bruger.",
      "Kan give omtale og links, der styrker eget domæne.",
      "Fylder søgeresultatet for firmanavnet.",
    ],
    cons: [
      "Man ejer ikke platformen: indhold kan fjernes, og reglerne kan ændre sig.",
      "Trafikken bliver ofte på platformen og når ikke hjemmesiden.",
      "Links fra platformene er som regel nofollow og giver lidt direkte værdi.",
      "Den grå udgave kan straffes af Google og skade firmanavnet.",
    ],
  },
];

/**
 * Værktøjskasse — de redskaber vi bruger i SEO-arbejdet.
 * Gradvist udvidbar. Adskilt fra teknikker (metoder) med vilje.
 */
export type ToolCategory =
  | "maaling"
  | "teknisk"
  | "soegeord"
  | "lokal"
  | "links";

/** Grupperne på fanen Værktøjer, i den rækkefølge de vises. */
export const toolCategories: {
  id: ToolCategory;
  /** Kort navn på fanen. */
  tab: string;
  title: string;
  intro: string;
}[] = [
  {
    id: "maaling",
    tab: "Måling",
    title: "Måling og rapportering",
    intro: "Hvordan I klarer jer i Google, og hvad besøgende gør på siden.",
  },
  {
    id: "teknisk",
    tab: "Teknisk",
    title: "Teknisk SEO og hastighed",
    intro: "Fejl, der kan holde siderne nede, og hvor hurtigt de indlæser.",
  },
  {
    id: "soegeord",
    tab: "Søgeord",
    title: "Søgeord og indhold",
    intro: "Hvad folk søger efter, og hvor svært det er at komme op.",
  },
  {
    id: "lokal",
    tab: "Lokal SEO",
    title: "Google Business Profile og lokal SEO",
    intro:
      'Synlighed på Google Maps og i de lokale resultater, fx "elektriker Horsens".',
  },
  {
    id: "links",
    tab: "Links",
    title: "Linkbuilding og outreach",
    intro: "Links fra andre sider, og hvem man skal kontakte for at få dem.",
  },
];

export type SeoTool = {
  name: string;
  category: ToolCategory;
  /** Kort rolle-label til badge. */
  role: string;
  /** Én linje: hvad er det. */
  summary: string;
  /** Uddybning i afsnit. */
  body: string[];
  /** Hvornår bruger vi det. */
  whenToUse: string;
  /** Pris-note. */
  pricing: string;
  url: string;
};

/**
 * Bevidst IKKE med (vurderet 27/10-2026): GoHighLevel (stor og dyr bureauplatform;
 * automatiske svar på anmeldelser bliver generiske) og browser-automatisering af
 * Google Business Profile (fx Playwright), som kan få profilen suspenderet.
 */
export const seoTools: SeoTool[] = [
  {
    name: "Google Search Console",
    category: "maaling",
    role: "Måling",
    summary:
      "Googles eget værktøj, der viser, hvordan I klarer jer i søgningen: klik, visninger, position og fejl i indekseringen.",
    body: [
      "Ægte data direkte fra Google, ikke estimater. Viser, hvilke søgeord I faktisk ligger på, hvilke sider der er indekseret, og tekniske fejl.",
      "Her henter vi de månedlige målinger, indsender sitemap og fjerner gamle adresser fra Google, hvis det bliver nødvendigt.",
    ],
    whenToUse:
      "Altid først. Til de månedlige målinger, til at tjekke indeksering og til at se, hvad I reelt ligger på.",
    pricing: "Gratis",
    url: "https://search.google.com/search-console",
  },
  {
    name: "Google Analytics 4 (GA4)",
    category: "maaling",
    role: "Adfærd",
    summary:
      "Måler, hvad folk gør på siden: hvor de kommer fra, hvor længe de bliver, og om de tager kontakt.",
    body: [
      "Search Console viser, hvordan folk finder jer i Google. GA4 viser, hvad de gør, når de er inde: trafikkilder, engagement, sidevisninger og henvendelser.",
      "Sættes op ved lanceringen sammen med cookie-banneret, så klik på telefon og udfyldte formularer måles fra første dag.",
    ],
    whenToUse:
      "Til at forstå trafikkilder og adfærd, og om trafikken bliver til henvendelser.",
    pricing: "Gratis",
    url: "https://analytics.google.com",
  },
  {
    name: "Looker Studio",
    category: "maaling",
    role: "Rapportering",
    summary:
      "Bygger visuelle rapporter af data fra Search Console og GA4, som kan deles.",
    body: [
      "Trækker data fra Search Console og GA4 og viser dem i grafer, der kan deles med andre.",
      "Til det løbende overblik bruger vi dette dashboard, så Looker Studio er kun til særlige rapporter.",
    ],
    whenToUse:
      "Når resultaterne skal deles visuelt med flere. Ikke nødvendigt til det daglige.",
    pricing: "Gratis",
    url: "https://lookerstudio.google.com",
  },
  {
    name: "Screaming Frog SEO Spider",
    category: "teknisk",
    role: "Teknisk audit",
    summary:
      "Gennemgår hele sitet, som Google gør, og samler de tekniske SEO-problemer i én liste.",
    body: [
      "Finder 300+ mulige problemer: brudte links (404), kæder af omdirigeringer, manglende eller dobbelte titler og meta-beskrivelser, manglende canonical og alt-tekster. Tjekker også robots.txt og sitemap.",
      "Særligt vigtigt ved lancering af et nyt site: her tjekker vi, at alle gamle adresser sender videre til den rigtige nye side.",
    ],
    whenToUse:
      "Til teknisk sundhedstjek, fx før og efter lanceringen og et par gange om året.",
    pricing:
      "Gratis op til 500 URL'er (rigeligt til de fleste mindre sites). €245/år for ubegrænset + JavaScript-rendering.",
    url: "https://www.screamingfrog.co.uk/seo-spider/",
  },
  {
    name: "PageSpeed Insights",
    category: "teknisk",
    role: "Hastighed",
    summary:
      "Måler sidernes hastighed og Core Web Vitals og giver konkrete forslag til forbedringer.",
    body: [
      "Tester en sides indlæsning på mobil og desktop og giver en score plus Core Web Vitals (LCP, INP, CLS). Hurtige sider belønnes af Google.",
      'Samme måling ligger bag "Sidens helbred" her i dashboardet, som tjekker siderne automatisk.',
    ],
    whenToUse:
      "Til at tjekke og forbedre hastighed, især efter store ændringer på en side.",
    pricing: "Gratis",
    url: "https://pagespeed.web.dev",
  },
  {
    name: "Ubersuggest",
    category: "soegeord",
    role: "Søgeord",
    summary:
      "Søgeordsresearch: finder varianter, søgevolumen og sværhedsgrad (SD) for et søgeord.",
    body: [
      "Bruges til at finde og vurdere søgeord, før vi skriver tekster: hvor mange søger på det, og hvor svært er det at komme op.",
      "Vigtig regel: Search Console (egne data) går ALTID først. Ubersuggest fylder hullerne med varianter og estimater, især til at finde nye, smalle søgninger. Kan også vise konkurrenters links.",
    ],
    whenToUse:
      "Før vi vælger søgeord til en side, og når vi leder efter nye muligheder.",
    pricing:
      "Gratis udgave med daglig grænse for opslag; betalt abonnement for mere.",
    url: "https://neilpatel.com/ubersuggest/",
  },
  {
    name: "Google Business Profile",
    category: "lokal",
    role: "Profil",
    summary:
      "Jeres profil på Google Maps og i de lokale resultater. Det vigtigste enkeltstående sted for lokal synlighed.",
    body: [
      "Det, der rykker mest: den rigtige primære kategori, anmeldelser (antal, hvor nye de er, og svar på dem), ens navn, adresse og telefon overalt, ydelser, serviceområde og jævnligt nye, rigtige billeder fra opgaver.",
      "Afstanden mellem den, der søger, og virksomheden er den største faktor og kan ikke optimeres væk. Derfor er det lettest at blive synlig tæt på adressen og sværere i byer længere væk.",
    ],
    whenToUse:
      "Løbende: svar på anmeldelser, nye billeder og opdaterede ydelser. Serviceområdet udvides, når virksomheden vil dække flere byer.",
    pricing: "Gratis",
    url: "https://business.google.com",
  },
  {
    name: "GMB Everywhere",
    category: "lokal",
    role: "Konkurrenter",
    summary:
      "Udvidelse til Chrome, der viser konkurrenters kategorier, anmeldelser og opsætning direkte i Google Maps.",
    body: [
      "Viser de skjulte sekundære kategorier og en gennemgang af profilen for de firmaer, der ligger øverst. Så kan vi se, hvad de stærkeste konkurrenter i området gør, og hvor jeres profil kan blive stærkere.",
    ],
    whenToUse:
      "Når profilen sættes op, og et par gange om året for at sammenligne med konkurrenterne.",
    pricing: "Gratis udgave; betalt abonnement for flere funktioner.",
    url: "https://www.gmbeverywhere.com",
  },
  {
    name: "Local Falcon",
    category: "lokal",
    role: "Placering på kortet",
    summary:
      'Måler jeres placering på Google Maps i et net af punkter rundt om byen, fx for "elektriker Horsens".',
    body: [
      "En almindelig rangering viser kun én placering. Local Falcon viser, hvor I ligger i hver del af byen, så man kan se, hvor langt jeres synlighed rækker, og om den vokser.",
      "Virker også for servicevirksomheder, der kører ud til kunderne og har skjult adresse.",
    ],
    whenToUse:
      "Efter lanceringen, fx én scanning om måneden for de vigtigste lokale søgninger.",
    pricing: "Betalt efter forbrug (kreditter pr. scanning).",
    url: "https://www.localfalcon.com",
  },
  {
    name: "Ahrefs Webmaster Tools",
    category: "links",
    role: "Jeres links",
    summary:
      "Gratis udgave af Ahrefs til jeres eget site: viser, hvem der linker til jer, og finder tekniske fejl.",
    body: [
      "Ahrefs har et af de største indekser over links. Den gratis udgave dækker kun sites, man selv ejer, og viser nye og tabte links, hvilke sider der får links, og hvilke tekster der linkes med.",
      "Til at se konkurrenternes links bruger vi Ubersuggest.",
    ],
    whenToUse: "Efter lanceringen: et månedligt tjek af nye og tabte links.",
    pricing: "Gratis for jeres eget, verificerede site.",
    url: "https://ahrefs.com/webmaster-tools",
  },
  {
    name: "Hunter",
    category: "links",
    role: "Outreach",
    summary:
      "Finder den rigtige e-mailadresse hos en virksomhed eller forening, man vil kontakte om et link.",
    body: [
      "For lokale virksomheder er lokale links ofte de mest værdifulde: samarbejdspartnere, kunder, lokale foreninger, erhvervsnetværk og sponsorater. Hunter finder kontaktpersonen, så henvendelsen når frem til den, der kan sige ja.",
      "Henvendelserne skrives personligt. Masseudsendelser giver dårlige svar og kan skade jeres navn.",
    ],
    whenToUse:
      "Når vi laver en liste over lokale steder, der kunne linke til jer.",
    pricing: "Gratis udgave med et antal søgninger pr. måned; betalt for mere.",
    url: "https://hunter.io",
  },
];

/* ─── SEO-oversigt ─────────────────────────────────────────────
 * Hele SEO-faget delt op i discipliner (generel drejebog, ikke kundespecifik).
 * Vises under Værktøjer → SEO-oversigt. `see` henviser til et værktøj eller en
 * teknik, der allerede står i dashboardet. Bygget på en oversigt Andreas fandt
 * 27/10-2026; "SEO Wins" (hacks) er udeladt, og Lokal SEO er tilføjet.
 */
export type SeoMapItem = {
  name: string;
  /** Én sætning: hvad det er. */
  text: string;
  /** Henvisning til noget i dashboardet, fx "Teknikker: Long-tail-strategien". */
  see?: string;
};

export type SeoMapArea = {
  title: string;
  /** Det engelske navn, man møder i artikler og værktøjer. */
  en: string;
  summary: string;
  items: SeoMapItem[];
};

export const seoMapIntro =
  "Hele SEO-faget på én side: de discipliner, det består af, og hvad hvert punkt dækker. Brug den som tjekliste, når en ny kunde eller opgave skal vurderes. Henvisningerne peger på værktøjer og teknikker, der allerede er beskrevet her i dashboardet.";

export const seoMap: SeoMapArea[] = [
  {
    title: "Søgeordsanalyse",
    en: "Keyword Research",
    summary:
      "Find ud af, hvad målgruppen søger efter, og hvad der er realistisk at vinde.",
    items: [
      {
        name: "Find søgeord",
        text: "Saml de ord og spørgsmål, kunderne bruger, fra Search Console, Googles forslag, konkurrenter og kundernes egne formuleringer.",
        see: "Værktøjer: Ubersuggest",
      },
      {
        name: "Long-tail-søgeord",
        text: "Lange, specifikke søgninger med få søgninger, men høj købsintention og lav konkurrence.",
        see: "Teknikker: Long-tail-strategien",
      },
      {
        name: "Søgeord med lav konkurrence",
        text: "Ord, hvor de øverste resultater er svage, så et nyt eller lille site kan komme op.",
      },
      {
        name: "Søgevolumen",
        text: "Hvor mange der søger pr. måned. Et estimat fra værktøjerne; Search Console viser de rigtige tal, når siden er live.",
      },
      {
        name: "Analyse af søgeresultatet",
        text: "Se, hvad Google faktisk viser: hvilken type sider, kort, videoer, forumtråde. Det afgør, hvilken side der skal laves.",
      },
    ],
  },
  {
    title: "On-page SEO",
    en: "On-page SEO",
    summary: "Det, der står på selve siden og i dens kode.",
    items: [
      {
        name: "Sidetitel",
        text: "Den blå overskrift i Google. Det vigtigste enkeltstående signal på siden og det, der får folk til at klikke.",
      },
      {
        name: "Overskrifter",
        text: "Én H1, der siger, hvad siden handler om, og H2/H3, der deler indholdet logisk op.",
      },
      {
        name: "URL",
        text: "Kort, læsbar og stabil adresse med emnet i. Ændres helst aldrig efter lancering.",
      },
      {
        name: "Billed-SEO",
        text: "Alt-tekst, beskrivende filnavne, rigtige mål og moderne formater, så billederne hjælper og ikke sinker.",
      },
      {
        name: "Intern linking",
        text: "Links mellem egne sider, så Google finder dem og forstår, hvilke sider der er vigtigst.",
        see: "Teknikker: Hub-and-spoke",
      },
      {
        name: "Strukturerede data",
        text: "Kode (JSON-LD), der fortæller Google, hvad siden er: virksomhed, FAQ, artikel, anmeldelser.",
        see: "Teknikker: Structured data",
      },
      {
        name: "Klikrate (CTR)",
        text: "Titler og beskrivelser, der får flere til at vælge jeres resultat frem for nabolinjen.",
      },
    ],
  },
  {
    title: "Indholdsoptimering",
    en: "Content Optimization",
    summary: "Indhold, der svarer bedre på spørgsmålet end konkurrenternes.",
    items: [
      {
        name: "Gap-analyse",
        text: "Find emner og spørgsmål, konkurrenterne dækker, og som I mangler.",
      },
      {
        name: "NLP-optimering",
        text: "Dæk de begreber og spørgsmål, der naturligt hører til emnet, så Googles sprogmodeller forstår siden.",
      },
      {
        name: "Entiteter",
        text: "Nævn de ting, personer, steder og begreber, emnet består af, og forbind dem tydeligt.",
      },
      {
        name: "Opdatering af indhold",
        text: "Gennemgå og opdatér gamle sider og artikler, så de forbliver korrekte og konkurrencedygtige.",
      },
      {
        name: "Læsbarhed",
        text: "Korte afsnit, klare mellemrubrikker og et sprog, målgruppen forstår.",
      },
    ],
  },
  {
    title: "Teknisk SEO",
    en: "Technical SEO",
    summary:
      "At Google kan finde, læse og indeksere siderne hurtigt og uden fejl.",
    items: [
      {
        name: "Crawling",
        text: "Googles robot skal kunne nå alle vigtige sider via links og sitemap.",
        see: "Værktøjer: Screaming Frog",
      },
      {
        name: "Indeksering",
        text: "De rigtige sider skal med i Google, og test-, dublet- og tynde sider skal holdes ude.",
        see: "Værktøjer: Google Search Console",
      },
      {
        name: "XML-sitemap",
        text: "En liste over alle sider, som indsendes i Search Console.",
      },
      {
        name: "robots.txt",
        text: "Fortæller robotterne, hvad de må og ikke må gennemgå.",
      },
      {
        name: "Omdirigeringer",
        text: "301-omdirigeringer fra gamle adresser til nye, så placeringer og links ikke går tabt ved et nyt site.",
      },
      {
        name: "Hastighed",
        text: "Hurtige sider og gode Core Web Vitals, især på mobil.",
        see: "Værktøjer: PageSpeed Insights",
      },
      {
        name: "Analyse af logfiler",
        text: "Serverens logfiler viser, hvordan Googles robot faktisk gennemgår sitet. Mest relevant for store sites.",
      },
      {
        name: "Rendering",
        text: "Siderne skal kunne læses uden at vente på JavaScript; statisk genererede sider er bedst.",
        see: "Teknikker: Static Site Generation",
      },
    ],
  },
  {
    title: "Lokal SEO",
    en: "Local SEO",
    summary:
      'Synlighed for søgninger med et bynavn eller "i nærheden", på kortet og i de almindelige resultater.',
    items: [
      {
        name: "Google Business Profile",
        text: "Profilen på Google Maps: kategori, ydelser, serviceområde, billeder og opslag.",
        see: "Værktøjer: Google Business Profile",
      },
      {
        name: "Anmeldelser",
        text: "Antal, hvor nye de er, og svar på dem. Et af de stærkeste lokale signaler.",
      },
      {
        name: "Ens navn, adresse og telefon (NAP)",
        text: "Præcis de samme oplysninger på hjemmesiden, i profilen, i CVR og i opslagsværker.",
      },
      {
        name: "Lokale opslag",
        text: "Profiler på Krak, De Gule Sider, Proff, Trustpilot og branchesider.",
      },
      {
        name: "Bysider",
        text: "Én side pr. by med rigtigt lokalt indhold. Aldrig sider, hvor kun bynavnet er skiftet ud.",
      },
      {
        name: "Måling på kortet",
        text: "Placeringen på Google Maps i forskellige dele af byen.",
        see: "Værktøjer: Local Falcon",
      },
    ],
  },
  {
    title: "Linkbuilding og off-page",
    en: "Link Building",
    summary:
      "Links og omtale fra andre sider, der giver jeres domæne autoritet.",
    items: [
      {
        name: "Digital PR",
        text: "Historier, data eller udtalelser, som medier vil skrive om og linke til.",
      },
      {
        name: "Gæsteindlæg",
        text: "Faglige artikler på andres relevante sites med et link tilbage. Kvalitet frem for mængde.",
      },
      {
        name: "Brudte links",
        text: "Find døde links på andre sites, og tilbyd jeres side som erstatning.",
      },
      {
        name: "Omtaler uden link",
        text: "Find steder, der nævner firmanavnet uden at linke, og bed om linket.",
      },
      {
        name: "Linkværdigt indhold",
        text: "Guides, værktøjer, prisoversigter eller undersøgelser, som andre naturligt henviser til.",
      },
      {
        name: "Journalistforespørgsler",
        text: "Svar på journalisters efterlysninger af kilder (fx HARO, Qwoted, Featured) og få omtale med link.",
        see: "Værktøjer: Hunter",
      },
      {
        name: "Platform-SEO",
        text: "Indhold i eget navn på stærke platforme som YouTube, Reddit og LinkedIn.",
        see: "Teknikker: Parasite SEO",
      },
    ],
  },
  {
    title: "AI-søgning",
    en: "AI SEO",
    summary:
      "At blive nævnt og citeret, når folk spørger ChatGPT, Perplexity eller Googles AI-svar.",
    items: [
      {
        name: "Synlighed i AI-søgning",
        text: 'Om jeres firma og sider dukker op i AI-svar. Dashboardets fane "AI-søgning" måler besøg fra AI-tjenester.',
      },
      {
        name: "Entitetsoptimering",
        text: "Gør det entydigt, hvem virksomheden er: ens navn overalt, strukturerede data og sameAs-links til profiler.",
      },
      {
        name: "AI-citater",
        text: "Klare, faktuelle svar og tal, som AI-tjenesterne kan citere og linke til.",
      },
      {
        name: "Omtale på Reddit",
        text: "AI-tjenesterne læser fora. Ægte omtale og svar dér kan påvirke, hvad de anbefaler.",
      },
      {
        name: "Omtale hos andre",
        text: "Anmeldelser, artikler, lister og branchesider, der nævner jer. AI vægter, hvad andre siger.",
      },
    ],
  },
  {
    title: "International SEO",
    en: "International SEO",
    summary: "Sites på flere sprog eller til flere lande.",
    items: [
      {
        name: "hreflang",
        text: "Kode, der fortæller Google, hvilken sprogversion der passer til hvilket land.",
      },
      {
        name: "Flersproget SEO",
        text: "Struktur (fx /en/ og /de/), egne titler og søgeord pr. sprog.",
      },
      {
        name: "Oversættelse",
        text: "Søgeordene findes pr. sprog, ikke ved at oversætte de danske ord direkte.",
      },
    ],
  },
  {
    title: "Måling og analyse",
    en: "Analytics",
    summary: "Hvad virker, og hvad skal ændres.",
    items: [
      {
        name: "Google Search Console",
        text: "Klik, visninger og placeringer direkte fra Google.",
        see: "Værktøjer: Google Search Console",
      },
      {
        name: "Bing Webmaster Tools",
        text: "Bings udgave af Search Console. Bings indeks bruges også af flere AI-tjenester.",
      },
      {
        name: "Google Analytics",
        text: "Hvad besøgende gør på siden, og om de tager kontakt.",
        see: "Værktøjer: GA4",
      },
      {
        name: "Rapportering",
        text: "Faste månedlige tal, der viser udviklingen. Dette dashboard er Horizens udgave.",
      },
    ],
  },
  {
    title: "Værktøjer",
    en: "SEO Tools",
    summary:
      "De store betalte suiter og de små hjælpere. Dem, vi bruger, står under Værktøjer.",
    items: [
      {
        name: "Ahrefs",
        text: "Stor suite med et af de bedste indekser over links. Den gratis Webmaster Tools dækker eget site.",
        see: "Værktøjer: Ahrefs Webmaster Tools",
      },
      {
        name: "Semrush",
        text: "Stor suite til søgeord, konkurrenter, links og teknisk audit.",
      },
      {
        name: "Keywords Everywhere",
        text: "Udvidelse til browseren, der viser søgevolumen direkte i Google.",
      },
      {
        name: "Screaming Frog",
        text: "Gennemgår hele sitet og finder tekniske fejl.",
        see: "Værktøjer: Screaming Frog",
      },
    ],
  },
  {
    title: "Vækst",
    en: "Growth",
    summary: "Det, SEO i sidste ende skal give.",
    items: [
      {
        name: "Organisk trafik",
        text: "Besøg fra Google, som ikke er betalte.",
      },
      {
        name: "Henvendelser",
        text: "Opkald, mails og formularer fra den trafik. Det vigtigste tal for de fleste kunder.",
      },
      {
        name: "Konverteringsoptimering",
        text: "Flere henvendelser fra de samme besøg: tydelige knapper, tillid, hurtige sider.",
      },
      {
        name: "Omsætning",
        text: "Hvad henvendelserne bliver til. Kræver, at kunden fortæller, hvilke der blev til opgaver.",
      },
      {
        name: "Skalering",
        text: "Flere sider, byer eller ydelser, når fundamentet virker.",
      },
    ],
  },
];

/* ─── Spørgsmål til kunden ──────────────────────────────────────
 * Åbne beslutninger, som kun kunden kan afgøre (hensigt, prioritering, fakta).
 * Vises på fanen "Spørgsmål" med en prik, når der er kommet nye spørgsmål
 * eller svar siden sidst. Skriv svaret ind som `answer`, når spørgsmålet er
 * afklaret; det vises som note under spørgsmålet. */

/**
 * Udfyldes på forhånd i fanen "Beskeder" (kun Horizen), så hver besked ikke
 * skal skrives fra bunden. reviewLink: Google-profilen → "Anmod om anmeldelser"
 * (g.page/r/…/review). smsSign: hilsenen i SMS'en til kundens egne kunder.
 */
export const clientMessageDefaults = {
	name: '',
	to: '',
	reviewLink: '',
	smsSign: '',
}

/**
 * FASTE MODTAGERE (regel, Andreas 10/11-2026): beskeder fra fanen "Beskeder"
 * kan KUN sendes til adresserne her. Man vælger dem fra en liste og kan ikke
 * skrive en adresse selv, så en mail aldrig ryger til en anden kundes adresse
 * ved en fejl. /api/seo-message afviser alt, der ikke står her. Tom liste =
 * ingen kan sendes. `name` udfylder "Hej …" i mailen.
 */
export const clientRecipients: { email: string; name: string }[] = [
	// Udfyld pr. kunde, fx { email: 'info@kunde.dk', name: 'Fornavn' },
]

/**
 * Færdige beskeder i fanen "Beskeder" (kun Horizen), som egne knapper under
 * "Klar til afsendelse" (fra Miljøkontoret, Andreas 10/11-2026: "så jeg bare
 * kan trykke på den og sende den afsted"). Et tryk vælger skabelonen og
 * udfylder felterne, så Horizen kun skal tjekke og trykke send. En kladde
 * forsvinder af sig selv, når en besked med samme overskrift er sendt.
 * Er der kun én, er den valgt på forhånd. Tom liste = ingen kladder.
 *
 * Eksempel på formatet:
 * { id: 'moede-2026-11-10', label: 'Opsummering af mødet 10. november',
 *   template: 'moede', fields: { heading: '…', intro: '…' } }
 */
export const clientMessageDrafts: MessageDraft[] = []

export type ClientQuestion = {
	/** Fast nøgle til svaret, kunden gemmer i dashboardet (seoQuestionAnswer).
	 * Uden id bruges en nøgle ud fra spørgsmålets tekst. Ret ikke id, når der er svaret. */
	id?: string
	/** Hvornår spørgsmålet blev sendt til kunden ('ÅÅÅÅ-MM-DD'); vises som "Sendt [dato]". */
	askedAt?: string
	area: string
	question: string
	context: string
	/** Svar/beslutning, når spørgsmålet er afklaret (dato som 'ÅÅÅÅ-MM-DD'). */
	answer?: { date: string; text: string }
}

/** Nøglen, et svar gemmes under (bogstaver, tal og bindestreg) */
export function questionKey(q: ClientQuestion) {
	return (
		q.id ??
		q.question
			.toLowerCase()
			.replace(/æ/g, 'ae')
			.replace(/ø/g, 'oe')
			.replace(/å/g, 'aa')
			.replace(/[^a-z0-9]+/g, '-')
			.replace(/^-|-$/g, '')
			.slice(0, 80)
	)
}

/**
 * Spørgsmål til kunden. Tom ved lancering: nye spørgsmål oprettes i Studio
 * ("+" → "Spørgsmål til kunden"). Gamle kan stå her i formatet:
 * { area: 'Ydelser', question: '…?', context: 'Hvorfor vi spørger', answer?: { date, text } }
 * Tom liste = "Ingen åbne spørgsmål".
 */
export const clientQuestions: ClientQuestion[] = []

/* ─── Din to-do: det, vi har brug for, at kunden gør ───────────
 *
 * Ny opgave lander i Indbakke → "Nye opgaver". Kunden trykker "Set, læg på min
 * liste" (seoTodoSeen), og så står den under Opgaver → "Jeres opgaver"
 * (Andreas 16/11-2026). Opgaverne er adskilt fra spørgsmålene.
 * Spørgsmål = vi skal bruge kundens viden (kunden svarer med ord). To-do =
 * kunden skal gøre noget. Hver opgave siger, hvorfor den er vigtig, og hvad vi
 * har gjort klar, så den kan klares på få minutter. Kunden trykker "Det er
 * gjort" (gemmes i Sanity som seoTodoDone via POST /api/seo-todo), og Horizen
 * kan se datoen og følge op. `id` må ikke ændres, når en opgave er markeret
 * som gjort.
 */
export type ClientTodo = {
	id: string
	/** Hvornår opgaven blev sendt til kunden ('ÅÅÅÅ-MM-DD'); vises som "Sendt [dato]". */
	askedAt: string
	area: string
	title: string
	/** Hvorfor det er vigtigt, i kundens sprog. */
	why: string
	/** Det, vi har gjort klar, eller hvordan det gøres, trin for trin. */
	steps?: string[]
	/** Tekst, kunden kan kopiere med én knap (fx en SMS til kunderne). */
	copyText?: { label: string; text: string }
	/** Overskrift over feltet (uden står "Skriv her"). Feltet vises kun med notePlaceholder. */
	noteLabel?: string
	/** Felt til en bemærkning, fx kontaktinfo eller rettelser (placeholder-teksten). */
	notePlaceholder?: string
	/** Kort forklaring under feltets overskrift. */
	noteHelp?: string
	/**
	 * Flueben, der skal sættes, før en udfyldt bemærkning kan gemmes (fx "De har
	 * sagt ja til, at Horizen kontakter dem"). Gemmes som `consent`.
	 */
	noteConsent?: string
	/**
	 * Links, kunden skal åbne (fx afsnit på sitet); åbner i en ny fane. Med
	 * `ask` får hvert link sit eget lille svarfelt (gemmes som linkNotes).
	 */
	links?: { label: string; href: string; hint?: string; ask?: string }[]
	/**
	 * Hvilken slags opgave (Andreas 16/11-2026). Styrer knappen og status:
	 * 'handling' (standard): "Det er gjort" → Gjort
	 * 'laes': kun til orientering: "Set" lukker den helt → Set
	 * 'godkend': noget kunden skal godkende fagligt: "Godkendt" → Godkendt
	 */
	kind?: 'handling' | 'laes' | 'godkend'
	/** Egen knaptekst, hvis typen ikke passer (sjældent). */
	doneLabel?: string
	/** Lukket af Horizen uden for dashboardet (fx klaret i telefonen). */
	closed?: { date: string; text: string }
}

/** Teksten i boksen øverst i "Jeres opgaver" (Andreas 16/11-2026: kort, generel og uden pres). */
export const todoIntro =
	'Der venter nogle opgaver til dig i forbindelse med vores fælles indsats.'

// Tom liste = "Der er ikke noget, du skal gøre lige nu", og ingen gul bjælke
// på Overblik. Eksempel på formatet:
//
// {
// 	id: 'anmeldelser-google',
// 	askedAt: '2026-01-01',
// 	area: 'Anmeldelser på Google',
// 	title: 'Bed 3-5 faste kunder om en anmeldelse på Google',
// 	why: 'Anmeldelser er en af de vigtigste ting for at komme med på Googles kort over lokale firmaer, og AI-tjenester bruger dem også, når de anbefaler et firma.',
// 	steps: [
// 		'Vælg 3-5 kunder, der har været glade for samarbejdet.',
// 		'Kopiér beskeden herunder og send den som SMS eller mail. Skift [navn] ud med kundens navn.',
// 	],
// 	copyText: {
// 		label: 'Kopiér beskeden',
// 		text: 'Hej [navn]. Tak for et godt samarbejde. Vil du skrive et par ord på Google om, hvordan I oplevede det? Det tager et minut: [link til jeres Google-profil]',
// 	},
// 	time: '15 min',
// },
export const clientTodos: ClientTodo[] = []

/* ─── Fund-register (kun Horizen, Andreas 15/11-2026) ───────────
 *
 * Det ENE sted for fund og løse ender: alt, der er fundet (fx i månedens
 * gennemgang) eller står åbent efter en session, med dato for, hvornår det
 * blev fundet, og hvornår det blev løst. Vises under "Kun Horizen" →
 * Fund-register; kunden ser det ikke. Opdateres i tjeklistens trin 14 og ved
 * afslutning af hver session. Klarede punkter bliver stående (historik).
 * Kundens review-kalender har kun datoerne og henviser hertil.
 */
export type FindingStatus = 'aaben' | 'venter' | 'udskudt' | 'klaret'
export type FindingCategory =
	| 'Indhold'
	| 'Teknik'
	| 'Google-profil'
	| 'Autoritet'
	| 'Måling'
	| 'Kundeønske'
	| 'Dashboard'
	| 'Drift'

export type Finding = {
	id: string
	title: string
	/** Hvornår det blev fundet ('ÅÅÅÅ-MM-DD'). */
	foundAt: string
	/** Hvor det kom fra, fx "Gennemgang nov. 2026, trin 6". */
	source: string
	category: FindingCategory
	owner: 'Horizen' | 'Andreas' | 'Michael'
	status: FindingStatus
	/** Hvad det kræver, eller hvad det venter på / hvorfor det er udskudt. */
	note?: string
	/** Når det er klaret ('ÅÅÅÅ-MM-DD') + hvad der blev gjort. */
	doneAt?: string
	doneNote?: string
}

export const findings: Finding[] = [
	// Eksempel (fjern kommentaren og ret til):
	// { id: 'side-h1', title: 'Siden mangler søgeord i hovedoverskriften', foundAt: '2026-11-15', source: 'Gennemgang nov. 2026, trin 5', category: 'Indhold', owner: 'Horizen', status: 'aaben', note: 'Hvad det kræver, eller hvad det venter på.' },
	// Klaret: status: 'klaret', doneAt: 'ÅÅÅÅ-MM-DD', doneNote: 'Hvad der blev gjort.'
]


/* ─── Katalog over mulige nye sider (tilkøb) ────────────────────
 * Sider, kunden selv har ønsket eller vi har foreslået, som ligger uden for den
 * løbende aftale. Grupperet i kategorier, foldbare, med bølge, impact, timeskøn
 * og evt. lovkrav pr. underside. Tom liste = sektionen skjules på Plan-fanen.
 * Bølge og impact er kvalificerede hypoteser, ikke verificerede søgetal. */
export type CatalogImpact = 'high' | 'medium' | 'low'

export type CatalogSubpage = {
	title: string
	slug: string
	/** Med i første bølge. */
	firstWave?: boolean
	/** Bundet juridisk krav eller kontrolpunkt, der SKAL med i teksten. */
	legalNote?: string
}

export type CatalogCategory = {
	number: number
	name: string
	/** Anbefalet bygge-bølge: 1 = først, 3 = sidst. */
	priority: 1 | 2 | 3
	impact: CatalogImpact
	/** Groft planlægnings-/salgsskøn i timer for hele kategorien. */
	estimateHours: number
	/** URL-base for kategoriens undersider. */
	base: string
	/** Slug, hvis kategorien allerede har en hovedside i dag. */
	existingMainPage?: string
	note: string
	subpages: CatalogSubpage[]
}

export const serviceCatalogNote =
	'Eksempel: kundens ønskede undersider, grupperet i kategorier. Det ligger uden for den løbende SEO-aftale og kan tilkøbes som et samlet forløb eller løbende via retaineren. Bølge og impact er kvalificerede hypoteser, ikke verificerede søgetal. Timerne er grove skøn.'

/** Engangs-fundament (skabelon, route, kategori-kort), før undersiderne kan fyldes på. 0 = vises ikke. */
export const serviceCatalogFoundationHours = 10

// EKSEMPLER: erstat med projektets eget katalog (tom liste = sektionen skjules).
export const serviceCatalog: CatalogCategory[] = []

/* ─── Månedens tjekliste (Andreas 10/11-2026) ─────────────────
 *
 * Den faste rute gennem den månedlige SEO-gennemgang, fra top til bund.
 * Fluebenene gemmes pr. måned i Sanity (seoMonthlyChecklist, kun via
 * dashboardet, aldrig i Studio) og starter forfra den 3. i måneden.
 * Horizen sætter flueben; kunden kan se dem (dokumentation for de
 * 2-3 timer af retaineren, der er afsat til gennemgangen).
 * `id` må ikke ændres, når en måned er i gang (fluebenene peger på det).
 */
export type ChecklistStep = {
	id: string
	title: string
	minutes: number
	description: string
	/** Kun hver 3. måned (jan, apr, jul, okt). */
	quarterly?: boolean
	/** Kun én gang om året, i denne måned (1-12) */
	yearlyMonth?: number
}

export type ChecklistPhase = { title: string; steps: ChecklistStep[] }

/**
 * Afsat til gennemgangen hver måned (Andreas 10/11-2026): 2 timer til at
 * gennemgå data og kontrollere, at alt er korrekt, op til 3, hvis vi finder
 * fejl, der skal rettes.
 */
export const checklistHours = '2-3'

export const monthlyChecklist: ChecklistPhase[] = [
	{
		title: 'Data',
		steps: [
			{ id: 'snapshot', title: 'Månedens tal er hentet', minutes: 5, description: 'Tjek, at månedens tal fra Google Search Console er landet i dashboardet: klik, visninger, klikrate og placering, sammenlignet med måneden før.' },
			{ id: 'search-console', title: 'Search Console: fejl, indeksering og sitemap', minutes: 15, description: 'Er alle sider med i Google? Nye fejl, 404-sider eller sider, Google har valgt fra? Er sitemap læst for nylig?' },
			{ id: 'bing', title: 'Bing: indeksering, fejl og AI-svar', minutes: 10, description: 'I Bing Webmaster Tools: er sitemap læst for nylig, er der nye fejl, og er alle sider med? Vi noterer klik og visninger fra Bing, og hvor ofte Copilot nævner sitet (AI Performance). Bing driver også DuckDuckGo, Yahoo og Copilot, og ChatGPT henter en del af sine søgninger fra Bing.' },
			{ id: 'udvikling', title: 'Klik og visninger: hvad steg, og hvad faldt', minutes: 5, description: 'Hvilke sider og søgninger gik frem eller tilbage, og hvorfor? Store udsving undersøges, og vi tjekker, om Google har lavet en opdatering i måneden, så vi ikke retter noget, der ikke er i stykker.' },
			{ id: 'henvendelser', title: 'Henvendelser: kom der kunder fra Google?', minutes: 10, description: 'Under Besøgende → Henvendelser: hvor mange formularer, opkald og mails kom der, og fra hvilke sider? Stiger visningerne, mens henvendelserne står stille, er det siderne, der skal arbejdes med, ikke placeringerne.' },
		],
	},
	{
		title: 'Søgeord',
		steps: [
			{ id: 'quick-wins', title: 'Quick wins: søgninger på plads 5-15', minutes: 20, description: 'Søgninger tæt på toppen, hvor små justeringer af titel, tekst eller interne links kan løfte siden op på side 1.' },
			{ id: 'serp', title: 'SERP-tjek af søgeintent', minutes: 30, description: 'Søg på de vigtigste søgeord og se, hvad Google viser øverst: kort med lokale firmaer, prissider, guides eller AI-svar. Passer det ikke med vores side, justerer vi siden eller skifter søgeord. Står der et AI-svar øverst, ser vi, om sitet bliver nævnt i det.' },
			{ id: 'uventede', title: 'Uventede søgninger, vi dukker op på', minutes: 15, description: 'Relevante søgninger, sitet bliver vist på uden at have valgt dem. Skal en eksisterende side styrkes, eller skal der en ny side til?' },
			{ id: 'saesontal', title: 'Sæsontal er opdateret', minutes: 15, yearlyMonth: 11, description: 'Én gang om året: hent nye månedstal i Ubersuggest (Danmark) for ét primært søgeord pr. ydelse, og opdatér tallene og datoen i src/app/dashboard/seo/season.ts. Så passer årshjulet under Synlighed → Sæsoner og kampagnerådene til året, der kommer.' },
			{ id: 'valgte', title: 'Holder de valgte søgeord?', minutes: 5, description: 'Klarer sidernes valgte søgeord sig som forventet? Planen rettes efter de rigtige tal, og vi tjekker, at to af vores egne sider ikke konkurrerer om den samme søgning.' },
		],
	},
	{
		title: 'Site og lokal synlighed',
		steps: [
			{ id: 'teknik', title: 'Teknisk tjek: SEO-tjek, hastighed og døde links', minutes: 15, description: 'Automatisk SEO-tjek af alle sider, sidehastighed, døde links og strukturerede data. Har vi mistet links fra andre sider?' },
			{ id: 'google-profil', title: 'Google-profil: anmeldelser og opslag', minutes: 15, description: 'Nye anmeldelser besvaret, et opslag eller billede, og navn, adresse og telefon ens overalt.' },
			{ id: 'konkurrenter', title: 'Konkurrent- og strategitjek', minutes: 40, quarterly: true, description: 'Hvad rangerer konkurrenterne på, og hvilke emner bør vi tage før dem? Og det store spørgsmål: går vi stadig efter de rigtige ting? Kun hver 3. måned.' },
		],
	},
	{
		title: 'Plan og rapport',
		steps: [
			{ id: 'handling', title: 'Én handling pr. fund: planen', minutes: 20, description: 'Hvert fund fra gennemgangen får ét konkret næste skridt. Planen gælder nu: vi går i gang med det samme, når der ikke er mere presserende opgaver eller ønsker fra dig, så alt er ryddet op, inden tjeklisten starter forfra.' },
			{ id: 'rapport', title: 'Rapport og aktivitetslog', minutes: 20, description: 'Månedens udvikling og det, vi har gjort, skrives ind i dashboardet.' },
			{ id: 'oprydning', title: 'Oprydning i arbejdsfilerne', minutes: 5, description: 'Midlertidige noter ryddes op, og det, der skal bruges igen, flyttes ind i planen.' },
			{ id: 'register', title: 'Fund-registeret er opdateret', minutes: 10, description: 'Alle fund fra gennemgangen er skrevet ind i Horizens fund-register med dato, og det, der er løst, har fået en slutdato. Så kan vi se fra måned til måned, hvad der er fundet, hvad der er løst, og hvad der har ligget for længe.' },
		],
	},
]

/** Trinene for en given måned ('ÅÅÅÅ-MM'); konkurrenttjekket kun hver 3. måned. */
export function checklistFor(month: string): ChecklistPhase[] {
	const m = Number(month.slice(5, 7))
	const quarter = m % 3 === 1
	return monthlyChecklist.map((p) => ({
		...p,
		steps: p.steps.filter((s) => (!s.quarterly || quarter) && (!s.yearlyMonth || s.yearlyMonth === m)),
	}))
}
