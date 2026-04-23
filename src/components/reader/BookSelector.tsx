import { cn } from "@/lib/utils";

export type Book = {
  bookId: string;
  name: string;
  shortName: string;
  chapterCount: number;
  division?: string | null;
};

type BookSelectorProps = {
  books: Book[];
  selectedBookId?: string;
  selectedChapter?: number;
  onSelectBook: (bookId: string) => void;
  onSelectChapter: (chapter: number) => void;
};

export function BookSelector({
  books,
  selectedBookId,
  selectedChapter,
  onSelectBook,
  onSelectChapter,
}: BookSelectorProps) {
  const grouped = books.reduce<Record<string, Book[]>>((acc, book) => {
    const key = book.division ?? "Books";
    if (!acc[key]) acc[key] = [];
    acc[key].push(book);
    return acc;
  }, {});

  const selectedBook = books.find((book) => book.bookId === selectedBookId);

  return (
    <div className="space-y-6">
      <div className="space-y-5">
        {Object.entries(grouped).map(([division, items]) => (
          <div key={division}>
            <h3 className="mb-2 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
              {division}
            </h3>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {items.map((book) => (
                <button
                  key={book.bookId}
                  type="button"
                  onClick={() => onSelectBook(book.bookId)}
                  className={cn(
                    "rounded-2xl border border-border/60 bg-background/80 px-4 py-3 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md",
                    selectedBookId === book.bookId ? "border-primary/70 bg-primary/10" : "",
                  )}
                >
                  <p className="text-sm font-semibold text-foreground">{book.name}</p>
                  <p className="text-xs text-muted-foreground">{book.chapterCount} chapters</p>
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      {selectedBook ? (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs uppercase tracking-wide text-muted-foreground">Chapters</p>
              <h3 className="text-lg font-semibold text-foreground">{selectedBook.name}</h3>
            </div>
            <span className="text-sm text-muted-foreground">{selectedBook.chapterCount} chapters</span>
          </div>
          <div className="grid grid-cols-6 gap-2 sm:grid-cols-8 md:grid-cols-10">
            {Array.from({ length: selectedBook.chapterCount }, (_, idx) => idx + 1).map((chapter) => (
              <button
                key={chapter}
                type="button"
                onClick={() => onSelectChapter(chapter)}
                className={cn(
                  "rounded-xl border border-border/60 bg-background/80 px-3 py-2 text-sm font-medium text-foreground transition hover:bg-primary/10",
                  selectedChapter === chapter ? "border-primary bg-primary/10" : "",
                )}
              >
                {chapter}
              </button>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
