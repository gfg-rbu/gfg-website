export function NbSectionDecor({
  corner = "tr",
  color = "yellow",
  stickers = true,
}: {
  corner?: "tr" | "tl" | "br" | "bl";
  color?: "yellow" | "pink" | "teal" | "purple" | "orange";
  stickers?: boolean;
}) {
  return (
    <div className="nb-decor-wrap" aria-hidden="true">
      <span className={`nb-corner-block nb-corner-${corner} nb-corner-${color}`} />
      {stickers && (
        <>
          <span className="nb-geo-sq nb-geo-a" />
          <span className="nb-geo-dot nb-geo-b" />
          <span className="nb-geo-diamond nb-geo-c" />
          <span className="nb-geo-star">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 2l2.4 7.6L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4L12 2z" />
            </svg>
          </span>
        </>
      )}
    </div>
  );
}
