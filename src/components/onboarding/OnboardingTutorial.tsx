import { useState, useCallback, useEffect } from "react";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  type CarouselApi,
} from "@/components/ui/carousel";
import { Button } from "@/components/ui/button";
import { BookOpen, Sparkles, BookMarked } from "lucide-react";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { useAppContext } from "@/contexts/AppContext";
import { t } from "@/lib/i18n";
const ONBOARDING_STORAGE_KEY = "religious-onboarding-dismissed";
const slides = [
  {
    icon: BookOpen,
    titleKey: "onboardingSlide1Title",
    descKey: "onboardingSlide1Desc",
  },
  {
    icon: Sparkles,
    titleKey: "onboardingSlide2Title",
    descKey: "onboardingSlide2Desc",
  },
  {
    icon: BookMarked,
    titleKey: "onboardingSlide3Title",
    descKey: "onboardingSlide3Desc",
  },
];
type OnboardingTutorialProps = {
  onComplete?: () => void;
};
export function OnboardingTutorial({ onComplete }: OnboardingTutorialProps) {
  const { language } = useAppContext();
  const [dismissed, setDismissed] = useLocalStorage(ONBOARDING_STORAGE_KEY, false);
  const [api, setApi] = useState<CarouselApi>();
  const [current, setCurrent] = useState(0);
  const handleSkip = useCallback(() => {
    setDismissed(true);
    onComplete?.();
  }, [setDismissed, onComplete]);
  const handleGetStarted = useCallback(() => {
    if (current < slides.length - 1 && api) {
      api.scrollNext();
      setCurrent((c) => c + 1);
    } else {
      setDismissed(true);
      onComplete?.();
    }
  }, [current, api, setDismissed, onComplete]);
  useEffect(() => {
    if (!api) return;
    const onSelect = () => setCurrent(api.selectedScrollSnap());
    api.on("select", onSelect);
    return () => {
      api.off("select", onSelect);
    };
  }, [api]);
  if (dismissed) return null;
  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-background">
      <div className="absolute right-4 top-4">
        <Button variant="ghost" size="sm" onClick={handleSkip}>
          {t(language, "onboardingSkip")}
        </Button>
      </div>
      <div className="flex flex-1 flex-col items-center justify-center px-6 py-12">
        <Carousel
          opts={{ align: "center", loop: false }}
          setApi={setApi}
          className="w-full max-w-md"
        >
          <CarouselContent>
            {slides.map((slide) => (
              <CarouselItem key={slide.titleKey}>
                <div className="flex flex-col items-center text-center">
                  <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-100 dark:bg-amber-900/30">
                    <slide.icon className="h-8 w-8 text-amber-600 dark:text-amber-200" />
                  </div>
                  <h2 className="text-xl font-semibold text-foreground">
                    {t(language, slide.titleKey)}
                  </h2>
                  <p className="mt-3 text-sm text-muted-foreground">
                    {t(language, slide.descKey)}
                  </p>
                </div>
              </CarouselItem>
            ))}
          </CarouselContent>
        </Carousel>
        <div className="mt-8 flex gap-2">
          {slides.map((_, i) => (
            <div
              key={i}
              className={`h-2 w-2 rounded-full transition-colors ${
                i === current ? "bg-amber-600" : "bg-muted"
              }`}
              aria-hidden
            />
          ))}
        </div>
        <Button
          className="mt-8 min-w-40"
          onClick={handleGetStarted}
        >
          {current === slides.length - 1
            ? t(language, "onboardingGetStarted")
            : t(language, "onboardingNext")}
        </Button>
      </div>
    </div>
  );
}