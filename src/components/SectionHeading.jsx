/** Oversized editorial section header with index number + eyebrow. */
export default function SectionHeading({ index, eyebrow, title, outline, kicker, id, align = "left" }) {
  return (
    <header className={`reveal-group mb-14 md:mb-20 ${align === "center" ? "text-center" : ""}`}>
      <div className={`flex items-center gap-4 ${align === "center" ? "justify-center" : ""}`}>
        {index && <span className="font-mono text-xs text-volt">{index}</span>}
        <span className="eyebrow">{eyebrow}</span>
      </div>
      <h2 id={id} className="reveal mt-5 font-display text-giant uppercase">
        {title}
        {outline && (
          <>
            {" "}
            <span className="text-outline">{outline}</span>
          </>
        )}
      </h2>
      {kicker && (
        <p
          className={`reveal mt-6 max-w-xl text-base leading-relaxed text-bone-dim md:text-lg ${
            align === "center" ? "mx-auto" : ""
          }`}
        >
          {kicker}
        </p>
      )}
    </header>
  );
}
