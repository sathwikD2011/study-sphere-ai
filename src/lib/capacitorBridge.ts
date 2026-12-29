import { Capacitor } from '@capacitor/core';
import { App as CapApp } from '@capacitor/app';
import { Network } from '@capacitor/network';
import { SplashScreen } from '@capacitor/splash-screen';
import { StatusBar, Style } from '@capacitor/status-bar';

export function isNativeAndroid(): boolean {
  try {
    return Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android';
  } catch {
    return false;
  }
}

export async function initNativeAndroidChrome(): Promise<void> {
  if (!isNativeAndroid()) return;
  try {
    await StatusBar.setStyle({ style: Style.Dark });
    await StatusBar.setBackgroundColor({ color: '#0B1120' });
  } catch {
    // Non-fatal on older WebViews
  }
  try {
    await SplashScreen.hide();
  } catch {
    // Non-fatal if already hidden
  }
}

export interface NativeAndroidBridgeHandlers {
  onBack: () => boolean;
  onResume?: () => void;
  onNetworkOnline?: () => void;
}

export function bindNativeAndroidLifecycle(handlers: NativeAndroidBridgeHandlers): () => void {
  if (!isNativeAndroid()) return () => undefined;

  let disposed = false;
  const cleanups: Array<() => void> = [];

  void CapApp.addListener('backButton', ({ canGoBack }) => {
    if (disposed) return;
    const handled = handlers.onBack();
    if (handled) return;
    if (canGoBack && window.history.length > 1) {
      window.history.back();
      return;
    }
    void CapApp.exitApp();
  }).then((sub) => {
    if (disposed) {
      void sub.remove();
    } else {
      cleanups.push(() => {
        void sub.remove();
      });
    }
  });

  if (handlers.onResume) {
    void CapApp.addListener('appStateChange', ({ isActive }) => {
      if (!disposed && isActive) {
        handlers.onResume?.();
      }
    }).then((sub) => {
      if (disposed) {
        void sub.remove();
      } else {
        cleanups.push(() => {
          void sub.remove();
        });
      }
    });
  }

  if (handlers.onNetworkOnline) {
    void Network.addListener('networkStatusChange', (status) => {
      if (!disposed && status.connected) {
        handlers.onNetworkOnline?.();
      }
    }).then((sub) => {
      if (disposed) {
        void sub.remove();
      } else {
        cleanups.push(() => {
          void sub.remove();
        });
      }
    });
  }

  return () => {
    disposed = true;
    for (const fn of cleanups) {
      try {
        fn();
      } catch {
        // Ignore cleanup errors
      }
    }
  };
}
