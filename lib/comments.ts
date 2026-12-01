/**
 * Visitor and imported comments for a game.
 *   games/{slug}/comments/{id}      one comment. Visitors: id = their anonymous uid (one comment each). Imported: written by an admin.
 *   games/{slug}/comments/{id}/votes/{uid}   one like or dislike per visitor.
 * Visitor comments store total (sum of their five ratings, shown as total/5). Imported comments have no rating.
 */
export type CommentSource = "web" | "itch_page" | "itch_jam";

export interface GameComment {
  id: string;
  own?: boolean;
  version?: number;
  edited?: boolean;
  name: string;
  text: string;
  /** Number 0..7 = built-in SVG avatar. String = image URL (imported comments). */
  avatar: number | string;
  source: CommentSource;
  /** Average out of 5, only for visitor comments. */
  avg?: number;
  likes: number;
  /** Imported conversation under the comment. team = written by the Orpita Community account. */
  thread?: { by: string; team: boolean; text: string }[];
  dislikes: number;
  /** Hidden by the site owner (set hidden: true on the document in the console). */
  hidden?: boolean;
}

export const commentLifecycleEnabled = process.env.NEXT_PUBLIC_COMMENT_LIFECYCLE === "true";

export const COMMENT_NAME_MAX = 40;
export const COMMENT_TEXT_MAX = 400;
export const AVATAR_COUNT = 8;

export const SOURCE_LABEL: Record<CommentSource, string> = {
  web: "Orpita Community",
  itch_page: "itch.io game page",
  itch_jam: "itch.io jam page",
};

export interface CommentsApi {
  /** Top liked comments (likes above 0) plus random others, up to `total`. */
  load(slug: string, top: number, random: number): Promise<GameComment[]>;
  edit(slug: string, id: string, changes: { name: string; text: string; avatar: number }): Promise<void>;
  remove(slug: string, id: string): Promise<void>;
  hasCommented(slug: string): Promise<boolean>;
  post(slug: string, c: { name: string; text: string; avatar: number }): Promise<void>;
  /** The visitor's current vote on a comment: 1 like, -1 dislike, 0 none. */
  myVote(slug: string, id: string): Promise<0 | 1 | -1>;
  /** Change the visitor's vote from prev to next (0 removes it). Counters move by exactly that change. */
  vote(slug: string, id: string, prev: 0 | 1 | -1, next: 0 | 1 | -1): Promise<void>;
}

let api: CommentsApi | null = null;
async function getApi(): Promise<CommentsApi | null> {
  if (!process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID) return null;
  return (api ??= (await import("./comments-firebase")).commentsApi);
}

export const commentsConfigured = Boolean(process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID && process.env.NEXT_PUBLIC_FIREBASE_API_KEY);

/** Loads the comments for a page. Throws when the load fails, so the UI can show an error instead of a wrong "no comments yet". */
export async function loadComments(slug: string): Promise<GameComment[]> {
  const a = await getApi();
  if (!a) return [];
  return a.load(slug, 3, 12);
}
export async function hasCommented(slug: string): Promise<boolean> {
  try {
    return (await (await getApi())?.hasCommented(slug)) ?? false;
  } catch {
    return false;
  }
}
export async function postComment(slug: string, c: { name: string; text: string; avatar: number }): Promise<void> {
  const a = await getApi();
  if (!a) throw new Error("not-configured");
  await a.post(slug, c);
  if (typeof window !== "undefined") window.dispatchEvent(new CustomEvent("orpita:comment-posted"));
}
export async function myCommentVote(slug: string, id: string): Promise<0 | 1 | -1> {
  try {
    return (await (await getApi())?.myVote(slug, id)) ?? 0;
  } catch {
    return 0;
  }
}
export async function voteComment(slug: string, id: string, prev: 0 | 1 | -1, next: 0 | 1 | -1): Promise<void> {
  const a = await getApi();
  if (!a) throw new Error("not-configured");
  await a.vote(slug, id, prev, next);
}

export async function editComment(slug: string, id: string, changes: { name: string; text: string; avatar: number }): Promise<void> {
  const a = await getApi(); if (!a || !commentLifecycleEnabled) throw new Error("not-enabled");
  await a.edit(slug, id, changes);
  if (typeof window !== "undefined") window.dispatchEvent(new CustomEvent("orpita:comment-posted"));
}
export async function removeComment(slug: string, id: string): Promise<void> {
  const a = await getApi(); if (!a || !commentLifecycleEnabled) throw new Error("not-enabled");
  await a.remove(slug, id);
  if (typeof window !== "undefined") window.dispatchEvent(new CustomEvent("orpita:comment-posted"));
}
