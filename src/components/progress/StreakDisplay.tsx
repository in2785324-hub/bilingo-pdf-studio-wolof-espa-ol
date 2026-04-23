import { Flame } from "lucide-react";
import { useAppContext } from "@/contexts/AppContext";
import { t } from "@/lib/i18n";

type StreakDisplayProps = {
  currentStreak: number;
  bestStreak: number;
};

export function StreakDisplay({ currentStreak, bestStreak }: StreakDisplayProps) {
  const { language } = useAppContext();

  return (
    <div className="rounded-2xl border border-border/60 bg-background/80 p-4 shadow-sm backdrop-blur">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-orange-100 text-orange-600 dark:bg-orange-500/20 dark:text-orange-200">
          <Flame className="h-5 w-5" />
        </div>
        <div>
          <p className="text-sm text-muted-foreground">{t(language, "currentStreak")}</p>
          <p className="text-xl font-semibold text-foreground">
            {currentStreak} {t(language, "days")}
          </p>
        </div>
        <div className="ml-auto text-right">
          <p className="text-sm text-muted-foreground">{t(language, "bestStreak")}</p>
          <p className="text-lg font-semibold text-foreground">{bestStreak}</p>
        </div>
      </div>
    </div>
  );
}
