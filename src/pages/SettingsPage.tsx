import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useConvexAuth, useMutation, useQuery } from "convex/react";
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { SignInForm } from "@/components/SignInForm";
import { SignOutButton } from "@/components/SignOutButton";
import { useAppContext, type ThemeMode } from "@/contexts/AppContext";
import { FileText, Trash2, Eye, ExternalLink } from "lucide-react";
import { toast } from "sonner";
import { t } from "@/lib/i18n";
export function SettingsPage() {
  const navigate = useNavigate();
  const { isAuthenticated } = useConvexAuth();
  const { language, theme, fontSize, setLanguage, setTheme, setFontSize } = useAppContext();
  const updatePreferences = useMutation(api.userProgress.updateUserPreferences);
  const preferences = useQuery(api.userProgress.getUserPreferences, isAuthenticated ? {} : "skip");
  const documents = useQuery(api.documents.listUserDocuments, isAuthenticated ? {} : "skip");
  const deleteDocument = useMutation(api.documents.deleteDocument);
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);
  useEffect(() => {
    if (preferences?.notificationsEnabled !== undefined) {
      setNotificationsEnabled(preferences.notificationsEnabled);
    }
  }, [preferences]);
  useEffect(() => {
    if (!preferences || !isAuthenticated) return;
    if (preferences.language) setLanguage(preferences.language);
    if (preferences.theme) setTheme(preferences.theme);
    if (preferences.fontSize) setFontSize(preferences.fontSize);
  }, [preferences, isAuthenticated, setFontSize, setLanguage, setTheme]);
  const handleThemeChange = async (value: ThemeMode) => {
    setTheme(value);
    if (isAuthenticated) {
      await updatePreferences({ theme: value });
    }
  };
  const handleLanguageChange = async (value: string) => {
    setLanguage(value);
    if (isAuthenticated) {
      await updatePreferences({ language: value });
    }
  };
  const handleFontSizeChange = async (value: number) => {
    setFontSize(value);
    if (isAuthenticated) {
      await updatePreferences({ fontSize: value });
    }
  };
  const handleNotifications = async (value: boolean) => {
    setNotificationsEnabled(value);
    if (isAuthenticated) {
      await updatePreferences({ notificationsEnabled: value });
    }
  };
  const handleDeleteDoc = async (docId: Id<"savedDocuments">) => {
    try {
      await deleteDocument({ docId });
      toast.success("Document deleted.");
    } catch (e) {
      toast.error("Failed to delete document.");
    }
  };
  return (
    <div className="mx-auto w-full max-w-7xl px-4 pb-10 pt-8 sm:px-6 lg:px-8">
      <header className="mb-6 space-y-2">
        <p className="text-xs uppercase tracking-wide text-muted-foreground">{t(language, "settings")}</p>
        <h1 className="text-2xl font-display font-bold text-foreground">Preferences</h1>
        <p className="text-sm text-muted-foreground">
          Customize the reading experience and manage your account.
        </p>
      </header>
      <div className="grid gap-6 lg:grid-cols-[1.2fr,0.8fr]">
        <div className="space-y-6">
          <div className="rounded-3xl border border-border/60 bg-background/90 p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-foreground">Appearance</h2>
            <div className="mt-4 space-y-4">
              <div>
                <p className="text-sm text-muted-foreground">{t(language, "theme")}</p>
                <Select value={theme} onValueChange={(value) => void handleThemeChange(value as ThemeMode)}>
                  <SelectTrigger className="mt-2">
                    <SelectValue placeholder="Select theme" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="light">Light</SelectItem>
                    <SelectItem value="dark">Dark</SelectItem>
                    <SelectItem value="system">System</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">{t(language, "fontSize")}</p>
                <Slider
                  value={[fontSize]}
                  min={14}
                  max={28}
                  step={1}
                  onValueChange={(value) => void handleFontSizeChange(value[0])}
                  className="mt-2"
                />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">{t(language, "language")}</p>
                <Select value={language} onValueChange={(value) => void handleLanguageChange(value)}>
                  <SelectTrigger className="mt-2">
                    <SelectValue placeholder="Select language" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="en">English</SelectItem>
                    <SelectItem value="es">Español</SelectItem>
                    <SelectItem value="fr">Français</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
          <div className="rounded-3xl border border-border/60 bg-background/90 p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-foreground">Notifications</h2>
            <div className="mt-4 flex items-center justify-between">
              <p className="text-sm text-muted-foreground">Reading reminders</p>
              <Switch checked={notificationsEnabled} onCheckedChange={handleNotifications} />
            </div>
          </div>
          {isAuthenticated && (
            <div className="rounded-3xl border border-border/60 bg-background/90 p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-foreground flex items-center gap-2">
                <FileText className="w-5 h-5 text-primary" />
                Saved Studio Documents
              </h2>
              <div className="mt-6 space-y-3">
                {!documents || documents.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-4 italic border border-dashed rounded-xl">
                    No documents saved yet. Create some in the PDF Studio!
                  </p>
                ) : (
                  documents.map((doc) => (
                    <div key={doc._id} className="flex items-center justify-between p-4 rounded-2xl border bg-muted/20 hover:bg-muted/40 transition-colors">
                      <div className="space-y-1">
                        <p className="text-sm font-bold">{doc.title}</p>
                        <p className="text-xs text-muted-foreground flex items-center gap-2">
                          {doc.targetLanguage} • {new Date(doc.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <Button size="icon" variant="ghost" className="rounded-full" onClick={() => navigate(`/share/${doc._id}`)}>
                          <Eye className="w-4 h-4" />
                        </Button>
                        <Button 
                          size="icon" 
                          variant="ghost" 
                          className="rounded-full text-destructive hover:bg-destructive/10"
                          onClick={() => handleDeleteDoc(doc._id)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
        <div className="space-y-4">
          <div className="rounded-3xl border border-border/60 bg-background/90 p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-foreground">Account</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Sign in to sync highlights, plans, and AI history across devices.
            </p>
            <div className="mt-4">
              {isAuthenticated ? <SignOutButton /> : <SignInForm />}
            </div>
          </div>
          <div className="rounded-3xl border border-dashed border-border/70 bg-muted/40 p-6 text-center">
            <p className="text-sm text-muted-foreground">Upgrade to AI Coach for unlimited AI features.</p>
            <Button className="mt-4">View subscription</Button>
          </div>
        </div>
      </div>
    </div>
  );
}