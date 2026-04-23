import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery, useConvexAuth } from "convex/react";
import { Sparkles, ArrowRight } from "lucide-react";
import { api } from "@convex/_generated/api";
import { DailyVerseCard } from "@/components/home/DailyVerseCard";
import { WeeklySummaryCard } from "@/components/home/WeeklySummaryCard";
import { StreakDisplay } from "@/components/progress/StreakDisplay";
import { Button } from "@/components/ui/button";
import { useAppContext } from "@/contexts/AppContext";
import { t } from "@/lib/i18n";

export function HomePage() {
  const navigate = useNavigate();
  const { language } = useAppContext();
  const { isAuthenticated } = useConvexAuth();
  const dailyVerse = useQuery(api.content.getDailyVerse);
  const book = useQuery(
    api.content.getBook,
    dailyVerse?.bookId ? { bookId: dailyVerse.bookId } : "skip",
  );
  const streak = useQuery(api.userProgress.getReadingStreak, isAuthenticated ? {} : "skip");
  const textConfig = useQuery(api.content.getTextConfig);

  const verseReference = dailyVerse
    ? `${book?.name ?? dailyVerse.bookId} ${dailyVerse.chapterNumber}:${dailyVerse.verseNumber}`
    : "";

  const heroTitle = useMemo(() => {
    if (textConfig?.textName) return textConfig.textName;
    return "Sacred Reading";
  }, [textConfig]);

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 pb-10 pt-8 sm:px-6 lg:px-8">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-wide text-muted-foreground">Daily Practice</p>
          <h1 className="text-3xl font-display font-bold text-foreground sm:text-4xl">{heroTitle}</h1>
          <p className="mt-2 max-w-xl text-sm text-muted-foreground">
            A calm space for reading, reflection, and guided study.
          </p>
        </div>
        <Button variant="outline" onClick={() => navigate("/ai-chat")}
        >
          <Sparkles className="mr-2 h-4 w-4" />
          {t(language, "aiChat")}
        </Button>
      </header>

      <DailyVerseCard
        verse={
          dailyVerse
            ? {
                bookId: book?.name ?? dailyVerse.bookId,
                chapterNumber: dailyVerse.chapterNumber,
                verseNumber: dailyVerse.verseNumber,
                verseText: dailyVerse.verseText,
              }
            : null
        }
        onReadContext={() =>
          dailyVerse
            ? navigate(`/read/${dailyVerse.bookId}/${dailyVerse.chapterNumber}`)
            : navigate("/read")
        }
        onShare={async () => {
          if (!dailyVerse) return;
          const shareText = `[${verseReference}]\n"${dailyVerse.verseText}"`;
          if (navigator.share) {
            await navigator.share({ text: shareText });
          } else {
            await navigator.clipboard.writeText(shareText);
          }
        }}
        onAskAi={() => {
          if (!dailyVerse) return;
          navigate("/ai-chat", { state: { seed: verseReference } });
        }}
        onReflection={() => {
          if (!dailyVerse) return;
          navigate("/reflection", { state: { verseReference, verseText: dailyVerse.verseText } });
        }}
      />

      <WeeklySummaryCard />

      <div className="grid gap-4 md:grid-cols-[1.2fr,1fr]">
        <div className="rounded-3xl border border-border/60 bg-background/90 p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-foreground">Today&apos;s focus</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Continue your reading plan or explore a guided study to stay consistent.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button onClick={() => navigate("/plans")}>Explore reading plans</Button>
            <Button variant="secondary" onClick={() => navigate("/read")}
            >
              Open reader
            </Button>
          </div>
        </div>
        <div className="space-y-4">
          <StreakDisplay currentStreak={streak?.currentStreak ?? 0} bestStreak={streak?.bestStreak ?? 0} />
          <div className="rounded-2xl border border-border/60 bg-muted/40 p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs uppercase tracking-wide text-muted-foreground">Quick Actions</p>
                <p className="text-sm text-foreground">Jump into study tools</p>
              </div>
              <ArrowRight className="h-4 w-4 text-muted-foreground" />
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              <Button size="sm" variant="secondary" onClick={() => navigate("/search")}>Search passages</Button>
              <Button size="sm" variant="secondary" onClick={() => navigate("/favorites")}>Favorites</Button>
              <Button size="sm" variant="secondary" onClick={() => navigate("/quizzes")}>Quizzes</Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
