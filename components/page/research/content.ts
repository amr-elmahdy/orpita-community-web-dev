import type { Locale } from "@/i18n/config";

/**
 * The empty research page's two strings. The Arabic is the user's own wording, verbatim; the English
 * is a plain translation of it, shown on the English route while the language toggle is hidden.
 */
export const researchText: Record<Locale, { line: string; text: string }> = {
  ar: {
    line: "مفيش حاجة هنا (حاليا)",
    text: "السيكشن ده مخصص للابحاث في مجال تطوير الالعاب، دراسة السوق و فهم اعمق لتفضيلات اللاعبين ، تابعونا علشان توصلوا لاخر الاخبار",
  },
  en: {
    line: "Nothing here (for now)",
    text: "This is where we'll share our research on game development, market studies and what players actually want. Follow us for the latest.",
  },
};
