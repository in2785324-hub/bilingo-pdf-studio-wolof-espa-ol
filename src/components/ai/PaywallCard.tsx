import { Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

type PaywallCardProps = {
  title: string;
  description: string;
  onUpgrade?: () => void;
};

export function PaywallCard({ title, description, onUpgrade }: PaywallCardProps) {
  return (
    <div className="rounded-3xl border border-dashed border-border/70 bg-muted/40 p-6 text-center">
      <Sparkles className="mx-auto mb-3 h-8 w-8 text-orange-500" />
      <h3 className="text-lg font-semibold text-foreground">{title}</h3>
      <p className="mt-2 text-sm text-muted-foreground">{description}</p>
      <Button className="mt-4" onClick={onUpgrade}>
        Upgrade to AI Coach
      </Button>
    </div>
  );
}
