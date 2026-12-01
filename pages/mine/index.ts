Page({
  data: { title: '我的', hint: '个人空间', icon: 'user', activeTab: 4 },
  onShow(this: any) { this.getTabBar?.()?.setData({ selected: 4 }); },
});
