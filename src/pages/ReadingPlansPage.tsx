import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useConvexAuth, useMutation, useQuery } from "convex/react";
import { api } from "@convex/_generated/api";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export function ReadingPlansPage() {
  const navigate = useNavigate();
  const { isAuthenticated } = useConvexAuth();
  const plans = useQuery(api.readingPlans.listReadingPlans, {});
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const startPlan = useMutation(api.readingPlans.startPlan);

  const categories = useMemo(() => {
    const set = new Set<string>();
    plans?.forEach((plan) => set.add(plan.category));
    return Array.from(set);
  }, [plans]);

  const filteredPlans = plans?.filter((plan) =>
    selectedCategory === "all" ? true : plan.category === selectedCategory,
  );

  const handleStart = async (planId: string) => {
    if (!isAuthenticated) {
      navigate("/settings");
      return;
    }
    await startPlan({ planId });
    navigate(`/plans/${planId}`);
  };

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-10 pt-8 sm:px-6 lg:px-8">
      <header className="mb-6 space-y-2">
        <p className="text-xs uppercase tracking-wide text-muted-foreground">Reading Plans</p>
        <h1 className="text-2xl font-display font-bold text-foreground">Choose a guided plan</h1>
        <p className="text-sm text-muted-foreground">
          Follow structured daily readings with reflections and quizzes.
        </p>
      </header>

      <div className="flex flex-wrap gap-2">
        <Button variant={selectedCategory === "all" ? "default" : "outline"} onClick={() => setSelectedCategory("all")}>
          All
        </Button>
        {categories.map((category) => (
          <Button
            key={category}
            variant={selectedCategory === category ? "default" : "outline"}
            onClick={() => setSelectedCategory(category)}
          >
            {category}
          </Button>
        ))}
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {filteredPlans?.map((plan) => (
          <div
            key={plan.planId}
            className="rounded-3xl border border-border/60 bg-background/90 p-5 shadow-sm"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-lg font-semibold text-foreground">{plan.name}</h3>
                <p className="text-sm text-muted-foreground">{plan.description}</p>
              </div>
              <Badge variant="secondary">{plan.category}</Badge>
            </div>
            <p className="mt-3 text-xs text-muted-foreground">{plan.durationDays} days</p>
            <div className="mt-4 flex gap-2">
              <Button onClick={() => void handleStart(plan.planId)}>Start Plan</Button>
              <Button variant="secondary" onClick={() => navigate(`/plans/${plan.planId}`)}>
                View details
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
