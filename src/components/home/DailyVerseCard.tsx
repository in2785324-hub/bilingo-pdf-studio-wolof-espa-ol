import { Sparkles, Share2, BookOpenText, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAppContext } from "@/contexts/AppContext";

export type DailyVerse = {
  bookId: string;
  chapterNumber: number;
  verseNumber: number;
  verseText: string;
};

type DailyVerseCardProps = {
  verse: DailyVerse | null | undefined;
  onReadContext?: () => void;
  onShare?: () => void;
  onAskAi?: () => void;
  onReflection?: () => void;
};

export function DailyVerseCard({ verse, onReadContext, onShare, onAskAi, onReflection }: DailyVerseCardProps) {
  const { language } = useAppContext();
  const dateLabel = new Intl.DateTimeFormat(language, { dateStyle: "full" }).format(new Date());

  return (
    <div className="relative overflow-hidden rounded-3xl border border-border/60 bg-gradient-to-br from-amber-50 via-orange-50 to-rose-50 p-6 shadow-sm dark:from-slate-900 dark:via-slate-900 dark:to-slate-950">
      <div className="absolute -right-10 -top-8 h-32 w-32 rounded-full bg-orange-200/40 blur-3xl dark:bg-orange-400/20" />
      <div className="absolute bottom-0 left-10 h-20 w-20 rounded-full bg-rose-200/50 blur-2xl dark:bg-rose-500/20" />
      <div className="relative space-y-4">
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <span className="font-medium">Daily Verse</span>
          <span>{dateLabel}</span>
        </div>
        <div className="space-y-2">
          <p className="text-lg font-semibold text-foreground">
            {verse ? verse.verseText : "Your daily verse will appear here once content is added."}
          </p>
          {verse ? (
            <p className="text-sm text-muted-foreground">
              {`${verse.bookId} ${verse.chapterNumber}:${verse.verseNumber}`}
            </p>
          ) : null}
        </div>
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="secondary" onClick={onReadContext}>
            <BookOpenText className="mr-2 h-4 w-4" />
            Read in context
          </Button>
          <Button size="sm" variant="outline" onClick={onShare}>
            <Share2 className="mr-2 h-4 w-4" />
            Share
          </Button>
          <Button size="sm" variant="outline" onClick={onAskAi}>
            <MessageCircle className="mr-2 h-4 w-4" />
            Ask AI
          </Button>
          <Button size="sm" variant="outline" onClick={onReflection}>
            <Sparkles className="mr-2 h-4 w-4" />
            Reflection
          </Button>
        </div>
      </div>
    </div>
  );
}
