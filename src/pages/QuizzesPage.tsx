import { useMemo, useState } from "react";
import { useConvexAuth, useMutation, useQuery } from "convex/react";
import { api } from "@convex/_generated/api";
import { QuizCard } from "@/components/quiz/QuizCard";
import { QuizModal, type QuizDetail } from "@/components/quiz/QuizModal";

export function QuizzesPage() {
  const { isAuthenticated } = useConvexAuth();
  const quizzes = useQuery(api.quizzes.listQuizzes, {});
  const saveQuizResult = useMutation(api.quizzes.saveQuizResult);
  const [selectedQuiz, setSelectedQuiz] = useState<QuizDetail | null>(null);
  const [open, setOpen] = useState(false);

  const quizSummaries = useMemo(() => {
    return (
      quizzes?.map((quiz) => ({
        quizId: quiz.quizId,
        title: quiz.title,
        questionCount: quiz.questions.length,
      })) ?? []
    );
  }, [quizzes]);

  const handleStart = (quizId: string) => {
    const quiz = quizzes?.find((q) => q.quizId === quizId) ?? null;
    if (!quiz) return;
    setSelectedQuiz({
      quizId: quiz.quizId,
      title: quiz.title,
      questions: quiz.questions,
    });
    setOpen(true);
  };

  const handleComplete = async (score: number, total: number) => {
    if (!selectedQuiz) return;
    if (isAuthenticated) {
      await saveQuizResult({ quizId: selectedQuiz.quizId, score, total });
    }
  };

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-10 pt-8 sm:px-6 lg:px-8">
      <header className="mb-6 space-y-2">
        <p className="text-xs uppercase tracking-wide text-muted-foreground">Quizzes</p>
        <h1 className="text-2xl font-display font-bold text-foreground">Test your understanding</h1>
        <p className="text-sm text-muted-foreground">
          Short quizzes reinforce key teachings from your reading plans.
        </p>
      </header>

      <div className="grid gap-4 md:grid-cols-2">
        {quizSummaries.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-border/70 bg-muted/40 p-8 text-center">
            <p className="text-sm text-muted-foreground">No quizzes available yet.</p>
          </div>
        ) : (
          quizSummaries.map((quiz) => (
            <QuizCard key={quiz.quizId} quiz={quiz} onStart={() => handleStart(quiz.quizId)} />
          ))
        )}
      </div>

      <QuizModal
        open={open}
        onOpenChange={setOpen}
        quiz={selectedQuiz}
        onComplete={handleComplete}
      />
    </div>
  );
}
