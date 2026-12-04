"use client";

import { useEffect, useRef, useState } from "react";
import Select, { FilterIcon, SortIcon, type Opt } from "../../shared/Select";
import Pager from "../../shared/Pager";
import SliderControls from "../../shared/SliderControls";
import PauseChip from "../../shared/PauseChip";
import { DialogShell, useModalDialog } from "../../shared/ModalDialog";
import CommentForm from "../game/CommentForm";
import RateForm from "../game/RateForm";

/** The chip is normally over a screenshot; on the gallery the stage is a plain frame. */
const STAGE: React.CSSProperties = { position: "relative", width: 220, height: 130 };

const STAGE_BG: React.CSSProperties = {
  position: "absolute",
  inset: 0,
  borderRadius: 16,
  background: "linear-gradient(135deg, #2a1a52, #150a2e)",
  boxShadow: "inset 0 0 0 1px #ffffff26",
};

const SORTS: Opt<"new" | "old" | "az">[] = [
  { value: "new", label: "Newest first" },
  { value: "old", label: "Oldest first" },
  { value: "az", label: "A to Z" },
];

const FILTERS: Opt<"all" | "open" | "soon">[] = [
  { value: "all", label: "All games" },
  { value: "open", label: "Open now" },
  { value: "soon", label: "Opening soon" },
];

/** Select, closed. */
export function SelectClosed() {
  const [v, setV] = useState<"new" | "old" | "az">("new");
  return <Select label="Sort" icon={<SortIcon />} value={v} options={SORTS} onChange={setV} />;
}

/** Select with its list open: the same component, opened by a click after it mounts. */
export function SelectOpen() {
  const [v, setV] = useState<"all" | "open" | "soon">("all");
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const t = setTimeout(() => {
      box.current?.querySelector("button")?.click();
    }, 400);
    return () => clearTimeout(t);
  }, []);
  return (
    <div ref={box}>
      <Select label="Filter" icon={<FilterIcon />} value={v} options={FILTERS} onChange={setV} />
    </div>
  );
}

/** Pager: several pages, then a single page where both steps are disabled. */
export function PagerDemo() {
  const [p, setP] = useState(0);
  const [one, setOne] = useState(0);
  return (
    <div className="cg-stack">
      <Pager page={p} pages={4} onGo={setP} labels={{ nav: "Pages", page: "Page", prev: "Previous", next: "Next" }} />
      <Pager page={one} pages={1} onGo={setOne} labels={{ nav: "Pages", page: "Page", prev: "Previous", next: "Next" }} />
    </div>
  );
}

/** Slider arrows and dots. */
export function SliderDemo() {
  const [cur, setCur] = useState(1);
  const titles = ["Art", "Gameplay", "Trailer", "Behind the scenes"];
  return (
    <div className="cg-slider">
      <SliderControls
        count={4}
        cur={cur}
        titles={titles}
        labels={{ prev: "Previous slide", next: "Next slide", dots: "Slides" }}
        onPrev={() => setCur((c) => (c - 1 + 4) % 4)}
        onNext={() => setCur((c) => (c + 1) % 4)}
        onGo={setCur}
      />
    </div>
  );
}

/** Pause chip inside its stage, shown and hidden. */
export function ChipDemo() {
  const [paused, setPaused] = useState(false);
  return (
    <div className="cg-row">
      <div className="gstage cg-stage chip-show" style={STAGE}>
        <span className="cg-stage-bg" style={STAGE_BG} aria-hidden="true" />
        <PauseChip paused={paused} onToggle={() => setPaused((p) => !p)} pauseLabel="Pause" resumeLabel="Play" />
      </div>
      <div className="gstage cg-stage chip-show" style={STAGE}>
        <span className="cg-stage-bg" style={STAGE_BG} aria-hidden="true" />
        <PauseChip paused onToggle={() => {}} pauseLabel="Pause" resumeLabel="Play" />
      </div>
    </div>
  );
}

/** The modal: a trigger, then the dialog it opens. */
export function ModalDemo() {
  const { dialog, opener, open, close } = useModalDialog();
  return (
    <>
      <button className="btn s" type="button" ref={opener} onClick={open}>
        Open the dialog
      </button>
      <DialogShell
        dialog={dialog}
        labelledBy="cg-dialog-title"
        title="Rate this game"
        closeLabel="Close"
        onClose={close}
      >
        <p className="cg-p">
          The shared dialog: title, close button, scroll lock behind it, a sheet from the bottom on
          phones.
        </p>
      </DialogShell>
    </>
  );
}

/** The comment form, already open, with no backend behind it on the gallery. */
export function CommentFormDemo() {
  return <CommentForm slug="gallery-demo" startOpen />;
}

/** The rating form: one score per criterion. Saving needs Firebase, so the gallery passes a no-op. */
export function RateFormDemo() {
  return <RateForm slug="gallery-demo" onSaved={() => {}} />;
}
