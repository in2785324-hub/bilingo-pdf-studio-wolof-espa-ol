/* eslint-disable react-refresh/only-export-components */
import "@/lib/errorReporter";
import { enableMapSet } from "immer";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { createBrowserRouter, Outlet, RouterProvider } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { RouteErrorBoundary } from "@/components/RouteErrorBoundary";
import { ConvexAuthProvider } from "@convex-dev/auth/react";
import { convex } from "@/lib/convex";
import { AppContextProvider } from "@/contexts/AppContext";
import { AppLayout } from "@/components/layout/AppLayout";
import { HomePage } from "@/pages/HomePage";
import { ReaderPage } from "@/pages/ReaderPage";
import { SearchPage } from "@/pages/SearchPage";
import { AIChatPage } from "@/pages/AIChatPage";
import { AIReflectionPage } from "@/pages/AIReflectionPage";
import { FavoritesPage } from "@/pages/FavoritesPage";
import { ReadingPlansPage } from "@/pages/ReadingPlansPage";
import { ReadingPlanDetailPage } from "@/pages/ReadingPlanDetailPage";
import { QuizzesPage } from "@/pages/QuizzesPage";
import { SettingsPage } from "@/pages/SettingsPage";
import { PdfStudioPage } from "@/pages/PdfStudioPage";
import { SharedDocumentPage } from "@/pages/SharedDocumentPage";
import "@/index.css";
enableMapSet();
const queryClient = new QueryClient();
function RootLayout() {
  return (
    <AppLayout>
      <Outlet />
    </AppLayout>
  );
}
const router = createBrowserRouter([
  {
    path: "/",
    element: <RootLayout />,
    errorElement: <RouteErrorBoundary />,
    children: [
      { index: true, element: <HomePage /> },
      { path: "read", element: <ReaderPage /> },
      { path: "read/:bookId/:chapterNumber", element: <ReaderPage /> },
      { path: "search", element: <SearchPage /> },
      { path: "ai-chat", element: <AIChatPage /> },
      { path: "reflection", element: <AIReflectionPage /> },
      { path: "favorites", element: <FavoritesPage /> },
      { path: "plans", element: <ReadingPlansPage /> },
      { path: "plans/:planId", element: <ReadingPlanDetailPage /> },
      { path: "quizzes", element: <QuizzesPage /> },
      { path: "settings", element: <SettingsPage /> },
      { path: "pdf-studio", element: <PdfStudioPage /> },
      { path: "share/:docId", element: <SharedDocumentPage /> },
    ],
  },
]);
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <ErrorBoundary>
        <ConvexAuthProvider client={convex}>
          <AppContextProvider>
            <RouterProvider router={router} />
          </AppContextProvider>
        </ConvexAuthProvider>
      </ErrorBoundary>
    </QueryClientProvider>
  </StrictMode>,
);