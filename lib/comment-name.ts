import { COMMENT_NAME_MAX } from "./comments";

const KEY = "orpita:comment-name";

/** This name stays in this browser. Storage restrictions must never block commenting. */
export function readCommentName(): string {
  try {
    return localStorage.getItem(KEY)?.trim().slice(0, COMMENT_NAME_MAX) ?? "";
  } catch {
    return "";
  }
}

/** Call only after a comment is saved, so cancelled or failed drafts do not replace the name. */
export function rememberCommentName(name: string): void {
  try {
    const value = name.trim().slice(0, COMMENT_NAME_MAX);
    if (value) localStorage.setItem(KEY, value);
  } catch {
    // Private browsing or disabled storage: commenting still works.
  }
}
