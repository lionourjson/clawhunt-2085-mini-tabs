export const TABS = [
  { key: 'home', label: '首页', route: 'pages/home/index' },
  { key: 'resource', label: '商机', route: 'pages/resource/index' },
  { key: 'event', label: '活动', route: 'pages/event/index' },
  { key: 'academy', label: '学院', route: 'pages/academy/index' },
  { key: 'mine', label: '我的', route: 'pages/mine/index' },
] as const;

export type TabIndex = 0 | 1 | 2 | 3 | 4;

export function indexForRoute(route?: string): TabIndex {
  const index = TABS.findIndex((tab) => tab.route === route);
  return (index < 0 ? 0 : index) as TabIndex;
}

export function formatBadge(value: number): string {
  if (!Number.isFinite(value) || value < 1) return '';
  return value > 99 ? '99+' : String(Math.floor(value));
}
