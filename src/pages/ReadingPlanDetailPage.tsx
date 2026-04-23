import { useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { useConvexAuth, useMutation, useQuery } from "convex/react";
import { CheckCircle2 } from "lucide-react";
import { api } from "@convex/_generated/api";
import { Button } from "@/components/ui/button";
import { ProgressBar } from "@/components/progress/ProgressBar";

export function ReadingPlanDetailPage() {
  const { planId } = useParams();
  const { isAuthenticated } = useConvexAuth();
  const plan = useQuery(api.readingPlans.getReadingPlan, planId ? { planId } : "skip");
  const days = useQuery(api.readingPlans.listPlanDays, planId ? { planId } : "skip");
  const progress = useQuery(api.readingPlans.getUserPlanProgress, planId ? { planId } : "skip");
  const markComplete = useMutation(api.readingPlans.markPlanDayComplete);

  const [selectedDay, setSelectedDay] = useState<number | null>(null);

  const totalDays = days?.length ?? 0;
  const completedCount = progress?.completedDays.length ?? 0;
  const percent = totalDays > 0 ? Math.round((completedCount / totalDays) * 100) : 0;

  const currentDay = selectedDay ?? progress?.currentDay ?? 1;
  const currentDayData = days?.find((day) => day.dayNumber === currentDay);

  const dayLabel = useMemo(() => {
    if (!totalDays) return "";
    return `Day ${currentDay} of ${totalDays}`;
  }, [currentDay, totalDays]);

  if (!planId) return null;
  if (!plan) {
    return (
      <div className="mx-auto w-full max-w-4xl px-4 pb-10 pt-8 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-dashed border-border/70 bg-muted/40 p-8 text-center">
          <p className="text-sm text-muted-foreground">Plan not found.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-10 pt-8 sm:px-6 lg:px-8">
      <header className="mb-6 space-y-2">
        <p className="text-xs uppercase tracking-wide text-muted-foreground">Reading Plan</p>
        <h1 className="text-2xl font-display font-bold text-foreground">{plan?.name ?? "Plan"}</h1>
        <p className="text-sm text-muted-foreground">{plan?.description}</p>
      </header>

      <div className="grid gap-6 lg:grid-cols-[1.1fr,0.9fr]">
        <div className="space-y-4">
          <ProgressBar value={percent} label={`${percent}% complete`} />
          <div className="rounded-3xl border border-border/60 bg-background/90 p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs uppercase tracking-wide text-muted-foreground">{dayLabel}</p>
                <h2 className="text-lg font-semibold text-foreground">{currentDayData?.title}</h2>
              </div>
              {progress?.completedDays.includes(currentDay) ? (
                <CheckCircle2 className="h-5 w-5 text-emerald-500" />
              ) : null}
            </div>
            <div className="mt-4 space-y-3 text-sm text-foreground">
              <p>{currentDayData?.reflection ?? "No reflection added yet."}</p>
              <div>
                <p className="text-xs uppercase tracking-wide text-muted-foreground">Readings</p>
                <ul className="mt-2 space-y-1">
                  {currentDayData?.readings.map((reading, idx) => (
                    <li key={idx}>
                      {reading.bookId} {reading.chapterNumber}
                      {reading.startVerse ? `:${reading.startVerse}` : ""}
                      {reading.endVerse ? `-${reading.endVerse}` : ""}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <Button
              className="mt-4"
              onClick={() =>
                isAuthenticated && planId
                  ? void markComplete({ planId, dayNumber: currentDay })
                  : undefined
              }
              disabled={!isAuthenticated}
            >
              Mark Complete
            </Button>
          </div>
        </div>

        <div className="rounded-3xl border border-border/60 bg-background/90 p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-foreground">Plan days</h3>
          <div className="mt-4 space-y-2">
            {days?.map((day) => (
              <button
                key={day.dayNumber}
                type="button"
                onClick={() => setSelectedDay(day.dayNumber)}
                className="flex w-full items-center justify-between rounded-2xl border border-border/60 px-3 py-2 text-left text-sm transition hover:bg-muted/40"
              >
                <span>Day {day.dayNumber}: {day.title}</span>
                {progress?.completedDays.includes(day.dayNumber) ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                ) : null}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
