import { TRUSTPILOT } from "@/lib/testimonials";

/**
 * Almindeligt tekstlink til Horizens profil på Trustpilot.
 *
 * Trustpilots brandregler tillader deres navn som tekst og et link til
 * profilen. Egne mærker med deres stjerner, score eller antal anmeldelser er
 * ikke tilladt uden for deres officielle widgets (besked fra Trustpilot
 * 12/2026), så dem viser vi ikke.
 */
export default function TrustpilotLink({
  children = "Læs alle anmeldelser på Trustpilot",
  className = "",
}: {
  children?: string;
  className?: string;
}) {
  return (
    <a
      href={TRUSTPILOT.url}
      target="_blank"
      rel="noopener"
      className={`text-xs font-medium text-muted underline underline-offset-4 decoration-border transition-colors duration-300 hover:text-foreground hover:decoration-foreground ${className}`}
    >
      {children}
    </a>
  );
}
