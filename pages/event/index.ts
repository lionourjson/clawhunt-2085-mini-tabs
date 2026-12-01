Page({
  data: { title: '活动', hint: '活动页面占位', icon: 'calendar', activeTab: 2 },
  onShow(this: any) { this.getTabBar?.()?.setData({ selected: 2 }); },
});
