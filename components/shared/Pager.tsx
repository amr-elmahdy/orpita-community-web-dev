const Chev = ({ d }: { d: string }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);

/** Numbered page buttons with previous and next. Always shown, so one page shows "1" with both steps disabled. `page` is zero-based. */
export default function Pager({ page, pages, onGo, labels }: { page: number; pages: number; onGo: (p: number) => void; labels: { nav: string; page: string; prev: string; next: string } }) {
  return (
    <div className="gm-pager" role="navigation" aria-label={labels.nav}>
      <button type="button" className="gm-pager-step" aria-label={labels.prev} disabled={page === 0} onMouseDown={(e) => e.preventDefault()} onClick={() => onGo(page - 1)}>
        <Chev d="m15 18-6-6 6-6" />
      </button>
      {Array.from({ length: pages }, (_, i) => (
        <button key={i} type="button" className={i === page ? "on" : undefined} aria-label={`${labels.page} ${i + 1}`} aria-current={i === page ? "page" : undefined} onMouseDown={(e) => e.preventDefault()} onClick={() => onGo(i)}>
          {i + 1}
        </button>
      ))}
      <button type="button" className="gm-pager-step" aria-label={labels.next} disabled={page === pages - 1} onMouseDown={(e) => e.preventDefault()} onClick={() => onGo(page + 1)}>
        <Chev d="m9 18 6-6-6-6" />
      </button>
    </div>
  );
}
