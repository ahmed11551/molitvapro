"use client";

import { useEffect } from "react";
import { initTelegramWebApp } from "@/lib/telegram";

/**
 * Telegram Web App Initializer
 * Initializes Telegram Web App after SDK loads
 */
export function TelegramInit() {
  useEffect(() => {
    // Wait for Telegram SDK to load
    const init = () => {
      if (typeof window !== 'undefined' && window.Telegram?.WebApp) {
        initTelegramWebApp();
      } else {
        // Retry after a short delay if SDK not loaded yet
        setTimeout(init, 100);
      }
    };

    // Start initialization
    init();
  }, []);

  return null;
}

