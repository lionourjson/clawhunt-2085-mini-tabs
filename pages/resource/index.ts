Page({
  data: { title: '商机', hint: '寻找值得链接的机会', icon: 'layers', activeTab: 1 },
  onShow(this: any) { this.getTabBar?.()?.setData({ selected: 1 }); },
});
