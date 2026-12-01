import { badgeStore } from '../store/index';
import { formatBadge, indexForRoute, TABS } from './model';

Component({
  data: {
    selected: 0,
    badgeText: '',
    tabs: TABS.map((tab) => ({ ...tab })),
  },
  lifetimes: {
    attached(this: any) {
      this.unsubscribeBadge = badgeStore.subscribe((badge) => {
        this.setData({ badgeText: formatBadge(badge) });
      });
      this.syncSelected();
    },
    detached(this: any) {
      this.unsubscribeBadge?.();
    },
  },
  pageLifetimes: {
    show(this: any) {
      this.syncSelected();
    },
  },
  methods: {
    syncSelected(this: any) {
      const pages = getCurrentPages();
      this.setData({ selected: indexForRoute(pages[pages.length - 1]?.route) });
    },
    handleTap(this: any, event: { currentTarget: { dataset: { index: string } } }) {
      const index = Number(event.currentTarget.dataset.index);
      const tab = TABS[index];
      if (!tab || index === this.data.selected) return;
      wx.switchTab({ url: `/${tab.route}` });
    },
  },
});
