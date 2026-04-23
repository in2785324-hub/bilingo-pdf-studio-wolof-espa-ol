import React from "react";
import { useNavigate } from "react-router-dom";
import { useQuery, useConvexAuth } from "convex/react";
import { Sparkles, ArrowRight, FileText, Languages, BookOpen, Crown } from "lucide-react";
import { api } from "@convex/_generated/api";
import { Button } from "@/components/ui/button";
import { DailyVerseCard } from "@/components/home/DailyVerseCard";
import { motion } from "framer-motion";
export function HomePage() {
  const navigate = useNavigate();
  const { isAuthenticated } = useConvexAuth();
  const dailyVerse = useQuery(api.content.getDailyVerse, {});
  const book = useQuery(
    api.content.getBook,
    dailyVerse?.bookId ? { bookId: dailyVerse.bookId } : "skip",
  );
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="py-12 md:py-16 lg:py-20 space-y-20">
        {/* Hero Section */}
        <header className="relative text-center space-y-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 text-primary text-xs font-bold uppercase tracking-widest border border-primary/20"
          >
            <Crown className="w-3 h-3" />
            Bilingo Studio Elite
          </motion.div>
          <div className="space-y-4">
            <motion.h1
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.1 }}
              className="text-5xl md:text-7xl font-display font-bold tracking-tight leading-[1.1]"
            >
              Sacred Texts in <br />
              <span className="text-gradient-terracotta">Wolof & Spanish</span>
            </motion.h1>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="max-w-2xl mx-auto text-lg md:text-xl text-muted-foreground leading-relaxed"
            >
              Experience the divine word through powerful AI-driven bilingual translations.
              Create, study, and export perfectly formatted PDF documents.
            </motion.p>
          </div>
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="flex flex-col sm:flex-row justify-center gap-4 pt-4"
          >
            <Button size="lg" className="rounded-2xl px-8 h-14 text-lg font-semibold shadow-primary" onClick={() => navigate("/pdf-studio")}>
              Launch PDF Studio
              <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
            <Button size="lg" variant="outline" className="rounded-2xl px-8 h-14 text-lg font-semibold" onClick={() => navigate("/read")}>
              Open Reader
            </Button>
          </motion.div>
        </header>
        {/* Feature Cards Grid */}
        <section className="grid md:grid-cols-2 gap-8">
          <motion.div
            whileHover={{ y: -5 }}
            className="glass-card group cursor-pointer p-8 relative overflow-hidden"
            onClick={() => navigate("/pdf-studio")}
          >
            <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
              <FileText className="w-32 h-32" />
            </div>
            <div className="relative space-y-4">
              <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center text-primary">
                <Languages className="w-6 h-6" />
              </div>
              <h2 className="text-2xl font-bold font-display">Bilingual PDF Studio</h2>
              <p className="text-muted-foreground">
                Generate professional side-by-side Wolof-Spanish documents for study circles or personal growth.
              </p>
              <div className="flex items-center text-primary font-bold text-sm gap-2">
                Start Exporting <ArrowRight className="w-4 h-4" />
              </div>
            </div>
          </motion.div>
          <motion.div
            whileHover={{ y: -5 }}
            className="glass-card group cursor-pointer p-8 relative overflow-hidden"
            onClick={() => navigate("/ai-chat")}
          >
            <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
              <Sparkles className="w-32 h-32" />
            </div>
            <div className="relative space-y-4">
              <div className="w-12 h-12 bg-accent/10 rounded-2xl flex items-center justify-center text-accent">
                <Sparkles className="w-6 h-6" />
              </div>
              <h2 className="text-2xl font-bold font-display">Elite AI Coach</h2>
              <p className="text-muted-foreground">
                Deeper linguistic and spiritual insights provided by advanced AI specialized in West African contexts.
              </p>
              <div className="flex items-center text-accent font-bold text-sm gap-2">
                Ask a Question <ArrowRight className="w-4 h-4" />
              </div>
            </div>
          </motion.div>
        </section>
        {/* Daily Insight Section */}
        <section className="space-y-8">
          <div className="flex items-center justify-between border-b border-border/60 pb-4">
            <h3 className="text-sm font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
              <BookOpen className="w-4 h-4" />
              Daily Insight
            </h3>
            <Button variant="ghost" className="text-primary font-bold hover:bg-primary/5" onClick={() => navigate("/read")}>
              View All Readings
            </Button>
          </div>
          <DailyVerseCard
            verse={
              dailyVerse
                ? {
                    bookId: book?.name ?? dailyVerse.bookId,
                    chapterNumber: dailyVerse.chapterNumber,
                    verseNumber: dailyVerse.verseNumber,
                    verseText: dailyVerse.verseText,
                  }
                : null
            }
            onReadContext={() =>
              dailyVerse
                ? navigate(`/read/${dailyVerse.bookId}/${dailyVerse.chapterNumber}`)
                : navigate("/read")
            }
            onShare={async () => {
              if (!dailyVerse) return;
              const shareText = `"${dailyVerse.verseText}"`;
              if (navigator.share) await navigator.share({ text: shareText });
              else await navigator.clipboard.writeText(shareText);
            }}
            onAskAi={() => dailyVerse && navigate("/ai-chat", { state: { seed: dailyVerse.verseText } })}
            onReflection={() => dailyVerse && navigate("/reflection")}
          />
        </section>
        {/* Footer/CTA */}
        <footer className="glass-card bg-primary text-primary-foreground p-12 text-center space-y-6 relative overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.1)_0%,transparent_70%)]" />
          <div className="relative z-10 space-y-6">
            <h2 className="text-3xl md:text-4xl font-display font-bold">Deepen Your Study Today</h2>
            <p className="max-w-xl mx-auto opacity-80 text-lg">
              Join thousands of scholars and practitioners using Bilingo to bridge spiritual traditions and local languages.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Button variant="secondary" className="rounded-xl h-12 px-6 font-semibold" onClick={() => navigate("/plans")}>
                Browse Reading Plans
              </Button>
              <Button variant="outline" className="rounded-xl h-12 px-6 border-white/20 hover:bg-white/10 text-white" onClick={() => navigate("/settings")}>
                Account Settings
              </Button>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}