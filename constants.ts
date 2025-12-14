import { DistractionSettings } from './types';

export const SETTINGS_KEYS = {
  STORAGE_KEY: 'fb_focus_mode_settings_v1',
};

export const DEFAULT_SETTINGS: DistractionSettings = {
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