export type Language = string;
export const translations: Record<string, Record<string, string>> = {
  en: {
    home: "Home",
    read: "Read",
    search: "Search",
    favorites: "Favorites",
    plans: "Reading Plans",
    settings: "Settings",
    highlight: "Highlight",
    bookmark: "Bookmark",
    share: "Share",
    note: "Add Note",
    explain: "Explain",
    aiChat: "AI Coach",
    aiReflection: "Reflection",
    askQuestion: "Ask a question...",
    theme: "Theme",
    fontSize: "Font Size",
    language: "Language",
    currentStreak: "Current Streak",
    bestStreak: "Best Streak",
    days: "days",
    startPlan: "Start Plan",
    continuePlan: "Continue",
    dayOf: "Day {current} of {total}",
    takeQuiz: "Take Quiz",
    score: "Score",
    correct: "Correct!",
    incorrect: "Incorrect",
    weeklySummary: "Weekly Summary",
    weeklyChaptersRead: "Chapters read",
    weeklyVersesHighlighted: "Verses highlighted",
    weeklyNotesWritten: "Notes written",
    weeklyStreakDays: "Days active this week",
    weeklyAiInteractions: "AI interactions",
    weekOf: "Week of",
    weeklySummaryLoading: "Loading activity...",
    onboardingSkip: "Skip",
    onboardingNext: "Next",
    onboardingGetStarted: "Get started",
    onboardingSlide1Title: "Read and study",
    onboardingSlide1Desc: "Explore daily verses, read chapters, highlight passages, and add notes to deepen your understanding.",
    onboardingSlide2Title: "AI companion",
    onboardingSlide2Desc: "Ask questions, get reflections, and AI-powered explanations to guide your spiritual growth.",
    onboardingSlide3Title: "Plans and progress",
    onboardingSlide3Desc: "Follow reading plans, take quizzes, track your streak, and see your weekly summary.",
    pdfStudio: "PDF Studio",
    translateToWolof: "Translate to Wolof",
    translateToSpanish: "Translate to Spanish",
    exportPdf: "Export PDF",
    generateTranslation: "Generate Translation",
    studioDescription: "Create beautiful bilingual PDF documents from sacred texts.",
    selectTargetLanguage: "Select Language",
    saveToCloud: "Save to Cloud",
    shareDocument: "Share Document",
    myDocuments: "My Documents",
    deleteDocument: "Delete Document",
    documentSaved: "Document saved to cloud!",
    copyLink: "Copy Share Link",
    noDocumentsFound: "No saved documents found.",
  },
};
export function detectLanguage(): string {
  if (typeof navigator === "undefined") return "en";
  const browserLang = navigator.language.split("-")[0];
  return translations[browserLang] ? browserLang : "en";
}
export function t(lang: string, key: string, params?: Record<string, string | number>): string {
  let text = translations[lang]?.[key] ?? translations.en?.[key] ?? key;
  if (params) {
    Object.entries(params).forEach(([k, v]) => {
      text = text.replace(`{${k}}`, String(v));
    });
  }
  return text;
}
export function addLanguage(code: string, strings: Record<string, string>) {
  translations[code] = strings;
}