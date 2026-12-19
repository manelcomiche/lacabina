"use client";

import { useRef, type HTMLAttributes, type KeyboardEvent, type Ref } from "react";

// Tabs in the WAI-ARIA pattern (automatic activation): a tablist with one tab stop (the open tab),
// arrow keys, Home and End to move between tabs, and panels labelled by their tab. The DOM ids
// come from a prefix: the tab `<prefix>-tab-<id>` and its panel `<prefix>-panel-<id>`.

const tabId = (prefix: string, id: string) => `${prefix}-tab-${id}`;
const panelId = (prefix: string, id: string) => `${prefix}-panel-${id}`;

/** Where each key moves the focus (and the selection), from the tab at index `i` of `n`. */
function target(key: string, i: number, n: number): number | null {
  const to = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: n - 1 }[key];
  return to === undefined ? null : (to + n) % n;
}

type TabsProps<K extends string> = {
  /** Accessible name of the tab list. */
  label: string;
  /** The tabs in order: id and visible label. */
  tabs: readonly (readonly [K, string])[];
  selected: K;
  onSelect: (id: K) => void;
  idPrefix: string;
  /** Id of the one panel that shows every tab's content, when there is a single panel; by default each tab has its own. */
  panel?: string;
  /** Classes added to `tabs`. */
  className?: string;
  ref?: Ref<HTMLDivElement>;
};

export function Tabs<K extends string>({ label, tabs, selected, onSelect, idPrefix, panel, className, ref }: TabsProps<K>) {
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const i = buttons.current.indexOf(e.target as HTMLButtonElement);
    const to = i < 0 ? null : target(e.key, i, tabs.length);
    if (to === null) return;
    e.preventDefault();
    onSelect(tabs[to][0]);
    buttons.current[to]?.focus();
  };
  return (
    <div ref={ref} className={className ? `tabs ${className}` : "tabs"} role="tablist" aria-label={label} onKeyDown={onKeyDown}>
      {tabs.map(([id, text], i) => {
        const open = id === selected;
        return (
          <button
            key={id}
            ref={(el) => {
              buttons.current[i] = el;
            }}
            type="button"
            id={tabId(idPrefix, id)}
            role="tab"
            aria-selected={open}
            // Only the open tab points at its panel: the other panels may not be in the page.
            aria-controls={open ? (panel ?? panelId(idPrefix, id)) : undefined}
            tabIndex={open ? 0 : -1}
            onClick={() => onSelect(id)}
            // Lets a style reserve the width of the bold label, so the tabs do not shift (passport).
            data-label={text}
          >
            {text}
          </button>
        );
      })}
    </div>
  );
}

type TabPanelProps = {
  idPrefix: string;
  /** The tab that labels the panel. */
  tab: string;
  /** The panel's id, when one panel serves every tab (the `panel` of Tabs). */
  id?: string;
} & Omit<HTMLAttributes<HTMLDivElement>, "id" | "role">;

export function TabPanel({ idPrefix, tab, id, ...props }: TabPanelProps) {
  return <div role="tabpanel" id={id ?? panelId(idPrefix, tab)} aria-labelledby={tabId(idPrefix, tab)} {...props} />;
}
