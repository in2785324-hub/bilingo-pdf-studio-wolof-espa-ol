import { Sparkles } from "lucide-react";

type UsageBannerProps = {
  count: number;
  limit: number | null;
  label: string;
};

export function UsageBanner({ count, limit, label }: UsageBannerProps) {
  if (limit === null) {
    return (
      <div className="flex items-center gap-2 rounded-2xl border border-border/60 bg-emerald-50 px-4 py-2 text-sm text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-200">
        <Sparkles className="h-4 w-4" /> Unlimited Access
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-border/60 bg-background/80 px-4 py-2 text-sm text-muted-foreground shadow-sm">
      {count} of {limit} free {label} used this month
    </div>
  );
}
