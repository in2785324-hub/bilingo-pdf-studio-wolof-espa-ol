import React, { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { useQuery, useAction, useMutation, useConvexAuth } from "convex/react";
import { api } from "@convex/_generated/api";
import { FileText, Languages, Download, Sparkles, Loader2, Type, Layout, CloudUpload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DocumentPreview, type DocumentLayoutType } from "@/components/pdf/DocumentPreview";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
export function PdfStudioPage() {
  const location = useLocation();
  const routeState = location.state as { bookId?: string; chapterNumber?: number } | null;
  const { isAuthenticated } = useConvexAuth();
  const [selectedBookId, setSelectedBookId] = useState<string>("");
  const [selectedChapter, setSelectedChapter] = useState<string>("");
  const [targetLang, setTargetLang] = useState<"Wolof" | "Spanish">("Wolof");
  const [layoutType, setLayoutType] = useState<DocumentLayoutType>("side-by-side");
  const [fontSize, setFontSize] = useState<"sm" | "md" | "lg">("md");
  const [isTranslating, setIsTranslating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [translations, setTranslations] = useState<string[]>([]);
  const books = useQuery(api.content.listBooks);
  const verses = useQuery(
    api.content.listVerses,
    selectedBookId && selectedChapter ? { bookId: selectedBookId, chapterNumber: parseInt(selectedChapter) } : "skip"
  );
  const translateVerses = useAction(api.pdfTranslation.translateVerses);
  const saveDocument = useMutation(api.documents.saveDocument);
  useEffect(() => {
    if (routeState?.bookId) setSelectedBookId(routeState.bookId);
    if (routeState?.chapterNumber) setSelectedChapter(routeState.chapterNumber.toString());
  }, [routeState]);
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
  const handleSaveToCloud = async () => {
    if (!isAuthenticated) {
      toast.error("Please sign in to save documents to the cloud.");
      return;
    }
    if (translations.length === 0) {
      toast.error("Generate translations before saving.");
      return;
    }
    setIsSaving(true);
    try {
      const selectedBook = books?.find(b => b.bookId === selectedBookId);
      const docId = await saveDocument({
        title: `${selectedBook?.name || "Text"} - Chapter ${selectedChapter}`,
        bookId: selectedBookId,
        chapterNumber: parseInt(selectedChapter),
        targetLanguage: targetLang,
        layoutType,
        fontSize,
        translations
      });
      const shareUrl = `${window.location.origin}/share/${docId}`;
      toast.success("Document saved to cloud!", {
        action: {
          label: "Copy Share Link",
          onClick: () => {
            navigator.clipboard.writeText(shareUrl);
            toast.success("Link copied!");
          }
        }
      });
    } catch (error) {
      toast.error("Failed to save document.");
    } finally {
      setIsSaving(false);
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
              Transform sacred texts into beautiful, print-ready bilingual documents.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button
              variant="outline"
              onClick={handleSaveToCloud}
              disabled={translations.length === 0 || isSaving}
              className="rounded-2xl border-accent text-accent hover:bg-accent hover:text-white"
            >
              {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <CloudUpload className="mr-2 h-4 w-4" />}
              Save to Cloud
            </Button>
            <Button
              onClick={handleTranslate}
              disabled={!verses || isTranslating}
              className="rounded-2xl"
            >
              {isTranslating ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
              Generate Translation
            </Button>
            <Button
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
          <aside className="col-span-12 lg:col-span-4 space-y-6 print-hidden sticky top-8">
            <div className="glass-card p-6 space-y-8">
              <div className="space-y-4">
                <label className="text-xs font-bold uppercase tracking-widest opacity-60 flex items-center gap-2">
                  <FileText className="w-3 h-3" /> Source Content
                </label>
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
                <label className="text-xs font-bold uppercase tracking-widest opacity-60 flex items-center gap-2">
                  <Languages className="w-3 h-3" /> Target Translation
                </label>
                <div className="flex gap-2">
                  {["Wolof", "Spanish"].map((lang) => (
                    <Button
                      key={lang}
                      variant={targetLang === lang ? "default" : "secondary"}
                      className="flex-1 rounded-xl h-12"
                      onClick={() => setTargetLang(lang as any)}
                    >
                      {lang}
                    </Button>
                  ))}
                </div>
              </div>
              <div className="space-y-4">
                <label className="text-xs font-bold uppercase tracking-widest opacity-60 flex items-center gap-2">
                  <Layout className="w-3 h-3" /> Document Layout
                </label>
                <Select value={layoutType} onValueChange={(v) => setLayoutType(v as DocumentLayoutType)}>
                  <SelectTrigger className="bg-secondary/50 border-none h-12 rounded-xl">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="side-by-side">Side-by-Side</SelectItem>
                    <SelectItem value="interlinear">Interlinear</SelectItem>
                    <SelectItem value="single-column">Single Column</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-4">
                <label className="text-xs font-bold uppercase tracking-widest opacity-60 flex items-center gap-2">
                  <Type className="w-3 h-3" /> Text Size
                </label>
                <div className="flex gap-2">
                  {["sm", "md", "lg"].map((size) => (
                    <Button
                      key={size}
                      variant={fontSize === size ? "outline" : "secondary"}
                      className={cn(
                        "flex-1 rounded-xl h-12 capitalize",
                        fontSize === size && "border-primary text-primary bg-primary/5"
                      )}
                      onClick={() => setFontSize(size as any)}
                    >
                      {size}
                    </Button>
                  ))}
                </div>
              </div>
              <div className="p-4 bg-primary/5 rounded-2xl border border-primary/10">
                <p className="text-xs text-primary/80 leading-relaxed">
                  <Sparkles className="w-4 h-4 mb-2" />
                  Translations are powered by AI. Exported PDFs follow standardized A4 layout rules.
                </p>
              </div>
            </div>
          </aside>
          <section className="col-span-12 lg:col-span-8 flex flex-col items-center bg-muted/30 p-8 rounded-[3rem] min-h-[1000px] print:bg-white print:p-0">
            {selectedBookId && selectedChapter && verses ? (
              <DocumentPreview
                title={selectedBook?.name || ""}
                subtitle={`Chapter ${selectedChapter}`}
                originalVerses={verses.map(v => ({ verseNumber: v.verseNumber, text: v.text }))}
                translatedVerses={translations}
                targetLanguage={targetLang}
                layoutType={layoutType}
                fontSize={fontSize}
              />
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-muted-foreground gap-4 opacity-40 py-48">
                <FileText className="w-16 h-16" />
                <p className="font-medium">Select content to begin document preview</p>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}