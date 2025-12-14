import React, { useEffect, useState } from "react";
import { ToggleSwitch } from "./components/ToggleSwitch";
import { DEFAULT_SETTINGS, SETTINGS_KEYS } from "./constants";
import { DistractionSettings } from "./types";
import { Eye, EyeOff, ShieldCheck, Activity } from "lucide-react";

declare var chrome: any;

const App: React.FC = () => {
  const [settings, setSettings] =
    useState<DistractionSettings>(DEFAULT_SETTINGS);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    // Load settings from Chrome storage on mount
    if (
      typeof chrome !== "undefined" &&
      chrome.storage &&
      chrome.storage.local
    ) {
      chrome.storage.local.get([SETTINGS_KEYS.STORAGE_KEY], (result: any) => {
        if (result[SETTINGS_KEYS.STORAGE_KEY]) {
          setSettings(result[SETTINGS_KEYS.STORAGE_KEY]);
        }
        setIsLoaded(true);
      });
    } else {
      // Fallback for local development (not in extension)
      console.warn("Chrome Storage API not detected. Using default state.");
      setIsLoaded(true);
    }
  }, []);

  const handleToggle = (key: keyof DistractionSettings) => {
    const newSettings = { ...settings, [key]: !settings[key] };
    setSettings(newSettings);

    // Save to Chrome Storage
    if (
      typeof chrome !== "undefined" &&
      chrome.storage &&
      chrome.storage.local
    ) {
      chrome.storage.local.set(
        { [SETTINGS_KEYS.STORAGE_KEY]: newSettings },
        () => {
          // Optional: Send message to content script to update immediately without reload
          chrome.tabs.query(
            { active: true, currentWindow: true },
            (tabs: any[]) => {
              if (tabs[0]?.id) {
                chrome.tabs.sendMessage(tabs[0].id, {
                  type: "UPDATE_SETTINGS",
                  settings: newSettings,
                });
              }
            }
          );
        }
      );
    }
  };

  if (!isLoaded) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between sticky top-0 z-10 shadow-sm">
        <div className="flex items-center gap-2">
          <div className="bg-blue-600 p-1.5 rounded-lg">
            <ShieldCheck className="w-5 h-5 text-white" />
          </div>
          <h1 className="font-bold text-lg text-slate-800 tracking-tight">
            Focus Mode
          </h1>
        </div>
        <div className="text-xs font-medium px-2 py-1 bg-blue-100 text-blue-700 rounded-full">
          Facebook
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 p-6 space-y-6">
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-4 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
            <span className="text-sm font-semibold text-slate-500 uppercase tracking-wider">
              Distractions
            </span>
            <Activity className="w-4 h-4 text-slate-400" />
          </div>

          <div className="divide-y divide-slate-100">
            <ToggleSwitch
              label="News Feed"
              description="Hide the main infinite scroll feed."
              isChecked={settings.hideFeed}
              onChange={() => handleToggle("hideFeed")}
            />
            <ToggleSwitch
              label="Stories"
              description="Hide the stories bar at the top."
              isChecked={settings.hideStories}
              onChange={() => handleToggle("hideStories")}
            />
            <ToggleSwitch
              label="Reels"
              description="Hide the short-form video reels section."
              isChecked={settings.hideReels}
              onChange={() => handleToggle("hideReels")}
            />
            <ToggleSwitch
              label="Right Sidebar"
              description="Hide ads, contacts, and suggestions."
              isChecked={settings.hideRightRail}
              onChange={() => handleToggle("hideRightRail")}
            />
            <ToggleSwitch
              label="Left Sidebar"
              description="Hide settings shortcuts."
              isChecked={settings.hideLeftRail}
              onChange={() => handleToggle("hideLeftRail")}
            />
            <ToggleSwitch
              label="Marketplace"
              description="Hide the Marketplace shortcut."
              isChecked={settings.hideMarketplace}
              onChange={() => handleToggle("hideMarketplace")}
            />
            <ToggleSwitch
              label="Watch / Video"
              description="Hide the Watch video tab."
              isChecked={settings.hideWatch}
              onChange={() => handleToggle("hideWatch")}
            />
            <ToggleSwitch
              label="Gaming"
              description="Hide the Gaming section."
              isChecked={settings.hideGaming}
              onChange={() => handleToggle("hideGaming")}
            />
            <ToggleSwitch
              label="Comments, Share Info"
              description="Hide comments and share information on posts."
              isChecked={settings.hideCommentsShareInfo}
              onChange={() => handleToggle("hideCommentsShareInfo")}
            />
          </div>
        </div>

        {/* Global Master Switch Visual Indication */}
        <div
          className={`rounded-xl p-4 flex items-start gap-3 transition-colors ${
            Object.values(settings).some(Boolean)
              ? "bg-emerald-50 border border-emerald-100"
              : "bg-slate-100 border border-slate-200"
          }`}
        >
          <div
            className={`mt-0.5 p-1 rounded-full ${
              Object.values(settings).some(Boolean)
                ? "bg-emerald-200"
                : "bg-slate-300"
            }`}
          >
            {Object.values(settings).some(Boolean) ? (
              <EyeOff
                className={`w-4 h-4 ${
                  Object.values(settings).some(Boolean)
                    ? "text-emerald-700"
                    : "text-slate-600"
                }`}
              />
            ) : (
              <Eye className="w-4 h-4 text-slate-600" />
            )}
          </div>
          <div>
            <h3
              className={`text-sm font-bold ${
                Object.values(settings).some(Boolean)
                  ? "text-emerald-900"
                  : "text-slate-700"
              }`}
            >
              {Object.values(settings).some(Boolean)
                ? "Focus Active"
                : "No Filters Active"}
            </h3>
            <p
              className={`text-xs mt-1 ${
                Object.values(settings).some(Boolean)
                  ? "text-emerald-700"
                  : "text-slate-500"
              }`}
            >
              {Object.values(settings).some(Boolean)
                ? "Selected distractions are being hidden."
                : "Select items above to hide them."}
            </p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="p-4 text-center text-xs text-slate-400">
        Changes apply immediately
      </footer>
    </div>
  );
};

export default App;
