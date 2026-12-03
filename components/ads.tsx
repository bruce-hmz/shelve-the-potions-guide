"use client";

import { useEffect, useRef } from "react";

declare global {
  interface Window {
    atOptions?: Record<string, unknown>;
  }
}

const NATIVE_BANNER_ID = "ffb1612828a6ef9e472347d222b2234b";
const NATIVE_BANNER_SRC = `https://bauval.org/21/${NATIVE_BANNER_ID}`;
const BOX_300_KEY = "40b567db94ddef4e11917de9995cac8d";
const BOX_300_SRC = `https://bauval.org/22/${BOX_300_KEY}`;
const AD_UNFILLED_ATTRIBUTE = "data-ad-unfilled";
const AD_LOAD_TIMEOUT_MS = 8000;
const AD_RENDER_TIMEOUT_MS = 1500;

function scriptFailureRemembered(failureKey: string) {
  try {
    return sessionStorage.getItem(failureKey) === "1";
  } catch {
    return false;
  }
}

function rememberScriptFailure(failureKey: string) {
  try {
    sessionStorage.setItem(failureKey, "1");
  } catch (error) {
    console.warn(`Failed to remember ad script failure in sessionStorage for key "${failureKey}"`, error);
  }
}

function mountAd(host: HTMLDivElement, script: HTMLScriptElement, config?: HTMLScriptElement) {
  const slot = host.closest(".ad-slot");
  const failureKey = `ad-script-failed:${script.src}`;
  const resetSlot = () => slot?.removeAttribute(AD_UNFILLED_ATTRIBUTE);

  if (scriptFailureRemembered(failureKey)) {
    slot?.setAttribute(AD_UNFILLED_ATTRIBUTE, "");
    return resetSlot;
  }

  let timeoutId: number;
  const observer = new MutationObserver(stopIfRendered);

  function stopWatching() {
    window.clearTimeout(timeoutId);
    observer.disconnect();
    script.removeEventListener("load", scriptLoaded);
    script.removeEventListener("error", scriptFailed);
  }

  function tearDown() {
    stopWatching();
    script.remove();
    config?.remove();
  }

  function stopIfRendered() {
    if (!host.querySelector("*:not(script)")) return false;
    stopWatching();
    return true;
  }

  function collapseIfEmpty() {
    if (stopIfRendered()) return;
    slot?.setAttribute(AD_UNFILLED_ATTRIBUTE, "");
    tearDown();
  }

  function scriptLoaded() {
    if (stopIfRendered()) return;
    window.clearTimeout(timeoutId);
    timeoutId = window.setTimeout(collapseIfEmpty, AD_RENDER_TIMEOUT_MS);
  }

  function scriptFailed() {
    slot?.setAttribute(AD_UNFILLED_ATTRIBUTE, "");
    rememberScriptFailure(failureKey);
    tearDown();
  }

  script.addEventListener("load", scriptLoaded);
  script.addEventListener("error", scriptFailed);
  observer.observe(host, { childList: true, subtree: true });
  if (config) host.append(config, script);
  else host.appendChild(script);
  timeoutId = window.setTimeout(collapseIfEmpty, AD_LOAD_TIMEOUT_MS);
  stopIfRendered();

  return () => {
    tearDown();
    resetSlot();
  };
}

/**
 * Native banner. The invoke.js script scans for #container-{id} when it runs,
 * so it is injected client-side after the div exists on each mount without a
 * remembered failure. The static export serves each route as its own HTML document
 * but React client-side navigation replaces the div without re-running
 * scripts from the previous document.
 */
export function AdNativeBanner() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = ref.current;
    if (!host) return;

    const script = document.createElement("script");
    script.async = true;
    script.setAttribute("fetchpriority", "high");
    script.dataset.cfasync = "false";
    script.src = NATIVE_BANNER_SRC;

    return mountAd(host, script);
  }, []);

  return <div ref={ref} id={`container-${NATIVE_BANNER_ID}`} className="ad-native" />;
}

/**
 * 300x250 iframe banner. invoke.js reads the global `atOptions` when it loads,
 * so the config script must precede it inside the same container; both are
 * created via createElement (not dangerouslySetInnerHTML) so they also execute
 * after client-side navigation.
 */
export function AdBox300() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = ref.current;
    if (!host) return;

    const config = document.createElement("script");
    config.text = [
      "atOptions = {",
      "  'key' : '" + BOX_300_KEY + "',",
      "  'format' : 'iframe',",
      "  'height' : 250,",
      "  'width' : 300,",
      "  'params' : {}",
      "};",
    ].join("\n");

    const script = document.createElement("script");
    script.async = true;
    script.dataset.cfasync = "false";
    script.src = BOX_300_SRC;

    const cleanupAd = mountAd(host, script, config);

    return () => {
      cleanupAd();
      host.replaceChildren();
      delete window.atOptions;
    };
  }, []);

  return (
    <div ref={ref} className="ad-box300" style={{ width: 300, height: 250 }} />
  );
}
