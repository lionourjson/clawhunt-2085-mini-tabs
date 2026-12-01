import { badgeStore } from './store';

App({
  globalData: { badge: 0 },
  onLaunch() {
    badgeStore.subscribe((badge) => {
      (this as any).globalData.badge = badge;
    });
  },
});
