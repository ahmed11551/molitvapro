/**
 * Telegram Web App utilities
 * For integration with Telegram Mini Apps
 */

export interface TelegramUser {
  id: number;
  first_name: string;
  last_name?: string;
  username?: string;
  language_code?: string;
  is_premium?: boolean;
  photo_url?: string;
}

export interface TelegramWebApp {
  initData: string;
  initDataUnsafe: {
    user?: TelegramUser;
    auth_date: number;
    hash: string;
  };
  version: string;
  platform: string;
  colorScheme: 'light' | 'dark';
  themeParams: {
    bg_color?: string;
    text_color?: string;
    hint_color?: string;
    link_color?: string;
    button_color?: string;
    button_text_color?: string;
  };
  isExpanded: boolean;
  viewportHeight: number;
  viewportStableHeight: number;
  headerColor: string;
  backgroundColor: string;
  BackButton: {
    isVisible: boolean;
    onClick: (callback: () => void) => void;
    offClick: (callback: () => void) => void;
    show: () => void;
    hide: () => void;
  };
  MainButton: {
    text: string;
    color: string;
    textColor: string;
    isVisible: boolean;
    isActive: boolean;
    isProgressVisible: boolean;
    setText: (text: string) => void;
    onClick: (callback: () => void) => void;
    offClick: (callback: () => void) => void;
    show: () => void;
    hide: () => void;
    enable: () => void;
    disable: () => void;
    showProgress: (leaveActive?: boolean) => void;
    hideProgress: () => void;
    setParams: (params: {
      text?: string;
      color?: string;
      text_color?: string;
      is_active?: boolean;
      is_visible?: boolean;
    }) => void;
  };
  HapticFeedback: {
    impactOccurred: (style: 'light' | 'medium' | 'heavy' | 'rigid' | 'soft') => void;
    notificationOccurred: (type: 'error' | 'success' | 'warning') => void;
    selectionChanged: () => void;
  };
  ready: () => void;
  expand: () => void;
  close: () => void;
  sendData: (data: string) => void;
  openLink: (url: string, options?: { try_instant_view?: boolean }) => void;
  openTelegramLink: (url: string) => void;
  openInvoice: (url: string, callback?: (status: string) => void) => void;
  showPopup: (params: {
    title?: string;
    message: string;
    buttons?: Array<{
      id?: string;
      type?: 'default' | 'ok' | 'close' | 'cancel' | 'destructive';
      text: string;
    }>;
  }, callback?: (id: string) => void) => void;
  showAlert: (message: string, callback?: () => void) => void;
  showConfirm: (message: string, callback?: (confirmed: boolean) => void) => void;
  showScanQrPopup: (params: {
    text?: string;
  }, callback?: (data: string) => void) => void;
  closeScanQrPopup: () => void;
  readTextFromClipboard: (callback?: (text: string) => void) => void;
  requestWriteAccess: (callback?: (granted: boolean) => void) => void;
  requestContact: (callback?: (granted: boolean) => void) => void;
}

declare global {
  interface Window {
    Telegram?: {
      WebApp: TelegramWebApp;
    };
  }
}

/**
 * Check if the app is running in Telegram
 */
export function isTelegramWebApp(): boolean {
  if (typeof window === 'undefined') return false;
  return typeof window.Telegram !== 'undefined' && 
         typeof window.Telegram.WebApp !== 'undefined';
}

/**
 * Get Telegram Web App instance
 */
export function getTelegramWebApp(): TelegramWebApp | null {
  if (!isTelegramWebApp()) return null;
  return window.Telegram!.WebApp;
}

/**
 * Get Telegram user data
 */
export function getTelegramUser(): TelegramUser | null {
  const webApp = getTelegramWebApp();
  if (!webApp) return null;
  return webApp.initDataUnsafe.user || null;
}

/**
 * Initialize Telegram Web App
 */
export function initTelegramWebApp(): void {
  const webApp = getTelegramWebApp();
  if (!webApp) return;

  // Expand the app to full height
  webApp.expand();
  
  // Set theme colors
  if (webApp.themeParams.bg_color) {
    document.documentElement.style.setProperty(
      '--telegram-bg-color',
      webApp.themeParams.bg_color
    );
  }
  
  if (webApp.themeParams.text_color) {
    document.documentElement.style.setProperty(
      '--telegram-text-color',
      webApp.themeParams.text_color
    );
  }

  // Notify Telegram that the app is ready
  webApp.ready();
}

/**
 * Send data to Telegram bot
 */
export function sendDataToBot(data: Record<string, any>): void {
  const webApp = getTelegramWebApp();
  if (!webApp) return;
  webApp.sendData(JSON.stringify(data));
}

/**
 * Show Telegram alert
 */
export function showTelegramAlert(message: string, callback?: () => void): void {
  const webApp = getTelegramWebApp();
  if (!webApp) {
    alert(message);
    if (callback) callback();
    return;
  }
  webApp.showAlert(message, callback);
}

/**
 * Show Telegram confirm dialog
 */
export function showTelegramConfirm(
  message: string,
  callback?: (confirmed: boolean) => void
): void {
  const webApp = getTelegramWebApp();
  if (!webApp) {
    const confirmed = confirm(message);
    if (callback) callback(confirmed);
    return;
  }
  webApp.showConfirm(message, callback);
}

