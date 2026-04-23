import { BookOpen, Highlighter, FileText, Flame, Sparkles } from "lucide-react";
import { useQuery } from "convex/react";
import { api } from "@convex/_generated/api";
import { useConvexAuth } from "convex/react";
import { Progress } from "@/components/ui/progress";
import { useAppContext } from "@/contexts/AppContext";
import { t } from "@/lib/i18n";

const MAX_CHAPTERS = 14;
const MAX_HIGHLIGHTS = 20;
const MAX_NOTES = 10;
const MAX_AI = 10;

function barValue(value: number, max: number): number {
  if (value <= 0) return 0;
  return Math.min(100, (value / max) * 100);
}

export function WeeklySummaryCard() {
  const { language } = useAppContext();
  const { isAuthenticated } = useConvexAuth();
  const summary = useQuery(api.weeklySummary.getWeeklySummary, isAuthenticated ? {} : "skip");

  if (!isAuthenticated) return null;

  const items = summary
    ? [
        {
          label: t(language, "weeklyChaptersRead"),
          value: summary.chaptersRead,
          max: MAX_CHAPTERS,
          suffix: "",
          icon: BookOpen,
        },
        {
          label: t(language, "weeklyVersesHighlighted"),
          value: summary.versesHighlighted,
          max: MAX_HIGHLIGHTS,
          suffix: "",
          icon: Highlighter,
        },
        {
          label: t(language, "weeklyNotesWritten"),
          value: summary.notesWritten,
          max: MAX_NOTES,
          suffix: "",
          icon: FileText,
        },
        {
          label: t(language, "weeklyStreakDays"),
          value: summary.streakDaysThisWeek,
          max: 7,
          suffix: "/7",
          icon: Flame,
        },
        {
          label: t(language, "weeklyAiInteractions"),
          value: summary.aiInteractions,
          max: MAX_AI,
          suffix: "",
          icon: Sparkles,
        },
      ]
    : [];

  return (
    <div className="rounded-3xl border border-border/60 bg-gradient-to-br from-amber-50 via-orange-50 to-rose-50 p-6 shadow-sm dark:from-slate-900 dark:via-slate-900 dark:to-slate-950">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-foreground">{t(language, "weeklySummary")}</h2>
        {summary?.weekStart && (
          <span className="text-xs text-muted-foreground">
            {t(language, "weekOf")}{" "}
            {new Date(summary.weekStart).toLocaleDateString(language, {
              month: "short",
              day: "numeric",
              year: "numeric",
            })}
          </span>
        )}
      </div>
      {items.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t(language, "weeklySummaryLoading")}</p>
      ) : (
        <div className="space-y-4">
          {items.map(({ label, value, max, suffix, icon: Icon }) => (
            <div key={label} className="space-y-1.5">
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <Icon className="h-4 w-4 text-amber-600 dark:text-amber-200" />
                  <span className="text-muted-foreground">{label}</span>
                </div>
                <span className="font-medium text-foreground">
                  {value}
                  {suffix}
                </span>
              </div>
              <Progress value={barValue(value, max)} className="h-2" />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
