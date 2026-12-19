// Launches the browser for the scripts that drive the app (Playwright, headless).
//
// By default it drives the Google Chrome installed on the machine (Playwright channel "chrome"),
// so a fresh clone needs no browser download; GitHub's Ubuntu runners have Chrome too.
// PW_CHANNEL picks another one:
//   PW_CHANNEL=chromium  Playwright's own Chromium (install it once: npx playwright install chromium)
//   PW_CHANNEL=msedge    Microsoft Edge
import { chromium } from "playwright";

// Software WebGL (SwiftShader), so the 3D scenes render on machines and runners without a GPU.
const SOFTWARE_WEBGL = ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"];

/** `webgl: false` for documents and images that have no 3D scene (PDFs, the social card). */
export function launchBrowser({ webgl = true } = {}) {
  return chromium.launch({ channel: process.env.PW_CHANNEL || "chrome", args: webgl ? SOFTWARE_WEBGL : [] });
}
