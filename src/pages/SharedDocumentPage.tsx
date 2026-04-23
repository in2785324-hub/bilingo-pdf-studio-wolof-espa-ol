import React from "react";
import { useParams } from "react-router-dom";
import { useQuery } from "convex/react";
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { DocumentPreview } from "@/components/pdf/DocumentPreview";
import { Button } from "@/components/ui/button";
import { Download, Loader2, FileWarning } from "lucide-react";
export function SharedDocumentPage() {
  const { docId } = useParams<{ docId: string }>();
  const document = useQuery(api.documents.getDocument, docId ? { docId: docId as Id<"savedDocuments"> } : "skip");
  const verses = useQuery(
    api.content.listVerses,
    document ? { bookId: document.bookId, chapterNumber: document.chapterNumber } : "skip"
  );
  const handlePrint = () => {
    window.print();
  };
  if (!document || !verses) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-[60vh] flex items-center justify-center">
        <div className="text-center space-y-4">
          {!document && docId ? (
            <Loader2 className="w-10 h-10 animate-spin text-primary mx-auto" />
          ) : (
            <>
              <FileWarning className="w-12 h-12 text-muted-foreground mx-auto" />
              <p className="text-muted-foreground font-medium">Document not found or loading...</p>
            </>
          )}
        </div>
      </div>
    );
  }
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="py-8 md:py-10 lg:py-12">
        <header className="mb-10 print-hidden flex justify-between items-center">
          <div className="space-y-1">
            <h1 className="text-2xl font-bold font-display">{document.title}</h1>
            <p className="text-sm text-muted-foreground">Shared Bilingual Document</p>
          </div>
          <Button onClick={handlePrint} className="rounded-xl">
            <Download className="mr-2 h-4 w-4" />
            Print / Export PDF
          </Button>
        </header>
        <section className="flex flex-col items-center bg-muted/30 p-8 rounded-[3rem] min-h-[800px] print:bg-white print:p-0">
          <DocumentPreview
            title={document.title}
            subtitle={`Chapter ${document.chapterNumber}`}
            originalVerses={verses.map(v => ({ verseNumber: v.verseNumber, text: v.text }))}
            translatedVerses={document.translations}
            targetLanguage={document.targetLanguage}
            layoutType={document.layoutType as any}
            fontSize={document.fontSize as any}
          />
        </section>
      </div>
    </div>
  );
}