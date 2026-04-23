import { Progress } from "@/components/ui/progress";

type ProgressBarProps = {
  value: number;
  label?: string;
};

export function ProgressBar({ value, label }: ProgressBarProps) {
  return (
    <div className="space-y-2">
      {label ? <p className="text-sm text-muted-foreground">{label}</p> : null}
      <Progress value={value} className="h-2" />
    </div>
  );
}
