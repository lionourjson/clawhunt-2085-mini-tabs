Page({
  data: { title: '学院', hint: '学院页面占位', icon: 'book', activeTab: 3 },
  onShow(this: any) { this.getTabBar?.()?.setData({ selected: 3 }); },
});
