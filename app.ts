import { badgeStore } from './store/index';

App({
  globalData: { badge: 0 },
  // 和 custom-tab-bar 订阅的是同一个 store，可以通过 getApp().badgeStore.setBadge(n) 设置角标
  badgeStore,
  onLaunch() {
    badgeStore.subscribe((badge) => {
      (this as any).globalData.badge = badge;
    });
  },
});
