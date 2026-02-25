import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { ToastService } from '@epas/core';

import { UserMenuComponent } from './user-menu/user-menu.component';
import { AuthService, SettingService, SidebarService, UserService } from '../../../services';
import { SettingLayout } from '../../../models';

@Component({
  selector: 'app-header',
  imports: [CommonModule, MatIconModule, UserMenuComponent],
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss',
  standalone: true
})
export class HeaderComponent implements OnInit {
  sidebarService = inject(SidebarService);
  authService = inject(AuthService);
  userService = inject(UserService);
  router = inject(Router);
  toast = inject(ToastService);
  settingService = inject(SettingService);

  isSidebarOpen$ = this.sidebarService.getIsOpen();

  orgName = '';
  userName = '';
  username = '';
  userEmail = '';
  userAvatarUrl: string | null = null;
  hasNotifications = false;
  settingLayout!: SettingLayout;

  ngOnInit(): void {
    this.loadSettingLayout();
    const loginInfo = this.authService.getLoginInfo();
    if (loginInfo?.resource) {
      this.orgName = loginInfo.resource.resourceName || '';
    } else {
      this.orgName = '';
    }

    // Subscribe vào userProfile$ để lấy thông tin user
    this.userService.userProfile$.subscribe((user) => {
      if (user) {
        this.userName = this.userService.getFullName() || this.userService.getUsername() || '';
        this.username = this.userService.getUsername() || '';
        this.userEmail = this.userService.getEmail() || '';
        // Có thể thêm logic để lấy avatar URL từ user profile nếu có
        // this.userAvatarUrl = user.avatar_url || null;
      }
    });

    // Load user info nếu chưa có trong cache
    this.userService.getCurrentUser().subscribe();
  }

  openSettings(): void {
    this.toast.showWarning('Chức năng đang phát triển');
  }

  logout(): void {
    this.authService.logout();
  }

  loadSettingLayout() {
    this.settingService.getAppConfigWithCache().subscribe({
      next: (res) => {
        this.settingLayout = res;
      },
      error: (error) => {
        console.log('Không lấy được dữ liệu layout setting', error);
      },
    });
  }

  get header(): string {
    return this.settingLayout.header?.toUpperCase() || this.orgName;
  }


}
