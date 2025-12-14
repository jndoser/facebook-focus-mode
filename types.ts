export interface DistractionSettings {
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

export type ToggleKey = keyof DistractionSettings;

export interface MessagePayload {
    type: 'UPDATE_SETTINGS';
    settings: DistractionSettings;
}