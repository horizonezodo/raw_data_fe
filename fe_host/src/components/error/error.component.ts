import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-error',
  standalone: true,
  imports: [CommonModule, MatIconModule],
  templateUrl: './error.component.html',
  styleUrl: './error.component.scss',
})
export class ErrorComponent implements OnInit, OnDestroy {
  router = inject(Router);
  route = inject(ActivatedRoute);

  errorCode = '404';
  errorTitle = 'Trang không tìm thấy';
  errorDescription = '';
  iconName = 'travel_explore';
  themeClass = 'theme-404';
  primaryActionLabel = 'Về trang chủ';
  secondaryActionLabel = 'Quay lại';
  isOffline = typeof navigator === 'undefined' ? false : !navigator.onLine;
  missingPath: string | null = null;
  private readonly onlineHandler = () => (this.isOffline = false);
  private readonly offlineHandler = () => (this.isOffline = true);

  ngOnInit(): void {
    // listen network status
    if (typeof globalThis !== 'undefined') {
      globalThis.addEventListener('online', this.onlineHandler);
      globalThis.addEventListener('offline', this.offlineHandler);
    }
    // Lấy error code từ route data hoặc params nếu có
    const code =
      (this.route.snapshot.data && (this.route.snapshot.data['code'] as string)) ||
      this.route.snapshot.paramMap.get('code');
    if (code) {
      this.errorCode = code;
      this.setErrorContent(code);
    }
    this.missingPath = this.resolveMissingPath();
  }

  ngOnDestroy(): void {
    if (typeof globalThis !== 'undefined') {
      globalThis.removeEventListener('online', this.onlineHandler);
      globalThis.removeEventListener('offline', this.offlineHandler);
    }
  }

  private setErrorContent(code: string): void {
    switch (code) {
      case '404':
        this.errorTitle = 'Trang không tìm thấy';
        this.errorDescription = '';
        this.iconName = 'travel_explore';
        this.themeClass = 'theme-404';
        this.primaryActionLabel = 'Trang chủ';
        this.secondaryActionLabel = 'Quay lại';
        break;
      case '403':
        this.errorTitle = 'Không có quyền truy cập';
        this.errorDescription = 'Vui lòng liên hệ quản trị viên nếu bạn nghĩ đây là lỗi.';
        this.iconName = 'lock';
        this.themeClass = 'theme-403';
        this.primaryActionLabel = 'Trang chủ';
        this.secondaryActionLabel = 'Quay lại';
        break;
      case '500':
        this.errorTitle = 'Lỗi máy chủ';
        this.errorDescription = 'Vui lòng thử lại sau hoặc liên hệ bộ phận hỗ trợ kỹ thuật.';
        this.iconName = 'bug_report';
        this.themeClass = 'theme-500';
        this.primaryActionLabel = 'Trang chủ';
        this.secondaryActionLabel = 'Quay lại';
        break;
      case '502':
        this.errorTitle = 'Bad Gateway';
        this.errorDescription =
          'Có thể máy chủ đang quá tải hoặc đang được bảo trì. Vui lòng thử lại sau vài phút.';
        this.iconName = 'cloud_off';
        this.themeClass = 'theme-502';
        this.primaryActionLabel = 'Trang chủ';
        this.secondaryActionLabel = 'Quay lại';
        break;
      default:
        this.errorTitle = 'Đã xảy ra lỗi';
        this.errorDescription = 'Vui lòng thử lại sau.';
        this.iconName = 'error_outline';
        this.themeClass = 'theme-default';
        this.primaryActionLabel = 'Trang chủ';
        this.secondaryActionLabel = 'Quay lại';
    }
  }

  private resolveMissingPath(): string | null {
    const navigationState = this.router.currentNavigation()?.extras?.state as
      | Record<string, unknown>
      | undefined;
    if (navigationState && typeof navigationState['missingPath'] === 'string') {
      return navigationState['missingPath'];
    }

    const fromQuery = this.route.snapshot.queryParamMap.get('path');
    if (fromQuery) {
      return fromQuery;
    }

    if (this.route.routeConfig?.path === '**') {
      if (typeof globalThis !== 'undefined') {
        return globalThis.location.pathname + globalThis.location.search;
      }
      return this.router.routerState.snapshot.url;
    }

    return null;
  }

  onPrimary(): void {
    this.goHome();
  }

  onSecondary(): void {
    this.goBack();
  }

  requestAccess(): void {
    // Placeholder: điều hướng tới trang yêu cầu quyền hoặc mở dialog
    this.router.navigate(['/']);
  }

  goHome(): void {
    this.router.navigate(['/']);
  }

  goBack(): void {
    globalThis.history.back();
  }
}
