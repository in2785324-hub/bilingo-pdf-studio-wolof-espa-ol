import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useAction, useConvexAuth, useMutation, useQuery } from "convex/react";
import { toast } from "sonner";
import { api } from "@convex/_generated/api";
import { BookSelector } from "@/components/reader/BookSelector";
import { ChapterView } from "@/components/reader/ChapterView";
import { VerseDisplay, type Verse } from "@/components/reader/VerseDisplay";
import { ExplanationDialog } from "@/components/ai/ExplanationDialog";
import { MilestoneDialog } from "@/components/progress/MilestoneDialog";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { useAiUsage } from "@/hooks/use-ai-usage";
import { useAppContext } from "@/contexts/AppContext";
const highlightColors = ["yellow", "green", "blue", "pink"];
type LocalHighlight = {
  bookId: string;
  chapterNumber: number;
  verseNumber: number;
  color: string;
  createdAt: number;
};
type LocalBookmark = {
  bookId: string;
  chapterNumber: number;
  verseNumber: number;
  verseText: string;
  note?: string;
  createdAt: number;
};
type LocalNote = {
  bookId: string;
  chapterNumber: number;
  verseNumber: number;
  content: string;
  createdAt: number;
  updatedAt: number;
};
export function ReaderPage() {
  const { bookId: paramBookId, chapterNumber: paramChapter } = useParams();
  const navigate = useNavigate();
  const { language } = useAppContext();
  const { isAuthenticated } = useConvexAuth();
  const aiUsage = useAiUsage("explanation");
  const books = useQuery(api.content.listBooks);
  const [selectedBookId, setSelectedBookId] = useState(paramBookId ?? "");
  const [selectedChapter, setSelectedChapter] = useState<number | null>(
    paramChapter ? Number(paramChapter) : null,
  );
  const verses = useQuery(
    api.content.listVerses,
    selectedBookId && selectedChapter ? { bookId: selectedBookId, chapterNumber: selectedChapter } : "skip",
  );
  const highlights = useQuery(
    api.userProgress.listHighlights,
    isAuthenticated && selectedBookId && selectedChapter
      ? { bookId: selectedBookId, chapterNumber: selectedChapter }
      : "skip",
  );
  const bookmarks = useQuery(
    api.userProgress.listBookmarks,
    isAuthenticated && selectedBookId ? { bookId: selectedBookId } : "skip",
  );
  const notes = useQuery(
    api.userProgress.listNotes,
    isAuthenticated && selectedBookId ? { bookId: selectedBookId } : "skip",
  );
  const toggleHighlight = useMutation(api.userProgress.toggleHighlight);
  const addBookmark = useMutation(api.userProgress.addBookmark);
  const removeBookmark = useMutation(api.userProgress.removeBookmark);
  const saveNote = useMutation(api.userProgress.saveNote);
  const removeNote = useMutation(api.userProgress.removeNote);
  const recordReadingDay = useMutation(api.userProgress.recordReadingDay);
  const recordChapterRead = useMutation(api.weeklySummary.recordChapterRead);
  const explainPassage = useAction(api.aiFeatures.explainPassage);
  const [localHighlights, setLocalHighlights] = useLocalStorage<LocalHighlight[]>(
    "religious-highlights",
    [],
  );
  const [localBookmarks, setLocalBookmarks] = useLocalStorage<LocalBookmark[]>(
    "religious-bookmarks",
    [],
  );
  const [localNotes, setLocalNotes] = useLocalStorage<LocalNote[]>(
    "religious-notes",
    [],
  );
  const [noteDialogOpen, setNoteDialogOpen] = useState(false);
  const [noteDraft, setNoteDraft] = useState("");
  const [activeVerse, setActiveVerse] = useState<Verse | null>(null);
  const [explanationOpen, setExplanationOpen] = useState(false);
  const [explanation, setExplanation] = useState<string | null>(null);
  const [milestone, setMilestone] = useState<number | null>(null);
  useEffect(() => {
    if (paramBookId) setSelectedBookId(paramBookId);
    if (paramChapter) setSelectedChapter(Number(paramChapter));
  }, [paramBookId, paramChapter]);
  useEffect(() => {
    if (!selectedBookId || !selectedChapter) return;
    navigate(`/read/${selectedBookId}/${selectedChapter}`, { replace: true });
  }, [selectedBookId, selectedChapter, navigate]);
  useEffect(() => {
    if (!selectedBookId || !selectedChapter || !isAuthenticated) return;
    void recordReadingDay().then((result) => {
      if (result?.milestoneReached) {
        setMilestone(result.milestoneReached);
      }
    });
  }, [selectedBookId, selectedChapter, isAuthenticated, recordReadingDay]);
  useEffect(() => {
    if (!selectedBookId || !selectedChapter || !isAuthenticated) return;
    void recordChapterRead({ bookId: selectedBookId, chapterNumber: selectedChapter });
  }, [selectedBookId, selectedChapter, isAuthenticated, recordChapterRead]);
  const highlightMap = useMemo(() => {
    const map = new Map<number, string>();
    if (isAuthenticated) {
      highlights?.forEach((item) => map.set(item.verseNumber, item.color));
    } else {
      localHighlights
        .filter((item) => item.bookId === selectedBookId && item.chapterNumber === selectedChapter)
        .forEach((item) => map.set(item.verseNumber, item.color));
    }
    return map;
  }, [highlights, localHighlights, isAuthenticated, selectedBookId, selectedChapter]);
  const bookmarkSet = useMemo(() => {
    const set = new Set<number>();
    if (isAuthenticated) {
      bookmarks?.forEach((item) => set.add(item.verseNumber));
    } else {
      localBookmarks
        .filter((item) => item.bookId === selectedBookId && item.chapterNumber === selectedChapter)
        .forEach((item) => set.add(item.verseNumber));
    }
    return set;
  }, [bookmarks, localBookmarks, isAuthenticated, selectedBookId, selectedChapter]);
  const noteSet = useMemo(() => {
    const set = new Set<number>();
    if (isAuthenticated) {
      notes?.forEach((item) => set.add(item.verseNumber));
    } else {
      localNotes
        .filter((item) => item.bookId === selectedBookId && item.chapterNumber === selectedChapter)
        .forEach((item) => set.add(item.verseNumber));
    }
    return set;
  }, [notes, localNotes, isAuthenticated, selectedBookId, selectedChapter]);
  const selectedBook = books?.find((book) => book.bookId === selectedBookId);
  const handleHighlight = async (verse: Verse, color: string) => {
    if (!highlightColors.includes(color)) return;
    if (isAuthenticated) {
      await toggleHighlight({
        bookId: verse.bookId,
        chapterNumber: verse.chapterNumber,
        verseNumber: verse.verseNumber,
        color,
      });
      return;
    }
    setLocalHighlights((prev) => {
      const existing = prev.find(
        (item) =>
          item.bookId === verse.bookId &&
          item.chapterNumber === verse.chapterNumber &&
          item.verseNumber === verse.verseNumber,
      );
      if (existing && existing.color === color) {
        return prev.filter((item) => item !== existing);
      }
      if (existing) {
        return prev.map((item) => (item === existing ? { ...item, color } : item));
      }
      return [
        ...prev,
        {
          bookId: verse.bookId,
          chapterNumber: verse.chapterNumber,
          verseNumber: verse.verseNumber,
          color,
          createdAt: Date.now(),
        },
      ];
    });
  };
  const handleBookmark = async (verse: Verse) => {
    if (isAuthenticated) {
      if (bookmarkSet.has(verse.verseNumber)) {
        await removeBookmark({
          bookId: verse.bookId,
          chapterNumber: verse.chapterNumber,
          verseNumber: verse.verseNumber,
        });
      } else {
        await addBookmark({
          bookId: verse.bookId,
          chapterNumber: verse.chapterNumber,
          verseNumber: verse.verseNumber,
          verseText: verse.text,
        });
      }
      return;
    }
    setLocalBookmarks((prev) => {
      const existing = prev.find(
        (item) =>
          item.bookId === verse.bookId &&
          item.chapterNumber === verse.chapterNumber &&
          item.verseNumber === verse.verseNumber,
      );
      if (existing) {
        return prev.filter((item) => item !== existing);
      }
      return [
        ...prev,
        {
          bookId: verse.bookId,
          chapterNumber: verse.chapterNumber,
          verseNumber: verse.verseNumber,
          verseText: verse.text,
          createdAt: Date.now(),
        },
      ];
    });
  };
  const handleCopy = async (verse: Verse) => {
    const reference = `${selectedBook?.name ?? verse.bookId} ${verse.chapterNumber}:${verse.verseNumber}`;
    const formatted = `[${reference}]\n"${verse.text}"`;
    await navigator.clipboard.writeText(formatted);
    toast.success("Copied to clipboard");
  };
  const handleShare = async (verse: Verse) => {
    const reference = `${selectedBook?.name ?? verse.bookId} ${verse.chapterNumber}:${verse.verseNumber}`;
    const formatted = `[${reference}]\n"${verse.text}"`;
    if (navigator.share) {
      await navigator.share({ text: formatted });
    } else {
      await navigator.clipboard.writeText(formatted);
      toast.success("Copied to clipboard");
    }
  };
  const handleNote = (verse: Verse) => {
    setActiveVerse(verse);
    const existing = isAuthenticated
      ? notes?.find(
          (item) =>
            item.bookId === verse.bookId &&
            item.chapterNumber === verse.chapterNumber &&
            item.verseNumber === verse.verseNumber,
        )?.content
      : localNotes.find(
          (item) =>
            item.bookId === verse.bookId &&
            item.chapterNumber === verse.chapterNumber &&
            item.verseNumber === verse.verseNumber,
        )?.content;
    setNoteDraft(existing ?? "");
    setNoteDialogOpen(true);
  };
  const handleSaveNote = async () => {
    if (!activeVerse) return;
    if (isAuthenticated) {
      await saveNote({
        bookId: activeVerse.bookId,
        chapterNumber: activeVerse.chapterNumber,
        verseNumber: activeVerse.verseNumber,
        content: noteDraft,
      });
    } else {
      setLocalNotes((prev) => {
        const existing = prev.find(
          (item) =>
            item.bookId === activeVerse.bookId &&
            item.chapterNumber === activeVerse.chapterNumber &&
            item.verseNumber === activeVerse.verseNumber,
        );
        if (existing) {
          return prev.map((item) =>
            item === existing ? { ...item, content: noteDraft, updatedAt: Date.now() } : item,
          );
        }
        return [
          ...prev,
          {
            bookId: activeVerse.bookId,
            chapterNumber: activeVerse.chapterNumber,
            verseNumber: activeVerse.verseNumber,
            content: noteDraft,
            createdAt: Date.now(),
            updatedAt: Date.now(),
          },
        ];
      });
    }
    setNoteDialogOpen(false);
  };
  const handleExplain = async (verse: Verse) => {
    setActiveVerse(verse);
    setExplanation(null);
    setExplanationOpen(true);
    const reference = `${selectedBook?.name ?? verse.bookId} ${verse.chapterNumber}:${verse.verseNumber}`;
    try {
      const response = await explainPassage({
        verseReference: reference,
        verseText: verse.text,
        language,
        anonymousId: aiUsage.anonymousId,
      });
      setExplanation(response.explanation);
    } catch (error) {
      setExplanation("AI explanation failed. Please try again.");
    }
  };
  const handleStudio = (verse: Verse) => {
    navigate("/pdf-studio", {
      state: { bookId: verse.bookId, chapterNumber: verse.chapterNumber }
    });
  };
  const hasPrev = Boolean(selectedChapter && selectedChapter > 1);
  const hasNext = Boolean(selectedChapter && selectedBook && selectedChapter < selectedBook.chapterCount);
  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-10 pt-8 sm:px-6 lg:px-8">
      <header className="mb-6">
        <p className="text-xs uppercase tracking-wide text-muted-foreground">Reader</p>
        <h1 className="text-2xl font-display font-bold text-foreground">Read the text</h1>
        <p className="text-sm text-muted-foreground">
          Select a book and chapter to begin. Tap verses to highlight or ask for AI insight.
        </p>
      </header>
      {books && books.length > 0 ? (
        selectedBookId && selectedChapter && verses ? (
          <ChapterView
            bookName={selectedBook?.name ?? selectedBookId}
            chapterNumber={selectedChapter}
            verses={verses as Verse[]}
            hasPrev={hasPrev}
            hasNext={hasNext}
            onPrev={() => setSelectedChapter((prev) => (prev && prev > 1 ? prev - 1 : prev))}
            onNext={() =>
              setSelectedChapter((prev) =>
                prev && selectedBook && prev < selectedBook.chapterCount ? prev + 1 : prev,
              )
            }
            renderVerse={(verse) => (
              <VerseDisplay
                verse={verse}
                highlightColor={highlightMap.get(verse.verseNumber)}
                isBookmarked={bookmarkSet.has(verse.verseNumber)}
                hasNote={noteSet.has(verse.verseNumber)}
                onHighlight={(color) => handleHighlight(verse, color)}
                onBookmark={() => void handleBookmark(verse)}
                onCopy={() => void handleCopy(verse)}
                onShare={() => void handleShare(verse)}
                onNote={() => handleNote(verse)}
                onExplain={() => void handleExplain(verse)}
                onStudio={() => handleStudio(verse)}
              />
            )}
          />
        ) : (
          <BookSelector
            books={books}
            selectedBookId={selectedBookId}
            selectedChapter={selectedChapter ?? undefined}
            onSelectBook={(bookId) => {
              setSelectedBookId(bookId);
              setSelectedChapter(null);
            }}
            onSelectChapter={(chapter) => setSelectedChapter(chapter)}
          />
        )
      ) : (
        <div className="rounded-3xl border border-dashed border-border/70 bg-muted/40 p-8 text-center">
          <p className="text-sm text-muted-foreground">
            No content yet. Add books, chapters, and verses to begin.
          </p>
          <Button className="mt-4" onClick={() => navigate("/settings")}>Add content</Button>
        </div>
      )}
      <Dialog open={noteDialogOpen} onOpenChange={setNoteDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Add a note</DialogTitle>
          </DialogHeader>
          <Textarea
            value={noteDraft}
            onChange={(event) => setNoteDraft(event.target.value)}
            placeholder="Write your study note..."
          />
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setNoteDialogOpen(false)}>Cancel</Button>
            <Button onClick={() => void handleSaveNote()}>Save</Button>
          </div>
        </DialogContent>
      </Dialog>
      <ExplanationDialog
        open={explanationOpen}
        onOpenChange={setExplanationOpen}
        reference={
          activeVerse
            ? `${selectedBook?.name ?? activeVerse.bookId} ${activeVerse.chapterNumber}:${activeVerse.verseNumber}`
            : ""
        }
        explanation={explanation ?? "Generating explanation..."}
      />
      <MilestoneDialog milestone={milestone} onClose={() => setMilestone(null)} />
    </div>
  );
}