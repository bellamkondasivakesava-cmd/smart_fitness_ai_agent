import React, { useState, useEffect } from 'react';
import { 
  Dumbbell, 
  LayoutDashboard, 
  BrainCircuit, 
  MessageSquare, 
  History, 
  BarChart3, 
  Sun, 
  Moon, 
  Menu, 
  X
} from 'lucide-react';

interface LayoutProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ activeTab, setActiveTab, children }) => {
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    return localStorage.getItem('theme') === 'dark' || 
      (!('theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches);
  });
  
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [darkMode]);

  const navItems = [
    { id: 'dashboard', name: 'Dashboard', icon: LayoutDashboard },
    { id: 'predict', name: 'Exercise Predictor', icon: BrainCircuit },
    { id: 'coach', name: 'AI Fitness Coach', icon: MessageSquare },
    { id: 'history', name: 'Workout Logs', icon: History },
    { id: 'analytics', name: 'Analytics', icon: BarChart3 },
  ];

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-zinc-50 text-zinc-950 dark:bg-zinc-950 dark:text-zinc-50">
      
      {/* Mobile Top Bar */}
      <header className="md:hidden flex items-center justify-between px-4 py-3 bg-white dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800 shadow-sm z-30">
        <div className="flex items-center gap-2">
          <div className="bg-brand-500 text-white p-2 rounded-xl">
            <Dumbbell className="h-5 w-5" />
          </div>
          <span className="font-extrabold text-lg tracking-tight bg-gradient-to-r from-emerald-500 to-green-600 bg-clip-text text-transparent">FlexPulse AI</span>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={() => setDarkMode(!darkMode)}
            className="p-2 rounded-xl bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:text-brand-500"
            aria-label="Toggle Theme"
          >
            {darkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </button>
          <button 
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-xl bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400"
            aria-label="Toggle Menu"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </header>

      {/* Sidebar - Desktop & Mobile */}
      <aside className={`
        fixed inset-y-0 left-0 transform md:relative md:translate-x-0 transition-transform duration-300 ease-in-out
        w-64 bg-white dark:bg-zinc-900 border-r border-zinc-200 dark:border-zinc-800 flex flex-col z-40
        ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        {/* Sidebar Header */}
        <div className="hidden md:flex items-center gap-2.5 px-6 py-6 border-b border-zinc-100 dark:border-zinc-800">
          <div className="bg-brand-500 text-white p-2.5 rounded-xl shadow-md shadow-brand-500/20">
            <Dumbbell className="h-6 w-6 animate-pulse-slow" />
          </div>
          <div>
            <h1 className="font-black text-xl tracking-tight text-gradient">FlexPulse AI</h1>
            <p className="text-[10px] uppercase tracking-wider text-zinc-400 dark:text-zinc-500 font-bold mt-0.5">Exercise Classification</p>
          </div>
        </div>

        {/* Sidebar Navigation */}
        <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`
                  w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-sm transition-all duration-150
                  ${isActive 
                    ? 'bg-gradient-to-r from-emerald-500 to-green-600 text-white shadow-sm' 
                    : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800/50 hover:text-zinc-900 dark:hover:text-zinc-200'}
                `}
              >
                <Icon className={`h-5 w-5 ${isActive ? 'scale-110' : ''}`} />
                {item.name}
              </button>
            );
          })}
        </nav>

        {/* Sidebar Footer */}
        <div className="p-4 border-t border-zinc-100 dark:border-zinc-800 space-y-4">
          {/* Dark Mode toggle - Desktop Only */}
          <button 
            onClick={() => setDarkMode(!darkMode)}
            className="hidden md:flex w-full items-center justify-between px-4 py-3 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200/50 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors duration-150"
          >
            <span className="text-sm font-semibold">Theme</span>
            {darkMode ? (
              <div className="flex items-center gap-1.5 text-yellow-500 font-semibold text-xs">
                <Sun className="h-4 w-4" /> Light Mode
              </div>
            ) : (
              <div className="flex items-center gap-1.5 text-indigo-500 font-semibold text-xs">
                <Moon className="h-4 w-4" /> Dark Mode
              </div>
            )}
          </button>
          
          {/* System status */}
          <div className="flex items-center gap-2.5 px-2">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span className="text-xs text-zinc-400 dark:text-zinc-500 font-medium">Models Live in Memory</span>
          </div>
        </div>
      </aside>

      {/* Mobile Menu Backdrop */}
      {mobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/40 backdrop-blur-sm z-30 md:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 overflow-y-auto max-h-screen">
        <div className="flex-1 px-4 py-6 md:p-8 max-w-7xl w-full mx-auto space-y-6">
          {children}
        </div>
      </main>

    </div>
  );
};
export default Layout;
