import React, { useState, useEffect, useRef } from 'react';
import { Bell, X, ArrowUpRight, Loader2, AlertCircle } from 'lucide-react';

export interface UpdateItem {
  id: string;
  title: string;
  description: string;
  date: string;
  category: string;
  categoryColor?: string;
  imageUrl?: string;
  videoUrl?: string;
  link?: string;
}

export interface ThemeConfig {
  primary?: string;
  background?: string;
  cardBackground?: string;
  text?: string;
  textMuted?: string;
  border?: string;
}

export type LayoutType = 'drawer-right' | 'drawer-left' | 'modal' | 'popover';

export interface DynamicDailyUpdatesProps {
  apiUrl?: string;
  apiHeaders?: Record<string, string>;
  updates?: UpdateItem[];
  title?: string;
  storageKey?: string;
  layout?: LayoutType;
  theme?: ThemeConfig;
  renderTrigger?: (onClick: () => void, hasUnread: boolean) => React.ReactNode;
  renderCategory?: (category: string, update: UpdateItem) => React.ReactNode;
  isOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}

const DEFAULT_THEME: Required<ThemeConfig> = {
  primary: '#000000',
  background: '#ffffff',
  cardBackground: '#f5f5f5',
  text: '#000000',
  textMuted: '#666666',
  border: '#e5e5e5',
};

export const PRESET_THEMES: Record<'midnight' | 'cyberpunk' | 'nord' | 'tokyo' | 'mono', ThemeConfig> = {
  midnight: {
    primary: '#6366f1',
    background: '#090d16',
    cardBackground: '#111726',
    text: '#f8fafc',
    textMuted: '#94a3b8',
    border: '#1e293b'
  },
  cyberpunk: {
    primary: '#f43f5e',
    background: '#0c0a0f',
    cardBackground: '#16121e',
    text: '#00f5ff',
    textMuted: '#e0aaff',
    border: 'rgba(244, 63, 94, 0.3)'
  },
  nord: {
    primary: '#2e3440',
    background: '#eceff4',
    cardBackground: '#e5e9f0',
    text: '#2e3440',
    textMuted: '#4c566a',
    border: '#d8dee9'
  },
  tokyo: {
    primary: '#ff007f',
    background: '#1a1b26',
    cardBackground: '#16161e',
    text: '#a9b1d6',
    textMuted: '#787c99',
    border: '#383e5a'
  },
  mono: {
    primary: '#000000',
    background: '#ffffff',
    cardBackground: '#f5f5f5',
    text: '#000000',
    textMuted: '#666666',
    border: '#e5e5e5'
  }
};

const SolarCalendarIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" {...props}>
    <path fill="currentColor" d="M7.75 2.5a.75.75 0 0 0-1.5 0v1.58c-1.44.115-2.384.397-3.078 1.092c-.695.694-.977 1.639-1.093 3.078h19.842c-.116-1.44-.398-2.384-1.093-3.078c-.694-.695-1.639-.977-3.078-1.093V2.5a.75.75 0 0 0-1.5 0v1.513C15.585 4 14.839 4 14 4h-4c-.839 0-1.585 0-2.25.013z"/>
    <path fill="currentColor" fillRule="evenodd" d="M2 12c0-.839 0-1.585.013-2.25h19.974C22 10.415 22 11.161 22 12v2c0 3.771 0 5.657-1.172 6.828S17.771 22 14 22h-4c-3.771 0-5.657 0-6.828-1.172S2 17.771 2 14zm15 2a1 1 0 1 0 0-2a1 1 0 0 0 0 2m0 4a1 1 0 1 0 0-2a1 1 0 0 0 0 2m-4-5a1 1 0 1 1-2 0a1 1 0 0 1 2 0m0 4a1 1 0 1 1-2 0a1 1 0 0 1 2 0m-6-3a1 1 0 1 0 0-2a1 1 0 0 0 0 2m0 4a1 1 0 1 0 0-2a1 1 0 0 0 0 2" clipRule="evenodd"/>
  </svg>
);

export const DynamicDailyUpdates: React.FC<DynamicDailyUpdatesProps> = ({
  apiUrl,
  apiHeaders = {},
  updates: staticUpdates,
  title = "Updates & Changelog",
  storageKey = "app_last_viewed_update",
  layout = "drawer-right",
  theme = {},
  renderTrigger,
  renderCategory,
  isOpen: controlledIsOpen,
  onOpenChange
}) => {
  const [internalIsOpen, setInternalIsOpen] = useState<boolean>(false);
  const [fetchedUpdates, setFetchedUpdates] = useState<UpdateItem[]>([]);
  const [hasUnread, setHasUnread] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  
  const isControlled = controlledIsOpen !== undefined;
  const isOpen = isControlled ? controlledIsOpen : internalIsOpen;

  const activeUpdates = staticUpdates || fetchedUpdates;

  const mergedTheme = { ...DEFAULT_THEME, ...theme };
  const cssVariables = {
    '--up-primary': mergedTheme.primary,
    '--up-bg': mergedTheme.background,
    '--up-card': mergedTheme.cardBackground,
    '--up-text': mergedTheme.text,
    '--up-text-muted': mergedTheme.textMuted,
    '--up-border': mergedTheme.border,
  } as React.CSSProperties;

  useEffect(() => {
    if (staticUpdates) return;
    if (!apiUrl) return;

    const fetchUpdates = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const response = await fetch(apiUrl, { headers: apiHeaders });
        if (!response.ok) throw new Error(`Failed to fetch updates: ${response.statusText}`);
        
        const data: UpdateItem[] = await response.json();
        setFetchedUpdates(data);
      } catch (err: any) {
        setError(err.message || 'Something went wrong fetching updates.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchUpdates();
  }, [apiUrl, staticUpdates]);

  useEffect(() => {
    const latestUpdateId = activeUpdates[0]?.id || '';
    if (latestUpdateId) {
      const lastViewed = localStorage.getItem(storageKey);
      if (lastViewed !== latestUpdateId) {
        setHasUnread(true);
      } else {
        setHasUnread(false);
      }
    }
  }, [activeUpdates, storageKey]);

  useEffect(() => {
    if (layout !== 'popover' || !isOpen) return;

    const handleOutsideClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        closeWidget();
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [layout, isOpen]);

  const openWidget = () => {
    if (isControlled) {
      onOpenChange?.(true);
    } else {
      setInternalIsOpen(true);
    }

    const latestUpdateId = activeUpdates[0]?.id || '';
    if (latestUpdateId) {
      localStorage.setItem(storageKey, latestUpdateId);
      setHasUnread(false);
    }
  };

  const closeWidget = () => {
    if (isControlled) {
      onOpenChange?.(false);
    } else {
      setInternalIsOpen(false);
    }
  };

  const toggleWidget = () => {
    if (isOpen) {
      closeWidget();
    } else {
      openWidget();
    }
  };

  const getLayoutClasses = () => {
    switch (layout) {
      case 'drawer-left':
        return `fixed top-0 left-0 h-full w-full sm:w-[400px] border-r shadow-2xl z-50 transform transition-transform duration-300 ease-out ${isOpen ? 'translate-x-0' : '-translate-x-full'}`;
      case 'modal':
        return `fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[90%] max-w-[500px] max-h-[85vh] rounded-2xl border shadow-2xl z-50 transition-all duration-300 ${isOpen ? 'opacity-100 scale-100 pointer-events-auto' : 'opacity-0 scale-95 pointer-events-none'}`;
      case 'popover':
        return `absolute right-0 mt-3 w-[360px] max-h-[500px] rounded-xl border shadow-xl z-50 transition-all duration-200 ${isOpen ? 'opacity-100 translate-y-0 pointer-events-auto' : 'opacity-0 -translate-y-2 pointer-events-none'}`;
      case 'drawer-right':
      default:
        return `fixed top-0 right-0 h-full w-full sm:w-[400px] border-l shadow-2xl z-50 transform transition-transform duration-300 ease-out ${isOpen ? 'translate-x-0' : 'translate-x-full'}`;
    }
  };

  const renderBadge = (category: string, categoryColor?: string) => {
    const isFix = category.toLowerCase() === 'fix';
    const isFeature = category.toLowerCase() === 'feature';
    
    let dotStyle: React.CSSProperties = {};
    let dotClass = 'bg-[var(--up-primary)]';

    if (categoryColor) {
      dotStyle = { backgroundColor: categoryColor };
      dotClass = '';
    } else if (isFix) {
      dotClass = 'bg-amber-500';
    } else if (isFeature) {
      dotClass = 'bg-emerald-500';
    }

    return (
      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider bg-[var(--up-primary)]/10 text-[var(--up-primary)] border border-[var(--up-primary)]/15">
        <span className={`w-1.5 h-1.5 rounded-full ${dotClass}`} style={dotStyle} />
        {category}
      </span>
    );
  };

  return (
    <div 
      ref={containerRef}
      style={cssVariables} 
      className="relative text-[var(--up-text)]"
    >
      {renderTrigger ? (
        renderTrigger(toggleWidget, hasUnread)
      ) : (
        <button
          onClick={toggleWidget}
          aria-label="View changelog updates"
          className="relative p-2.5 text-[var(--up-text-muted)] hover:text-[var(--up-text)] transition-colors rounded-full focus:outline-none focus:ring-2 focus:ring-[var(--up-primary)]"
        >
          <Bell className="w-5 h-5" />
          {hasUnread && (
            <span className="absolute top-2.5 right-2.5 flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[var(--up-primary)] opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-[var(--up-primary)]"></span>
            </span>
          )}
        </button>
      )}

      {layout !== 'popover' && (
        <div
          onClick={closeWidget}
          className={`fixed inset-0 bg-black/50 backdrop-blur-xs z-40 transition-opacity duration-300 ${isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}
        />
      )}

      <div 
        className={`${getLayoutClasses()} flex flex-col bg-[var(--up-bg)] border-[var(--up-border)] overflow-hidden`}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--up-border)] bg-[var(--up-bg)] sticky top-0 z-10">
          <div className="flex items-center gap-2.5">
            <h2 className="text-base font-bold tracking-tight text-[var(--up-text)]">{title}</h2>
            {!isLoading && !error && activeUpdates.length > 0 && (
              <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-[var(--up-primary)]/10 text-[var(--up-primary)] border border-[var(--up-primary)]/20">
                {activeUpdates.length}
              </span>
            )}
          </div>
          <button 
            onClick={closeWidget} 
            className="p-1.5 text-[var(--up-text-muted)] hover:text-[var(--up-text)] rounded-lg hover:bg-[var(--up-card)]/50 transition-colors focus:outline-none"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-[var(--up-bg)]">
          {isLoading && (
            <div className="flex flex-col items-center justify-center h-48 text-[var(--up-text-muted)] gap-2">
              <Loader2 className="w-7 h-7 animate-spin text-[var(--up-primary)]" />
              <p className="text-xs">Fetching updates...</p>
            </div>
          )}

          {error && (
            <div className="flex flex-col items-center justify-center h-48 text-[var(--up-text-muted)] p-4 text-center gap-2 border border-[var(--up-border)] rounded-xl bg-[var(--up-card)]/30">
              <AlertCircle className="w-6 h-6 text-red-400" />
              <p className="text-xs font-semibold">{error}</p>
            </div>
          )}

          {!isLoading && !error && activeUpdates.length === 0 && (
            <div className="flex flex-col items-center justify-center h-48 text-[var(--up-text-muted)] p-6 text-center border border-dashed border-[var(--up-border)] rounded-xl">
              <Bell className="w-6 h-6 text-[var(--up-text-muted)]/50 mb-2" />
              <p className="text-xs font-medium">All caught up! No recent updates.</p>
            </div>
          )}

          {!isLoading && !error && activeUpdates.map((update) => (
            <div 
              key={update.id} 
              className="p-4 rounded-xl bg-[var(--up-card)] border border-[var(--up-border)] hover:border-[var(--up-primary)]/30 transition-all duration-300 group"
            >
              <div className="flex items-center justify-between gap-2 mb-2.5">
                {renderCategory 
                   ? renderCategory(update.category, update) 
                   : renderBadge(update.category, update.categoryColor)}
                <span className="flex items-center gap-1 text-[10px] text-[var(--up-text-muted)] font-semibold uppercase tracking-wider">
                  <SolarCalendarIcon className="w-3.5 h-3.5 opacity-60" />
                  {update.date}
                </span>
              </div>
              <h3 className="text-sm font-bold leading-snug text-[var(--up-text)] group-hover:text-[var(--up-primary)] transition-colors duration-300">{update.title}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[var(--up-text-muted)]">{update.description}</p>
              {update.imageUrl && (
                <div className="mt-3 overflow-hidden rounded-lg border border-[var(--up-border)] bg-[var(--up-bg)]/50">
                  <img src={update.imageUrl} alt={update.title} className="w-full h-auto object-cover max-h-[200px] block" />
                </div>
              )}
              {update.videoUrl && (
                <div className="mt-3 overflow-hidden rounded-lg border border-[var(--up-border)] bg-[var(--up-bg)]/50">
                  <video src={update.videoUrl} controls className="w-full max-h-[200px] object-cover block" />
                </div>
              )}
              {update.link && (
                <a 
                  href={update.link} 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="inline-flex items-center gap-1 mt-3 text-xs font-bold text-[var(--up-primary)] hover:underline"
                >
                  Learn more <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
