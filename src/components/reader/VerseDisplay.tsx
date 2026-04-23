import { Bookmark, FileText } from "lucide-react";
import { cn } from "@/lib/utils";
import { VerseActionPopover } from "@/components/reader/VerseActionPopover";

export type Verse = {
  _id?: string;
  bookId: string;
  chapterNumber: number;
  verseNumber: number;
  text: string;
  sectionTitle?: string | null;
};

type VerseDisplayProps = {
  verse: Verse;
  highlightColor?: string;
  isBookmarked: boolean;
  hasNote: boolean;
  onHighlight: (color: string) => void;
  onBookmark: () => void;
  onCopy: () => void;
  onShare: () => void;
  onNote: () => void;
  onExplain: () => void;
};

const highlightClassMap: Record<string, string> = {
  yellow: "highlight-yellow",
  green: "highlight-green",
  blue: "highlight-blue",
  pink: "highlight-pink",
};

export function VerseDisplay({
  verse,
  highlightColor,
  isBookmarked,
  hasNote,
  onHighlight,
  onBookmark,
  onCopy,
  onShare,
  onNote,
  onExplain,
}: VerseDisplayProps) {
  const highlightClass = highlightColor ? highlightClassMap[highlightColor] : "";

  return (
    <VerseActionPopover
      highlightColor={highlightColor}
      isBookmarked={isBookmarked}
      hasNote={hasNote}
      onHighlight={onHighlight}
      onBookmark={onBookmark}
      onCopy={onCopy}
      onShare={onShare}
      onNote={onNote}
      onExplain={onExplain}
    >
      <div
        className={cn(
          "rounded-2xl border border-transparent px-3 py-3 transition hover:border-border/60 hover:bg-muted/40",
          highlightClass,
        )}
      >
        {verse.sectionTitle ? (
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            {verse.sectionTitle}
          </p>
        ) : null}
        <div className="flex items-start gap-2">
          <span className="text-xs font-semibold text-muted-foreground">{verse.verseNumber}</span>
          <p className="verse-text text-foreground">{verse.text}</p>
        </div>
        <div className="mt-2 flex items-center gap-3 text-xs text-muted-foreground">
          {isBookmarked ? (
            <span className="inline-flex items-center gap-1">
              <Bookmark className="h-3 w-3" /> Bookmarked
            </span>
          ) : null}
          {hasNote ? (
            <span className="inline-flex items-center gap-1">
              <FileText className="h-3 w-3" /> Note
            </span>
          ) : null}
        </div>
      </div>
    </VerseActionPopover>
  );
}
