# react-inapp-updates

An elite, highly customizable in-app updates and changelog widget for React. Driven by your own backend API, custom headers, or static JSON data logs directly.

Features include multiple display layouts (Slide Drawers, Center Dialog Modal, Anchor Popovers) and dynamic custom themes.

---

## Installation

```bash
npm install react-inapp-updates
```

Ensure peer dependencies `react` and `lucide-react` are installed.

---

## Quick Start

```tsx
import { DynamicDailyUpdates } from 'react-inapp-updates';

const CUSTOM_THEME = {
  primary: '#f43f5e',       // Rose highlight
  background: '#090d16',    // Dark panel background
  cardBackground: '#111726',// Update card background
  text: '#f8fafc',          // Header text
  textMuted: '#94a3b8',     // Body description text
  border: '#1e293b',        // Subtle panel borders
};

function Navbar() {
  return (
    <nav className="flex items-center justify-between p-4 bg-slate-900 border-b border-slate-800">
      <div className="text-lg font-bold text-white">Console</div>
      
      <DynamicDailyUpdates 
        apiUrl="/api/changelog"
        layout="popover" // Options: drawer-right, drawer-left, modal, popover
        theme={CUSTOM_THEME}
        title="Changelog"
      />
    </nav>
  );
}
```

---

## API Options Reference

| Property | Type | Default | Description |
|---|---|---|---|
| `apiUrl` | `string` | `undefined` | The API endpoint to fetch updates from. |
| `apiHeaders` | `Record<string, string>` | `{}` | Optional headers to pass to fetch. |
| `updates` | `UpdateItem[]` | `undefined` | Static array of updates. Setting this overrides `apiUrl` fetches. |
| `title` | `string` | `"Updates & Changelog"` | The panel title header. |
| `storageKey` | `string` | `"app_last_viewed_update"` | The `localStorage` key used to check the latest read update. |
| `layout` | `'drawer-right' \| 'drawer-left' \| 'modal' \| 'popover'` | `'drawer-right'` | The visual display configuration format. |
| `theme` | `ThemeConfig` | `DEFAULT_THEME` | Style overrides for colors and custom variables. |
| `renderTrigger` | `(onClick, hasUnread) => ReactNode` | `undefined` | Render function to customize the trigger element. |
| `renderCategory` | `(category, update) => ReactNode` | `undefined` | Render function to customize the category icon/badge area. |
| `isOpen` | `boolean` | `undefined` | Programmatic control of the open/close state. |
| `onOpenChange` | `(open: boolean) => void` | `undefined` | Callback fired when open state changes. |

### Custom Category Icons Example

You can completely replace the category dots with your own React components or icons (e.g. from `lucide-react` or custom SVGs):

```tsx
import { Sparkles, HelpCircle } from 'lucide-react';

<DynamicDailyUpdates 
  updates={updates}
  renderCategory={(category, update) => {
    if (category === 'feature') {
      return (
        <span className="flex items-center gap-1 text-[10px] font-bold text-amber-500">
          <Sparkles className="w-3 h-3" /> New Release
        </span>
      );
    }
    return <span className="text-slate-500">{category}</span>;
  }}
/>
```

### Theme Configuration (`ThemeConfig`)

```typescript
interface ThemeConfig {
  primary?: string;       // Accent links, indicators & highlight colors
  background?: string;    // Main container/panel background
  cardBackground?: string;// Announcement card items background
  text?: string;          // Headings and title texts
  textMuted?: string;     // Date stamps & descriptive bodies
  border?: string;        // Divider lines & borders
}
```

---

## Static Updates Format (`UpdateItem`)

```typescript
export interface UpdateItem {
  id: string; // Unique database ID or stringified timestamp
  title: string; // Brief update title
  description: string; // Main body description
  date: string; // Release date string (e.g. YYYY-MM-DD)
  category: string; // Feature, Fix, Announcement, etc.
  categoryColor?: string; // Optional custom category dot color (e.g. #3b82f6)
  imageUrl?: string; // Optional image attachment URL
  videoUrl?: string; // Optional video attachment URL
  link?: string; // Optional external page link
}
```
