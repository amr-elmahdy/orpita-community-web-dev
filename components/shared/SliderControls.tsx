/** Previous and next arrow buttons and the dots for a slider (styles: .gm-arrow, .gm-dots). */
export default function SliderControls({ count, cur, titles, labels, onPrev, onNext, onGo }: { count: number; cur: number; titles: string[]; labels: { prev: string; next: string; dots: string }; onPrev: () => void; onNext: () => void; onGo: (slide: number) => void }) {
  if (count < 2) return null;
  const icon = (d: string) => (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} />
    </svg>
  );
  return (
    <>
      <button type="button" className="gm-arrow gm-arrow-prev" aria-label={labels.prev} onMouseDown={(e) => e.preventDefault()} onClick={onPrev}>
        {icon("m15 18-6-6 6-6")}
      </button>
      <button type="button" className="gm-arrow gm-arrow-next" aria-label={labels.next} onMouseDown={(e) => e.preventDefault()} onClick={onNext}>
        {icon("m9 18 6-6-6-6")}
      </button>
      <div className="gm-dots" role="group" aria-label={labels.dots}>
        {titles.map((title, i) => (
          <button key={title} type="button" className={i === cur ? "on" : undefined} aria-label={title} aria-current={i === cur ? "true" : undefined} onMouseDown={(e) => e.preventDefault()} onClick={() => onGo(i)} />
        ))}
      </div>
    </>
  );
}
