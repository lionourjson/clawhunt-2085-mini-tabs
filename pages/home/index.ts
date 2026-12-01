Page({
  data: { title: '首页', hint: '连接空间 · 发现资源', icon: 'home', activeTab: 0 },
  onShow(this: any) { this.getTabBar?.()?.setData({ selected: 0 }); },
});
