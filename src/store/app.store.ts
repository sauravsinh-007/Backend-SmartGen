import { create } from 'zustand';

interface AppStore {
  theme: 'dark' | 'light';
  isOnline: boolean;
  activeTab: string;

  setTheme: (theme: 'dark' | 'light') => void;
  setOnline: (online: boolean) => void;
  setActiveTab: (tab: string) => void;
}

export const useAppStore = create<AppStore>((set) => ({
  theme: 'dark',
  isOnline: true,
  activeTab: 'dashboard',

  setTheme: (theme) => set({ theme }),
  setOnline: (isOnline) => set({ isOnline }),
  setActiveTab: (activeTab) => set({ activeTab }),
}));
