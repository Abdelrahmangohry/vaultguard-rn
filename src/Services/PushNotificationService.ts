import { handleIncomingDeepLink } from './NavigationService';

export interface PushPayload {
  id: string;
  title: string;
  body: string;
  deepLink?: string;
}

type NotificationListener = (payload: PushPayload) => void;

class PushNotificationManager {
  private initialized = false;
  private listeners = new Set<NotificationListener>();

  public initialize(): void {
    if (this.initialized) {
      return;
    }
    this.initialized = true;
  }

  public teardown(): void {
    this.listeners.clear();
    this.initialized = false;
  }

  public subscribe(listener: NotificationListener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  public simulateIncomingPush(payload: PushPayload): void {
    this.listeners.forEach(listener => listener(payload));
  }

  public openNotificationDeepLink(deepLink?: string): boolean {
    if (!deepLink) {
      return false;
    }
    return handleIncomingDeepLink(deepLink) !== null;
  }
}

export const PushNotificationService = new PushNotificationManager();
