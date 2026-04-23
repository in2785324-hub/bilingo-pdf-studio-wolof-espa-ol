import React, { useState, useEffect } from "react";
import { useQuery, useAction } from "convex/react";
import { api } from "@convex/_generated/api";
import { FileText, Languages, Download, Sparkles, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DocumentPreview } from "@/components/pdf/DocumentPreview";
import { toast } from "sonner";
export function PdfStudioPage() {
  const [selectedBookId, setSelectedBookId] = useState<string>("");
  const [selectedChapter, setSelectedChapter] = useState<string>("");
  const [targetLang, setTargetLang] = useState<"Wolof" | "Spanish">("Wolof");
  const [isTranslating, setIsTranslating] = useState(false);
  const [translations, setTranslations] = useState<string[]>([]);
  const books = useQuery(api.content.listBooks);
  const verses = useQuery(
    api.content.listVerses,
    selectedBookId && selectedChapter ? { bookId: selectedBookId, chapterNumber: parseInt(selectedChapter) } : "skip"
  );
  const translateVerses = useAction(api.pdfTranslation.translateVerses);
  useEffect(() => {
    setTranslations([]);
  }, [selectedBookId, selectedChapter, targetLang]);
  const handleTranslate = async () => {
    if (!verses || verses.length === 0) return;
    setIsTranslating(true);
    try {
      const result = await translateVerses({
        verses: verses.map(v => ({ verseNumber: v.verseNumber, text: v.text })),
        targetLanguage: targetLang
      });
      setTranslations(result);
      toast.success(`Translated into ${targetLang} successfully!`);
    } catch (error) {
      toast.error("Failed to translate verses. Please check your AI settings.");
      console.error(error);
    } finally {
      setIsTranslating(false);
    }
  };
  const handleExport = () => {
    window.print();
  };
  const selectedBook = books?.find(b => b.bookId === selectedBookId);
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="py-8 md:py-10 lg:py-12">
        <header className="mb-10 print-hidden flex flex-wrap justify-between items-end gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-primary">
              <FileText className="w-5 h-5" />
              <span className="text-sm font-bold uppercase tracking-wider">PDF Studio</span>
            </div>
            <h1 className="text-4xl font-bold font-display">Bilingual Workspace</h1>
            <p className="text-muted-foreground max-w-xl">
              Transform sacred texts into beautiful, side-by-side Wolof or Spanish PDFs.
            </p>
          </div>
          <div className="flex gap-3">
            <Button 
              size="lg" 
              onClick={handleTranslate} 
              disabled={!verses || isTranslating}
              className="rounded-2xl"
            >
              {isTranslating ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
              Generate Translation
            </Button>
            <Button 
              size="lg" 
              variant="outline" 
              onClick={handleExport} 
              disabled={translations.length === 0}
              className="rounded-2xl border-primary text-primary hover:bg-primary hover:text-white"
            >
              <Download className="mr-2 h-4 w-4" />
              Export PDF
            </Button>
          </div>
        </header>
        <div className="grid grid-cols-12 gap-8 items-start">
          {/* Controls Sidebar */}
          <aside className="col-span-12 lg:col-span-4 space-y-6 print-hidden sticky top-8">
            <div className="glass-card p-6 space-y-6">
              <div className="space-y-4">
                <label className="text-xs font-bold uppercase tracking-widest opacity-60">Source Content</label>
                <div className="grid gap-3">
                  <Select value={selectedBookId} onValueChange={setSelectedBookId}>
                    <SelectTrigger className="bg-secondary/50 border-none h-12 rounded-xl">
                      <SelectValue placeholder="Select Book" />
                    </SelectTrigger>
                    <SelectContent>
                      {books?.map(book => (
                        <SelectItem key={book.bookId} value={book.bookId}>{book.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Select 
                    value={selectedChapter} 
                    onValueChange={setSelectedChapter}
                    disabled={!selectedBookId}
                  >
                    <SelectTrigger className="bg-secondary/50 border-none h-12 rounded-xl">
                      <SelectValue placeholder="Select Chapter" />
                    </SelectTrigger>
                    <SelectContent>
                      {Array.from({ length: selectedBook?.chapterCount || 0 }, (_, i) => i + 1).map(num => (
                        <SelectItem key={num} value={num.toString()}>Chapter {num}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-4">
                <label className="text-xs font-bold uppercase tracking-widest opacity-60">Target Translation</label>
                <div className="flex gap-2">
                  <Button 
                    variant={targetLang === "Wolof" ? "default" : "secondary"}
                    className="flex-1 rounded-xl h-12"
                    onClick={() => setTargetLang("Wolof")}
                  >
                    Wolof
                  </Button>
                  <Button 
                    variant={targetLang === "Spanish" ? "default" : "secondary"}
                    className="flex-1 rounded-xl h-12"
                    onClick={() => setTargetLang("Spanish")}
                  >
                    Spanish
                  </Button>
                </div>
              </div>
              <div className="p-4 bg-primary/5 rounded-2xl border border-primary/10">
                <p className="text-xs text-primary/80 leading-relaxed">
                  <Languages className="w-4 h-4 mb-2" />
                  Translations are powered by AI. Always verify accuracy for spiritual study.
                </p>
              </div>
            </div>
          </aside>
          {/* Document Preview Area */}
          <section className="col-span-12 lg:col-span-8 flex flex-col items-center bg-muted/30 p-8 rounded-[3rem] min-h-[1000px] print:bg-white print:p-0">
            {selectedBookId && selectedChapter && verses ? (
              <DocumentPreview
                title={selectedBook?.name || ""}
                subtitle={`Chapter ${selectedChapter}`}
                originalVerses={verses.map(v => ({ verseNumber: v.verseNumber, text: v.text }))}
                translatedVerses={translations}
                targetLanguage={targetLang}
              />
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-muted-foreground gap-4 opacity-40 py-48">
                <FileText className="w-16 h-16" />
                <p className="font-medium">Select a chapter to begin previewing</p>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}