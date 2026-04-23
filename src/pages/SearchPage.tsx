import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAction, useQuery } from "convex/react";
import { Search, Sparkles } from "lucide-react";
import { api } from "@convex/_generated/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAiUsage } from "@/hooks/use-ai-usage";
import { useAppContext } from "@/contexts/AppContext";

const quickTopics = ["Love", "Peace", "Faith", "Prayer", "Hope", "Forgiveness"];

export function SearchPage() {
  const navigate = useNavigate();
  const { language } = useAppContext();
  const [searchTerm, setSearchTerm] = useState("");
  const [submittedTerm, setSubmittedTerm] = useState("");
  const [aiResults, setAiResults] = useState<{
    keywords: string[];
    results: Array<{ bookId: string; chapterNumber: number; verseNumber: number; text: string }>;
  } | null>(null);
  const [isSearching, setIsSearching] = useState(false);

  const books = useQuery(api.content.listBooks);
  const bookMap = useMemo(() => {
    const map = new Map<string, string>();
    books?.forEach((book) => map.set(book.bookId, book.name));
    return map;
  }, [books]);

  const results = useQuery(
    api.searchQueries.searchVerses,
    submittedTerm ? { query: submittedTerm, limit: 30 } : "skip",
  );

  const semanticSearch = useAction(api.search.semanticSearch);
  const aiUsage = useAiUsage("search");

  const handleSubmit = (term: string) => {
    setSubmittedTerm(term);
    setAiResults(null);
  };

  const handleAiSearch = async () => {
    if (!searchTerm.trim()) return;
    setIsSearching(true);
    try {
      const response = await semanticSearch({
        query: searchTerm,
        language,
        anonymousId: aiUsage.anonymousId,
      });
      setAiResults(response);
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-10 pt-8 sm:px-6 lg:px-8">
      <header className="mb-6 space-y-2">
        <p className="text-xs uppercase tracking-wide text-muted-foreground">Search</p>
        <h1 className="text-2xl font-display font-bold text-foreground">Find passages</h1>
        <p className="text-sm text-muted-foreground">
          Search by keyword or let the AI extract themes from your question.
        </p>
      </header>

      <div className="rounded-3xl border border-border/60 bg-background/90 p-5 shadow-sm">
        <div className="flex flex-wrap gap-2">
          <Input
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            placeholder="Search passages..."
            className="flex-1 min-w-[240px]"
          />
          <Button onClick={() => handleSubmit(searchTerm)}>
            <Search className="mr-2 h-4 w-4" /> Search
          </Button>
          <Button variant="secondary" onClick={handleAiSearch} disabled={isSearching}>
            <Sparkles className="mr-2 h-4 w-4" />
            AI Search
          </Button>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {quickTopics.map((topic) => (
            <Button key={topic} size="sm" variant="outline" onClick={() => handleSubmit(topic)}>
              {topic}
            </Button>
          ))}
        </div>
        {isSearching ? (
          <p className="mt-3 text-sm text-muted-foreground">AI is analyzing your query...</p>
        ) : null}
      </div>

      {aiResults ? (
        <div className="mt-6 space-y-4">
          <div className="rounded-2xl border border-border/60 bg-muted/40 px-4 py-3 text-sm">
            <p className="text-xs uppercase tracking-wide text-muted-foreground">AI Keywords</p>
            <p className="text-foreground">{aiResults.keywords.join(", ")}</p>
          </div>
          <div className="space-y-3">
            {aiResults.results.map((verse) => (
              <div
                key={`${verse.bookId}-${verse.chapterNumber}-${verse.verseNumber}`}
                className="rounded-2xl border border-border/60 bg-background/90 p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                role="button"
                tabIndex={0}
                onClick={() => navigate(`/read/${verse.bookId}/${verse.chapterNumber}`)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    navigate(`/read/${verse.bookId}/${verse.chapterNumber}`);
                  }
                }}
              >
                <p className="text-xs uppercase tracking-wide text-muted-foreground">
                  {bookMap.get(verse.bookId) ?? verse.bookId} {verse.chapterNumber}:{verse.verseNumber}
                </p>
                <p className="mt-2 text-sm text-foreground">{verse.text}</p>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {results && submittedTerm ? (
        <div className="mt-6 space-y-3">
          {results.map((verse) => (
            <div
              key={`${verse.bookId}-${verse.chapterNumber}-${verse.verseNumber}`}
              className="rounded-2xl border border-border/60 bg-background/90 p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
              role="button"
              tabIndex={0}
              onClick={() => navigate(`/read/${verse.bookId}/${verse.chapterNumber}`)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  navigate(`/read/${verse.bookId}/${verse.chapterNumber}`);
                }
              }}
            >
              <p className="text-xs uppercase tracking-wide text-muted-foreground">
                {bookMap.get(verse.bookId) ?? verse.bookId} {verse.chapterNumber}:{verse.verseNumber}
              </p>
              <p className="mt-2 text-sm text-foreground">{verse.text}</p>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}
