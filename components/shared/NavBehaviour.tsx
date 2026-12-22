"use client";

import { useEffect } from "react";

/**
 * The phone menu: opens and closes the sheet the navigation already renders, locks the page
 * behind it, keeps Tab inside it, and closes on Escape, on a link, or when the window grows past
 * the phone breakpoint. Nothing here builds markup, so the links exist without scripts.
 */
export default function NavBehaviour() {
  useEffect(() => {
    const sheet = document.getElementById("orp-sheet");
    const button = document.querySelector<HTMLButtonElement>("nav .orp-mb");
    if (!sheet || !button) return;

    let lastFocus: HTMLElement | null = null;
    const isOpen = () => sheet.classList.contains("on");

    function openSheet(): void {
      lastFocus = document.activeElement as HTMLElement | null;
      sheet!.classList.add("on");
      document.documentElement.classList.add("orp-sh-lock");
      button!.setAttribute("aria-expanded", "true");
      window.setTimeout(() => sheet!.querySelector<HTMLElement>(".orp-sh-x")?.focus(), 30);
    }

    function closeSheet(): void {
      sheet!.classList.remove("on");
      document.documentElement.classList.remove("orp-sh-lock");
      button!.setAttribute("aria-expanded", "false");
      lastFocus?.focus();
    }

    const onButton = () => (isOpen() ? closeSheet() : openSheet());
    const onClose = () => closeSheet();
    const onSheetClick = (event: Event) => {
      if ((event.target as Element | null)?.closest("a")) closeSheet();
    };
    const onSheetKey = (event: KeyboardEvent) => {
      if (event.key !== "Tab") return;
      const focusable = Array.from(sheet!.querySelectorAll<HTMLElement>("button,a[href]")).filter((el) => el.offsetParent !== null);
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    };
    const onDocumentKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && isOpen()) closeSheet();
    };

    const wide = window.matchMedia("(min-width:760px)");
    const onWide = (event: MediaQueryListEvent) => {
      if (event.matches && isOpen()) closeSheet();
    };

    /* Remember an explicit language-switch choice so the root page honours it. */
    const onLangChoice = (event: Event) => {
      const choice = (event.currentTarget as HTMLElement).dataset.localeChoice;
      try {
        if (choice) window.localStorage.setItem("orpita-locale", choice);
      } catch {}
    };
    const langLink = document.querySelector<HTMLElement>("nav .orp-lang");
    langLink?.addEventListener("click", onLangChoice);

    button.addEventListener("click", onButton);
    sheet.querySelector(".orp-sh-x")?.addEventListener("click", onClose);
    sheet.addEventListener("click", onSheetClick);
    sheet.addEventListener("keydown", onSheetKey);
    document.addEventListener("keydown", onDocumentKey);
    wide.addEventListener("change", onWide);

    return () => {
      langLink?.removeEventListener("click", onLangChoice);
      button.removeEventListener("click", onButton);
      sheet.querySelector(".orp-sh-x")?.removeEventListener("click", onClose);
      sheet.removeEventListener("click", onSheetClick);
      sheet.removeEventListener("keydown", onSheetKey);
      document.removeEventListener("keydown", onDocumentKey);
      wide.removeEventListener("change", onWide);
      document.documentElement.classList.remove("orp-sh-lock");
    };
  }, []);

  return null;
}
