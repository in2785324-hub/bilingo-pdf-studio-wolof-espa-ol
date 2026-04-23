import type { PropsWithChildren } from "react";
import { Navigation } from "@/components/layout/Navigation";
import { OnboardingTutorial } from "@/components/onboarding/OnboardingTutorial";
import { Toaster } from "@/components/ui/sonner";

type AppLayoutProps = PropsWithChildren;

export function AppLayout({ children }: AppLayoutProps): JSX.Element {
  return (
    <div className="min-h-screen bg-background text-foreground relative overflow-hidden">
      <OnboardingTutorial />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,#f7efe7_0%,transparent_55%)] dark:bg-[radial-gradient(circle_at_top,#2a241e_0%,transparent_55%)]" />
      <div className="relative min-h-screen pb-24 md:pl-24">
        {children}
      </div>
      <Navigation />
      <Toaster richColors closeButton />
    </div>
  );
}
