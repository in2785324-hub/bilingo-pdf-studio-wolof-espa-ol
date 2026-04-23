import { useMemo, useState } from "react";
import { useLocation } from "react-router-dom";
import { useAction, useConvexAuth, useQuery } from "convex/react";
import { api } from "@convex/_generated/api";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ReflectionCard } from "@/components/ai/ReflectionCard";
import { UsageBanner } from "@/components/ai/UsageBanner";
import { PaywallCard } from "@/components/ai/PaywallCard";
import { useAiUsage } from "@/hooks/use-ai-usage";
import { useAppContext } from "@/contexts/AppContext";

const goals = [
  "Strengthen my spiritual relationship",
  "Improve my prayer/meditation life",
  "Trust in difficult times",
  "Find purpose and direction",
  "Live with gratitude",
  "Grow in spiritual wisdom",
  "Overcome fear",
  "Cultivate patience",
  "Increase my hope",
  "Love others more",
  "Spiritual discipline",
  "Find inner peace",
  "Strengthen my spiritual identity",
  "Overcome negative patterns",
  "Heal past wounds",
  "Self-control",
  "Strengthen faith in moments of doubt",
  "Live with joy",
  "Increase compassion and empathy",
  "Walk daily in spiritual obedience",
];

export function AIReflectionPage() {
  const location = useLocation();
  const seed = location.state as { verseReference?: string; verseText?: string } | null;
  const { language } = useAppContext();
  const { isAuthenticated } = useConvexAuth();
  const usage = useAiUsage("reflection");
  const [selectedGoal, setSelectedGoal] = useState(goals[0]);
  const [reflection, setReflection] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const reflections = useQuery(api.reflections.listReflections, isAuthenticated ? {} : "skip");
  const generateReflection = useAction(api.aiFeatures.generateReflection);

  const limitReached = usage.limit !== null && usage.count >= usage.limit;

  const handleGenerate = async (goal: string) => {
    setIsLoading(true);
    try {
      const response = await generateReflection({
        spiritualGoal: goal,
        verseReference: seed?.verseReference,
        verseText: seed?.verseText,
        language,
        anonymousId: usage.anonymousId,
      });
      setReflection(response.reflection);
    } catch (error) {
      setReflection("AI reflection failed. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const recentReflections = useMemo(() => reflections ?? [], [reflections]);

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 pb-10 pt-8 sm:px-6 lg:px-8">
      <header className="space-y-2">
        <p className="text-xs uppercase tracking-wide text-muted-foreground">AI Reflection</p>
        <h1 className="text-2xl font-display font-bold text-foreground">Personalized reflections</h1>
        <p className="text-sm text-muted-foreground">
          Choose a spiritual goal and receive a thoughtful reflection with guidance and prayer.
        </p>
      </header>

      <UsageBanner count={usage.count} limit={usage.limit} label="reflections" />

      {limitReached ? (
        <PaywallCard
          title="You&apos;ve reached your reflection limit"
          description="Upgrade to unlock unlimited personalized reflections."
        />
      ) : null}

      <div className="rounded-3xl border border-border/60 bg-background/90 p-5 shadow-sm">
        <div className="flex flex-wrap items-center gap-3">
          <Select value={selectedGoal} onValueChange={setSelectedGoal}>
            <SelectTrigger className="min-w-[240px]">
              <SelectValue placeholder="Select a goal" />
            </SelectTrigger>
            <SelectContent>
              {goals.map((goal) => (
                <SelectItem key={goal} value={goal}>
                  {goal}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button onClick={() => void handleGenerate(selectedGoal)} disabled={isLoading || limitReached}>
            {isLoading ? "Generating..." : "Generate Reflection"}
          </Button>
          <Button
            variant="secondary"
            onClick={() => {
              const randomGoal = goals[Math.floor(Math.random() * goals.length)];
              setSelectedGoal(randomGoal);
              void handleGenerate(randomGoal);
            }}
            disabled={isLoading || limitReached}
          >
            Surprise me!
          </Button>
        </div>
      </div>

      {reflection ? <ReflectionCard goal={selectedGoal} reflection={reflection} /> : null}

      {recentReflections.length > 0 ? (
        <div className="space-y-3">
          <h2 className="text-lg font-semibold text-foreground">Recent Reflections</h2>
          <div className="grid gap-3 md:grid-cols-2">
            {recentReflections.map((item) => (
              <button
                key={item._id}
                type="button"
                className="rounded-2xl border border-border/60 bg-background/90 p-4 text-left shadow-sm"
                onClick={() => setReflection(item.reflection)}
              >
                <p className="text-sm font-semibold text-foreground">{item.spiritualGoal}</p>
                <p className="text-xs text-muted-foreground">
                  {new Date(item.createdAt).toLocaleDateString(language)}
                </p>
              </button>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
