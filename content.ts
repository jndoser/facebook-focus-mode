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
  hideLeftRail: false,
  hideMarketplace: false,
  hideWatch: false,
  hideGaming: false,
  hideCommentsShareInfo: false,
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
  hideCommentsShareInfo: [],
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

function findElementByText(
  text: string,
  selector = "span.html-span"
): HTMLElement[] | [] {
  const elements = document.querySelectorAll(selector);
  return Array.from(elements).filter(
    (el) => el.children.length === 0 && el.textContent.includes(text)
  ) as HTMLElement[] | [];
}

/**
 * Runs the logic to find and hide comment/share text counts
 */
const hideDistractionMetrics = () => {
  // Hide "Share" / "Chia sẻ" counts
  const shareElements = findElementByText("chia sẻ");
  if (shareElements.length > 0) {
    shareElements.forEach((el) => (el.style.display = "none"));
  }

  // Hide "Comment" / "Bình luận" counts
  const commentElements = findElementByText("bình luận");
  if (commentElements.length > 0) {
    commentElements.forEach((el) => (el.style.display = "none"));
  }

  // Optional: Add English support if needed
  const shareElementsEn = findElementByText("shares");
  if (shareElementsEn.length > 0) {
    shareElementsEn.forEach((el) => (el.style.display = "none"));
  }
  const commentElementsEn = findElementByText("comments");
  if (commentElementsEn.length > 0) {
    commentElementsEn.forEach((el) => (el.style.display = "none"));
  }
};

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

// We store current settings globally so the observer can access them
let currentSettings = DEFAULT_SETTINGS;

const init = () => {
  console.log("[FB Focus Mode] Content script loaded.");

  // 1. Load initial settings
  if (typeof chrome !== "undefined" && chrome.storage && chrome.storage.local) {
    chrome.storage.local.get([SETTINGS_KEYS.STORAGE_KEY], (result: any) => {
      const savedSettings =
        result[SETTINGS_KEYS.STORAGE_KEY] || DEFAULT_SETTINGS;
      currentSettings = savedSettings;
      applyStyles(savedSettings);
      if (savedSettings.hideCommentsShareInfo) {
        hideDistractionMetrics();
      }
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
        currentSettings = message.settings;
        applyStyles(message.settings);
        if (message.settings.hideCommentsShareInfo) {
          hideDistractionMetrics();
        }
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

  observer.observe(document.head, { childList: true, subtree: true });

  // 4. Body Observer: Watch for scroll events (new posts loading)
  // This fixes the issue where it "doesn't work on scroll"
  const bodyObserver = new MutationObserver((mutations) => {
    if (currentSettings.hideCommentsShareInfo) {
      let shouldScan = false;
      for (const m of mutations) {
        if (m.addedNodes.length > 0) {
          shouldScan = true;
          break;
        }
      }
      if (shouldScan) {
        hideDistractionMetrics();
      }
    }
  });
  bodyObserver.observe(document.body, { childList: true, subtree: true });

  // 5. Interval Backup (Safety net for slow loading elements)
  setInterval(() => {
    if (currentSettings.hideCommentsShareInfo) {
      hideDistractionMetrics();
    }
  }, 2000);
};

// Run initialization
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}
