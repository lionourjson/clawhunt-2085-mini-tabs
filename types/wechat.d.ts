declare function App(options: any): void;
declare function Page(options: any): void;
declare function Component(options: any): void;
declare function getApp<T = any>(): T;
declare function getCurrentPages(): Array<{ route?: string }>;
declare const wx: {
  switchTab(options: { url: string; success?: () => void; fail?: (error: unknown) => void }): void;
  showToast(options: { title: string; icon?: 'none' | 'success' }): void;
};
