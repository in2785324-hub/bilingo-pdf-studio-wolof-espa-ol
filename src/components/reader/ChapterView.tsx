import type { ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Verse } from "@/components/reader/VerseDisplay";

type ChapterViewProps = {
  bookName: string;
  chapterNumber: number;
  verses: Verse[];
  hasPrev: boolean;
  hasNext: boolean;
  onPrev: () => void;
  onNext: () => void;
  renderVerse: (verse: Verse) => ReactNode;
};

export function ChapterView({
  bookName,
  chapterNumber,
  verses,
  hasPrev,
  hasNext,
  onPrev,
  onNext,
  renderVerse,
}: ChapterViewProps) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between rounded-2xl border border-border/60 bg-background/80 px-4 py-3 shadow-sm backdrop-blur">
        <div>
          <p className="text-xs uppercase tracking-wide text-muted-foreground">Reading</p>
          <h2 className="text-xl font-semibold text-foreground">
            {bookName} {chapterNumber}
          </h2>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="icon" onClick={onPrev} disabled={!hasPrev}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="icon" onClick={onNext} disabled={!hasNext}>
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
      <div className="space-y-2">
        {verses.map((verse) => (
          <div key={`${verse.bookId}-${verse.chapterNumber}-${verse.verseNumber}`}>{renderVerse(verse)}</div>
        ))}
      </div>
      <div className="flex justify-between">
        <Button variant="ghost" onClick={onPrev} disabled={!hasPrev}>
          <ChevronLeft className="mr-2 h-4 w-4" /> Previous
        </Button>
        <Button variant="ghost" onClick={onNext} disabled={!hasNext}>
          Next <ChevronRight className="ml-2 h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
