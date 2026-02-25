import { inject } from '@angular/core';
import { AppConfigService } from '../services/app-config.service';

/**
 * APP_INITIALIZER function để load app config khi app khởi động
 * Chạy TRƯỚC registerDynamicRemoteRoutes để đảm bảo config đã sẵn sàng
 */
export async function initializeAppConfig(): Promise<void> {
  const appConfigService = inject(AppConfigService);

  try {
    await appConfigService.loadAppConfig();
  } catch (error) {
    console.error('Failed to initialize app config:', error);
    // App vẫn khởi động với default config
  }
}
