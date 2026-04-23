import { useEffect, useState } from "react";
import { useConvexAuth, useMutation, useQuery } from "convex/react";
import { api } from "@convex/_generated/api";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { SignInForm } from "@/components/SignInForm";
import { SignOutButton } from "@/components/SignOutButton";
import { useAppContext, type ThemeMode } from "@/contexts/AppContext";

export function SettingsPage() {
  const { isAuthenticated } = useConvexAuth();
  const updatePreferences = useMutation(api.userProgress.updateUserPreferences);
  const { language, theme, fontSize, setLanguage, setTheme, setFontSize } = useAppContext();
  const preferences = useQuery(api.userProgress.getUserPreferences, isAuthenticated ? {} : "skip");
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

  return (
    <div className="mx-auto w-full max-w-4xl px-4 pb-10 pt-8 sm:px-6 lg:px-8">
      <header className="mb-6 space-y-2">
        <p className="text-xs uppercase tracking-wide text-muted-foreground">Settings</p>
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
                <p className="text-sm text-muted-foreground">Theme</p>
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
                <p className="text-sm text-muted-foreground">Font size</p>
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
                <p className="text-sm text-muted-foreground">Language</p>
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
