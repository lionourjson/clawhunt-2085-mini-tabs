import { badgeStore } from './store/index';

App({
  globalData: { badge: 0 },
  onLaunch() {
    badgeStore.subscribe((badge) => {
      (this as any).globalData.badge = badge;
    });
  },
});
