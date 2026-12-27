/**
 * Gule stjerner til kundeudtalelser (Andreas 27/12-2026). Aldrig i grønne
 * felter med hvid stjerne, som er Trustpilots eget udtryk.
 */
export default function ReviewStars({
  count,
  className = "",
}: {
  count: number;
  className?: string;
}) {
  return (
    <div
      role="img"
      aria-label={`${count} ud af 5 stjerner`}
      className={`flex gap-1 text-[#fbbf24] ${className}`}
    >
      {Array.from({ length: count }).map((_, i) => (
        <svg
          key={i}
          viewBox="0 0 24 24"
          aria-hidden="true"
          className="h-4 w-4 fill-current"
        >
          <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
        </svg>
      ))}
    </div>
  );
}
