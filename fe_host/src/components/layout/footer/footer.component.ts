import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';

import { SettingLayout } from '../../../models';
import { AuthService, SettingService, SidebarService } from '../../../services';

@Component({
  selector: 'app-footer',
  imports: [CommonModule, MatIconModule],
  templateUrl: './footer.component.html',
  styleUrl: './footer.component.scss',
  standalone: true
})
export class FooterComponent implements OnInit {
  sidebarService = inject(SidebarService);
  settingService = inject(SettingService);
  authService = inject(AuthService);
  isSidebarOpen$ = this.sidebarService.getIsOpen();
  currentDateStr = '';
  settingLayout!: SettingLayout;
  orgName = '';

  ngOnInit(): void {
    this.loadCurrentDateStr();
    this.loadSettingLayout();
    const loginInfo = this.authService.getLoginInfo();
    if (loginInfo?.resource) {
      this.orgName = loginInfo.resource.resourceName || 'NGV GROUP';
    } else {
      this.orgName = '';
    }
  }

  loadCurrentDateStr() {
    const now = new Date();
    const day = now.getDate().toString().padStart(2, '0');
    const month = (now.getMonth() + 1).toString().padStart(2, '0');
    const year = now.getFullYear();
    this.currentDateStr = `${day}/${month}/${year}`;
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

  get supportPhone(): string {
    return this.settingLayout.supportPhone || '0123456789';
  }

  get supportEmail(): string {
    return this.settingLayout.supportEmail || 'support@domain.com';
  }

  get footer(): string{
    return this.settingLayout.footer || this.orgName;
  }
  get isFullFooter(): boolean | string{
    return this.settingLayout.isFullFooter === '1';
  }

}

