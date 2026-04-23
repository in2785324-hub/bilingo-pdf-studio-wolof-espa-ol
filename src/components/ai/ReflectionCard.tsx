import { Copy, Share2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export type ReflectionCardProps = {
  goal: string;
  reflection: string;
  onDeeperInsight?: () => void;
};

export function ReflectionCard({ goal, reflection, onDeeperInsight }: ReflectionCardProps) {
  const paragraphs = reflection.split("\n\n").filter(Boolean);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(reflection);
    toast.success("Reflection copied");
  };

  const handleShare = async () => {
    if (navigator.share) {
      await navigator.share({ text: reflection });
    } else {
      await navigator.clipboard.writeText(reflection);
      toast.success("Copied to clipboard");
    }
  };

  return (
    <div className="rounded-3xl border border-border/60 bg-background/90 p-6 shadow-sm backdrop-blur">
      <div className="flex items-center gap-2 text-sm font-semibold text-muted-foreground">
        <Sparkles className="h-4 w-4 text-orange-500" />
        {goal}
      </div>
      <div className="mt-4 space-y-4 text-sm text-foreground">
        {paragraphs.map((paragraph, index) => (
          <p key={index} className="leading-relaxed">
            {paragraph}
          </p>
        ))}
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <Button size="sm" variant="secondary" onClick={handleCopy}>
          <Copy className="mr-2 h-4 w-4" /> Copy
        </Button>
        <Button size="sm" variant="secondary" onClick={handleShare}>
          <Share2 className="mr-2 h-4 w-4" /> Share
        </Button>
        {onDeeperInsight ? (
          <Button size="sm" variant="outline" onClick={onDeeperInsight}>
            Deeper insight
          </Button>
        ) : null}
      </div>
    </div>
  );
}
