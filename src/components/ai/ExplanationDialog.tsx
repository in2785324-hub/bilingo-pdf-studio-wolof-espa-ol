import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

type ExplanationDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  reference: string;
  explanation: string | null;
};

export function ExplanationDialog({ open, onOpenChange, reference, explanation }: ExplanationDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-display">Explanation</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 text-sm text-foreground">
          <p className="text-xs uppercase tracking-wide text-muted-foreground">{reference}</p>
          <p className="whitespace-pre-wrap">{explanation ?? ""}</p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
