"use client";

import { LIMITS } from "@/lib/profiles/model";
import { emptyWork, WORK_LIMITS, type WorkDraft } from "@/lib/profiles/draft";

/**
 * Editor for the works list on the edit-my-profile page (Phase 3).
 * Pure controlled component: the page owns the draft state, validation and saving.
 */
export function WorksEditor({ works, onChange }: { works: WorkDraft[]; onChange: (works: WorkDraft[]) => void }) {
  const set = (i: number, patch: Partial<WorkDraft>) =>
    onChange(works.map((w, j) => (j === i ? { ...w, ...patch } : w)));

  return (
    <div className="wke-list">
      {works.map((w, i) => (
        <div key={w.id ?? `new-${i}`} className="wke-card">
          <div className="wke-head">
            <span className="wke-num">Work {i + 1}</span>
            <button type="button" className="ac-textbtn" onClick={() => onChange(works.filter((_, j) => j !== i))}>
              Remove
            </button>
          </div>
          <label className="ac-field">
            <span>Title</span>
            <input
              type="text"
              maxLength={WORK_LIMITS.title.max}
              placeholder="Night Market (jam game)"
              value={w.title}
              onChange={(e) => set(i, { title: e.target.value })}
            />
          </label>
          <label className="ac-field">
            <span>Description (optional)</span>
            <textarea
              rows={2}
              maxLength={WORK_LIMITS.description.max}
              placeholder="What it is, what you did on it."
              value={w.description}
              onChange={(e) => set(i, { description: e.target.value })}
            />
          </label>
          <label className="ac-field">
            <span>Link</span>
            <input
              type="url"
              inputMode="url"
              placeholder="https://you.itch.io/night-market"
              value={w.link}
              onChange={(e) => set(i, { link: e.target.value })}
            />
          </label>
          <label className="ac-field">
            <span>Image link (optional, allowed hosts only)</span>
            <input
              type="url"
              inputMode="url"
              placeholder="https://i.imgur.com/....png"
              value={w.imageUrl}
              onChange={(e) => set(i, { imageUrl: e.target.value })}
            />
          </label>
        </div>
      ))}
      {works.length < LIMITS.maxWorks && (
        <button type="button" className="ac-textbtn wke-add" onClick={() => onChange([...works, emptyWork()])}>
          + Add a work
        </button>
      )}
    </div>
  );
}
