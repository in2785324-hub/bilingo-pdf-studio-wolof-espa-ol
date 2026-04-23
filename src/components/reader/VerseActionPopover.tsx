import type { ReactNode } from "react";
import { Bookmark, Copy, FileText, Heart, Share2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

const highlightColors = [
  { key: "yellow", className: "bg-amber-300", label: "Yellow" },
  { key: "green", className: "bg-emerald-300", label: "Green" },
  { key: "blue", className: "bg-sky-300", label: "Blue" },
  { key: "pink", className: "bg-rose-300", label: "Pink" },
];

type VerseActionPopoverProps = {
  highlightColor?: string;
  isBookmarked: boolean;
  hasNote: boolean;
  onHighlight: (color: string) => void;
  onBookmark: () => void;
  onCopy: () => void;
  onShare: () => void;
  onNote: () => void;
  onExplain: () => void;
  children: ReactNode;
};

export function VerseActionPopover({
  highlightColor,
  isBookmarked,
  hasNote,
  onHighlight,
  onBookmark,
  onCopy,
  onShare,
  onNote,
  onExplain,
  children,
}: VerseActionPopoverProps) {
  return (
    <Popover>
      <PopoverTrigger asChild>{children}</PopoverTrigger>
      <PopoverContent side="top" align="start" className="w-72 rounded-2xl">
        <div className="space-y-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Highlight
            </p>
            <div className="mt-2 flex gap-2">
              {highlightColors.map((color) => (
                <button
                  key={color.key}
                  type="button"
                  onClick={() => onHighlight(color.key)}
                  className={cn(
                    "h-8 w-8 rounded-full border border-border/70 transition hover:scale-105",
                    color.className,
                    highlightColor === color.key ? "ring-2 ring-primary" : "",
                  )}
                  aria-label={color.label}
                />
              ))}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Button variant="secondary" size="sm" onClick={onBookmark}>
              {isBookmarked ? <Heart className="mr-2 h-4 w-4" /> : <Bookmark className="mr-2 h-4 w-4" />}
              Favorite
            </Button>
            <Button variant="secondary" size="sm" onClick={onCopy}>
              <Copy className="mr-2 h-4 w-4" />
              Copy
            </Button>
            <Button variant="secondary" size="sm" onClick={onShare}>
              <Share2 className="mr-2 h-4 w-4" />
              Share
            </Button>
            <Button variant="secondary" size="sm" onClick={onNote}>
              <FileText className={cn("mr-2 h-4 w-4", hasNote ? "text-orange-500" : "")} />
              Note
            </Button>
          </div>
          <Button variant="outline" size="sm" onClick={onExplain} className="w-full">
            <Sparkles className="mr-2 h-4 w-4" />
            Explain with AI
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
