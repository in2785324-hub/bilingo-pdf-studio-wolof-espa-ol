import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useConvexAuth, useMutation, useQuery } from "convex/react";
import { api } from "@convex/_generated/api";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useLocalStorage } from "@/hooks/use-local-storage";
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
type FavoriteItem =
  | ({ type: "highlight" } & LocalHighlight)
  | ({ type: "bookmark" } & LocalBookmark)
  | ({ type: "note" } & LocalNote);
const highlightColors = ["yellow", "green", "blue", "pink"] as const;
export function FavoritesPage() {
  const navigate = useNavigate();
  const { isAuthenticated } = useConvexAuth();
  const books = useQuery(api.content.listBooks);
  const highlights = useQuery(api.userProgress.listHighlights, isAuthenticated ? {} : "skip");
  const bookmarks = useQuery(api.userProgress.listBookmarks, isAuthenticated ? {} : "skip");
  const notes = useQuery(api.userProgress.listNotes, isAuthenticated ? {} : "skip");
  const removeBookmark = useMutation(api.userProgress.removeBookmark);
  const removeNote = useMutation(api.userProgress.removeNote);
  const toggleHighlight = useMutation(api.userProgress.toggleHighlight);
  const [localHighlights, setLocalHighlights] = useLocalStorage<LocalHighlight[]>(
    "religious-highlights",
    [],
  );
  const [localBookmarks, setLocalBookmarks] = useLocalStorage<LocalBookmark[]>(
    "religious-bookmarks",
    [],
  );
  const [localNotes, setLocalNotes] = useLocalStorage<LocalNote[]>("religious-notes", []);
  const [filter, setFilter] = useState("all");
  const [colorFilter, setColorFilter] = useState("all");
  const items = useMemo<FavoriteItem[]>(() => {
    const highlightItems: FavoriteItem[] = (isAuthenticated ? (highlights ?? []) : localHighlights).map(
      (item) => ({
        type: "highlight" as const,
        ...item,
      }),
    );
    const bookmarkItems: FavoriteItem[] = (isAuthenticated ? (bookmarks ?? []) : localBookmarks).map(
      (item) => ({
        type: "bookmark" as const,
        ...item,
      }),
    );
    const noteItems: FavoriteItem[] = (isAuthenticated ? (notes ?? []) : localNotes).map((item) => ({
      type: "note" as const,
      ...item,
    }));
    return [...highlightItems, ...bookmarkItems, ...noteItems];
  }, [highlights, bookmarks, notes, localHighlights, localBookmarks, localNotes, isAuthenticated]);
  const bookMap = useMemo(() => {
    const map = new Map<string, string>();
    books?.forEach((book) => map.set(book.bookId, book.name));
    return map;
  }, [books]);
  const filteredItems = items.filter((item) => {
    if (filter !== "all" && item.type !== filter) return false;
    if (colorFilter !== "all") {
      if (item.type === "highlight" && item.color !== colorFilter) return false;
      if (item.type !== "highlight") return false;
    }
    return true;
  });
  const groupedItems = filteredItems.reduce<Record<string, FavoriteItem[]>>((acc, item) => {
    const key = item.bookId;
    if (!acc[key]) acc[key] = [];
    acc[key].push(item);
    return acc;
  }, {});
  const handleRemove = async (item: FavoriteItem) => {
    if (item.type === "bookmark") {
      if (isAuthenticated) {
        await removeBookmark({ bookId: item.bookId, chapterNumber: item.chapterNumber, verseNumber: item.verseNumber });
      } else {
        setLocalBookmarks((prev) => prev.filter((entry) => entry !== item));
      }
    }
    if (item.type === "highlight") {
      if (isAuthenticated) {
        await toggleHighlight({
          bookId: item.bookId,
          chapterNumber: item.chapterNumber,
          verseNumber: item.verseNumber,
          color: item.color,
        });
      } else {
        setLocalHighlights((prev) => prev.filter((entry) => entry !== item));
      }
    }
    if (item.type === "note") {
      if (isAuthenticated) {
        await removeNote({ bookId: item.bookId, chapterNumber: item.chapterNumber, verseNumber: item.verseNumber });
      } else {
        setLocalNotes((prev) => prev.filter((entry) => entry !== item));
      }
    }
  };
  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-10 pt-8 sm:px-6 lg:px-8">
      <header className="mb-6 space-y-2">
        <p className="text-xs uppercase tracking-wide text-muted-foreground">Favorites</p>
        <h1 className="text-2xl font-display font-bold text-foreground">Saved verses & notes</h1>
        <p className="text-sm text-muted-foreground">
          Manage highlights, bookmarks, and study notes in one place.
        </p>
      </header>
      <div className="flex flex-wrap gap-3">
        <Select value={filter} onValueChange={setFilter}>
          <SelectTrigger className="w-[160px]">
            <SelectValue placeholder="Filter" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All</SelectItem>
            <SelectItem value="highlight">Highlights</SelectItem>
            <SelectItem value="bookmark">Bookmarks</SelectItem>
            <SelectItem value="note">Notes</SelectItem>
          </SelectContent>
        </Select>
        <Select value={colorFilter} onValueChange={setColorFilter}>
          <SelectTrigger className="w-[160px]">
            <SelectValue placeholder="Color" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All colors</SelectItem>
            {highlightColors.map((color) => (
              <SelectItem key={color} value={color}>
                {color}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="mt-6 space-y-6">
        {filteredItems.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-border/70 bg-muted/40 p-8 text-center">
            <p className="text-sm text-muted-foreground">No saved items yet.</p>
          </div>
        ) : (
          Object.entries(groupedItems).map(([bookId, group]) => (
            <div key={bookId} className="space-y-3">
              <h3 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                {bookMap.get(bookId) ?? bookId}
              </h3>
              {group.map((item, index) => (
                <div
                  key={`${item.type}-${index}`}
                  className="rounded-2xl border border-border/60 bg-background/90 p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                  role="button"
                  tabIndex={0}
                  onClick={() => navigate(`/read/${item.bookId}/${item.chapterNumber}`)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      navigate(`/read/${item.bookId}/${item.chapterNumber}`);
                    }
                  }}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <p className="text-xs uppercase tracking-wide text-muted-foreground">
                        {item.chapterNumber}:{item.verseNumber}
                      </p>
                      <div className="mt-2 text-sm text-foreground">
                        {item.type === "highlight" && "Highlighted verse"}
                        {item.type === "bookmark" && item.verseText}
                        {item.type === "note" && item.content}
                      </div>
                      {item.createdAt ? (
                        <p className="mt-2 text-xs text-muted-foreground">
                          Saved {new Date(item.createdAt).toLocaleDateString()}
                        </p>
                      ) : null}
                      {item.type === "bookmark" && item.note && (
                        <p className="mt-2 text-xs text-muted-foreground italic">Note: {item.note}</p>
                      )}
                      {item.type === "highlight" && (
                        <span className="mt-2 inline-flex items-center gap-1 text-xs text-muted-foreground">
                          Highlight: <span className="capitalize">{item.color}</span>
                        </span>
                      )}
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      className="ml-4"
                      onClick={(event) => {
                        event.stopPropagation();
                        void handleRemove(item);
                      }}
                    >
                      Remove
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          ))
        )}
      </div>
    </div>
  );
}