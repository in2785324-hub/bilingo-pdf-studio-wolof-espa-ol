import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Sparkles } from "lucide-react";

type MilestoneDialogProps = {
  milestone: number | null;
  onClose: () => void;
};

export function MilestoneDialog({ milestone, onClose }: MilestoneDialogProps) {
  if (!milestone) return null;

  return (
    <Dialog open={Boolean(milestone)} onOpenChange={onClose}>
      <DialogContent className="max-w-sm text-center">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-center gap-2 text-2xl font-display">
            <Sparkles className="h-5 w-5 text-orange-500" />
            Milestone reached!
          </DialogTitle>
        </DialogHeader>
        <p className="text-lg text-foreground">{milestone} day streak 🎉</p>
        <p className="text-sm text-muted-foreground">
          Keep going—your consistency is building something beautiful.
        </p>
      </DialogContent>
    </Dialog>
  );
}
