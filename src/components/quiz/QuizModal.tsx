import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type QuizQuestion = {
  question: string;
  options: string[];
  correctIndex: number;
  explanation?: string;
  type: string;
};

export type QuizDetail = {
  quizId: string;
  title: string;
  questions: QuizQuestion[];
};

type QuizModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  quiz: QuizDetail | null;
  onComplete: (score: number, total: number) => void;
};

export function QuizModal({ open, onOpenChange, quiz, onComplete }: QuizModalProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [score, setScore] = useState(0);

  useEffect(() => {
    if (open) {
      setCurrentIndex(0);
      setSelectedIndex(null);
      setScore(0);
    }
  }, [open]);

  if (!quiz) return null;
  const question = quiz.questions[currentIndex];

  const handleSelect = (index: number) => {
    if (selectedIndex !== null) return;
    setSelectedIndex(index);
    if (index === question.correctIndex) {
      setScore((prev) => prev + 1);
    }
  };

  const handleNext = () => {
    if (selectedIndex === null) return;
    const nextIndex = currentIndex + 1;
    if (nextIndex >= quiz.questions.length) {
      onComplete(score, quiz.questions.length);
      onOpenChange(false);
      return;
    }
    setCurrentIndex(nextIndex);
    setSelectedIndex(null);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>{quiz.title}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Question {currentIndex + 1} of {quiz.questions.length}
          </p>
          <h3 className="text-base font-semibold text-foreground">{question.question}</h3>
          <div className="grid gap-2">
            {question.options.map((option, index) => {
              const isCorrect = index === question.correctIndex;
              const isSelected = selectedIndex === index;
              return (
                <button
                  key={option}
                  type="button"
                  onClick={() => handleSelect(index)}
                  className={cn(
                    "rounded-xl border border-border/60 px-3 py-2 text-left text-sm transition",
                    selectedIndex === null ? "hover:bg-muted/40" : "",
                    isSelected && isCorrect ? "border-emerald-400 bg-emerald-50" : "",
                    isSelected && !isCorrect ? "border-rose-400 bg-rose-50" : "",
                  )}
                >
                  {option}
                </button>
              );
            })}
          </div>
          {selectedIndex !== null ? (
            <div className="rounded-2xl bg-muted/40 p-3 text-xs text-muted-foreground">
              <p>
                {selectedIndex === question.correctIndex ? "Correct!" : "Incorrect."} {question.explanation ?? ""}
              </p>
            </div>
          ) : null}
          <div className="flex justify-end">
            <Button onClick={handleNext} disabled={selectedIndex === null}>
              {currentIndex + 1 === quiz.questions.length ? "Finish" : "Next"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
