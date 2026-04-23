import { Button } from "@/components/ui/button";

export type QuizSummary = {
  quizId: string;
  title: string;
  questionCount: number;
};

type QuizCardProps = {
  quiz: QuizSummary;
  onStart: () => void;
};

export function QuizCard({ quiz, onStart }: QuizCardProps) {
  return (
    <div className="rounded-2xl border border-border/60 bg-background/80 p-4 shadow-sm">
      <h3 className="text-base font-semibold text-foreground">{quiz.title}</h3>
      <p className="text-xs text-muted-foreground">{quiz.questionCount} questions</p>
      <Button size="sm" className="mt-3" onClick={onStart}>
        Take Quiz
      </Button>
    </div>
  );
}
