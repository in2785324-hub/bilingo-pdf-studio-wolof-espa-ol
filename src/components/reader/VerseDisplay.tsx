import React from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Copy, Share2, Bookmark, BookmarkCheck, FileText, MessageSquare, Sparkles } from "lucide-react";
export interface Verse {
  bookId: string;
  chapterNumber: number;
  verseNumber: number;
  text: string;
  sectionTitle?: string;
}
interface VerseDisplayProps {
  verse: Verse;
  highlightColor?: string;
  isBookmarked?: boolean;
  hasNote?: boolean;
  onHighlight: (color: string) => void;
  onBookmark: () => void;
  onCopy: () => void;
  onShare: () => void;
  onNote: () => void;
  onExplain: () => void;
  onStudio?: () => void;
}
const highlightColors = [
  { name: "yellow", class: "bg-yellow-200/60 dark:bg-yellow-900/40" },
  { name: "green", class: "bg-green-200/60 dark:bg-green-900/40" },
  { name: "blue", class: "bg-blue-200/60 dark:bg-blue-900/40" },
  { name: "pink", class: "bg-pink-200/60 dark:bg-pink-900/40" },
];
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
  onStudio,
}: VerseDisplayProps) {
  const activeHighlight = highlightColors.find((c) => c.name === highlightColor);
  return (
    <div className="group relative">
      {verse.sectionTitle && (
        <h3 className="mb-4 mt-8 font-display text-xl font-bold text-primary">
          {verse.sectionTitle}
        </h3>
      )}
      <Popover>
        <PopoverTrigger asChild>
          <div
            className={cn(
              "relative cursor-pointer rounded-lg px-2 py-1.5 transition-colors duration-200 hover:bg-accent/10",
              activeHighlight?.class
            )}
          >
            <span className="mr-2 text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60 select-none">
              {verse.verseNumber}
            </span>
            <span className="text-lg leading-relaxed text-foreground">
              {verse.text}
              {hasNote && (
                <span className="ml-1 inline-block h-1.5 w-1.5 rounded-full bg-primary align-top" />
              )}
            </span>
          </div>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-2" side="top" align="start">
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-1 border-b pb-2 mb-1">
              {highlightColors.map((color) => (
                <button
                  key={color.name}
                  onClick={() => onHighlight(color.name)}
                  className={cn(
                    "h-6 w-6 rounded-full border transition-transform hover:scale-110",
                    color.class,
                    highlightColor === color.name ? "border-primary scale-110" : "border-transparent"
                  )}
                  aria-label={`Highlight ${color.name}`}
                />
              ))}
            </div>
            <div className="grid grid-cols-4 gap-1">
              <Button size="icon" variant="ghost" onClick={onBookmark} className={cn(isBookmarked && "text-primary")}>
                {isBookmarked ? <BookmarkCheck className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
              </Button>
              <Button size="icon" variant="ghost" onClick={onCopy}>
                <Copy className="h-4 w-4" />
              </Button>
              <Button size="icon" variant="ghost" onClick={onShare}>
                <Share2 className="h-4 w-4" />
              </Button>
              <Button size="icon" variant="ghost" onClick={onNote} className={cn(hasNote && "text-primary")}>
                <MessageSquare className="h-4 w-4" />
              </Button>
              <Button size="icon" variant="ghost" onClick={onExplain} className="text-accent hover:text-accent hover:bg-accent/10">
                <Sparkles className="h-4 w-4" />
              </Button>
              {onStudio && (
                <Button size="icon" variant="ghost" onClick={onStudio} className="text-primary hover:text-primary hover:bg-primary/10">
                  <FileText className="h-4 w-4" />
                </Button>
              )}
            </div>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}