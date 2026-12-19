"use client";

import { createContext, useContext } from "react";

// What the shell (shell/AppShell.tsx) shares with the pages: a way to open the flight briefing.
// It lives outside shell/ so a page can use it without importing the shell itself.
type ShellState = { openBriefing: () => void };

export const ShellCtx = createContext<ShellState>({ openBriefing: () => {} });

export const useShell = () => useContext(ShellCtx);
