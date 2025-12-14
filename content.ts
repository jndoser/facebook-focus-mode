// This file must be compiled to pure JavaScript to work in the browser.
// It is injected into the Facebook page.

// NOTE: We inline constants here to avoid Vite creating shared chunks.
// Chrome Content Scripts work best as single, standalone files.

const STYLE_ID = "fb-focus-mode-styles";

// --- Constants (Inlined) ---

const SETTINGS_KEYS = {
  STORAGE_KEY: "fb_focus_mode_settings_v1",
};

const DEFAULT_SETTINGS = {
  hideFeed: true,
  hideStories: true,
  hideReels: true,
  hideRightRail: true,
  hideMarketplace: false,
  hideWatch: false,
  hideGaming: false,
};

// CSS Selectors for Facebook elements
const CSS_SELECTORS: Record<string, string[]> = {
  hideFeed: [
    '[role="feed"]',
    'div[aria-label="News Feed"]',
    "#m_news_feed_stream",
    'div[data-pagelet="FeedUnit"]',
    'div[data-pagelet="Stories"] ~ div', // Fallback for feed after stories
  ],
  hideStories: [
    'div[aria-label="khay tin"][role="grid"]',
    'div[aria-label="Tin"][role="region"]',
    'div[id^="mount_0_0_"] div[class*="x1e558r4"] > div[class*="x13faqbe"]',
  ],
  hideReels: [
    '[aria-label="Reels"]',
    'div[data-pagelet="Reels"]',
    'a[href*="/reel/"]',
  ],
  hideRightRail: ['[role="complementary"]', 'div[data-pagelet="RightRail"]'],
  hideLeftRail: [
    'div[role="navigation"][aria-label="Lối tắt"]',
    'div[data-pagelet="LeftRail"]',
  ],
  hideMarketplace: [
    'a[href*="/marketplace/"]',
    'div[aria-label="Marketplace"]',
  ],
  hideWatch: [
    'a[href*="/watch/"]',
    'a[aria-label="Video"]',
    'div[data-pagelet="Watch"]',
  ],
  hideGaming: ['a[href*="/gaming/"]', 'div[data-pagelet="Gaming"]'],
  hideCommentsShareInfo: [
    ".x9f619 .x1ja2u2z",
    'div[aria-label="Chia sẻ"]',
    'div[class*="commentable_item"]',
    'div[class*="shareable_item"]',
  ],
};

// --- Types ---

interface DistractionSettings {
  hideFeed: boolean;
  hideStories: boolean;
  hideReels: boolean;
  hideRightRail: boolean;
  hideLeftRail: boolean;
  hideMarketplace: boolean;
  hideWatch: boolean;
  hideGaming: boolean;
  hideCommentsShareInfo: boolean;
}

interface MessagePayload {
  type: "UPDATE_SETTINGS";
  settings: DistractionSettings;
}

// --- Helper Functions ---

/**
 * Generates the CSS string based on active settings
 */
const generateCSS = (settings: DistractionSettings): string => {
  let cssRules: string[] = [];

  (Object.keys(settings) as Array<keyof DistractionSettings>).forEach((key) => {
    if (settings[key]) {
      const selectors = CSS_SELECTORS[key];
      if (selectors && selectors.length > 0) {
        // Create a comma-separated list of selectors with !important display: none
        const rule =
          selectors.join(", ") +
          " { display: none !important; opacity: 0 !important; visibility: hidden !important; height: 0 !important; overflow: hidden !important; }";
        cssRules.push(rule);
      }
    }
  });

  return cssRules.join("\n");
};

/**
 * Injects or updates the <style> tag in the document head
 */
const applyStyles = (settings: DistractionSettings) => {
  const css = generateCSS(settings);

  let styleElement = document.getElementById(STYLE_ID) as HTMLStyleElement;

  if (!styleElement) {
    styleElement = document.createElement("style");
    styleElement.id = STYLE_ID;
    document.head.appendChild(styleElement);
  }

  styleElement.textContent = css;
  console.log("[FB Focus Mode] Styles updated.");
};

// --- Initialization ---

const init = () => {
  console.log("[FB Focus Mode] Content script loaded.");

  // 1. Load initial settings
  if (typeof chrome !== "undefined" && chrome.storage && chrome.storage.local) {
    chrome.storage.local.get([SETTINGS_KEYS.STORAGE_KEY], (result: any) => {
      const savedSettings =
        result[SETTINGS_KEYS.STORAGE_KEY] || DEFAULT_SETTINGS;
      applyStyles(savedSettings);
    });
  }

  // 2. Listen for changes from the Popup
  chrome.runtime.onMessage.addListener(
    (message: MessagePayload, _sender: any, sendResponse: any) => {
      if (message.type === "UPDATE_SETTINGS") {
        console.log(
          "[FB Focus Mode] Received settings update:",
          message.settings
        );
        applyStyles(message.settings);
        sendResponse({ status: "ok" });
      }
    }
  );

  // 3. Observer: Sometimes FB re-renders deeply, effectively removing or overriding styles
  const observer = new MutationObserver((_mutations) => {
    if (!document.getElementById(STYLE_ID)) {
      console.log("[FB Focus Mode] Style tag missing, re-injecting...");
      chrome.storage.local.get([SETTINGS_KEYS.STORAGE_KEY], (result: any) => {
        const savedSettings =
          result[SETTINGS_KEYS.STORAGE_KEY] || DEFAULT_SETTINGS;
        applyStyles(savedSettings);
      });
    }
  });

  observer.observe(document.head, { childList: true });
};

// Run initialization
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}
