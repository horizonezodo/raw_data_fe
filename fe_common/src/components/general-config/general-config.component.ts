import { Component, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';

import { DisplayInfoComponent } from './display-info/display-info.component';
import { CaptchaConfigComponent } from './captcha-config/captcha-config.component';
import { SecurityConfigComponent } from './security-config/security-config.component';
import { FavoritesCountComponent } from './favorites-count/favorites-count.component';
import { HomepageInfoComponent } from './homepage-info/homepage-info.component';
import { BtnComponent, TabFlexComponent, TabItem, TitleFlexComponent } from '@epas/core';

@Component({
  selector: 'app-general-config',
  imports: [
    CommonModule,
    TitleFlexComponent,
    TabFlexComponent,
    DisplayInfoComponent,
    CaptchaConfigComponent,
    SecurityConfigComponent,
    FavoritesCountComponent,
    HomepageInfoComponent,
    BtnComponent,
  ],
  templateUrl: './general-config.component.html',
  styleUrl: './general-config.component.scss',
  standalone: true
})
export class GeneralConfigComponent {
  @ViewChild('displayInfoTab') displayInfoTab?: DisplayInfoComponent;
  @ViewChild('captchaConfigTab') captchaConfigTab?: CaptchaConfigComponent;
  @ViewChild('securityConfigTab') securityConfigTab?: SecurityConfigComponent;
  @ViewChild('favoritesCountTab') favoritesCountTab?: FavoritesCountComponent;
  @ViewChild('homepageInfoCountTab')
  homepageInfoCountTab?: HomepageInfoComponent;
  title = 'Thông tin tham số';
  subTitle = 'Cấu hình chung';
  selectedTab = 0;

  tabs: TabItem[] = [
    { id: 0, label: 'Thông tin xuất hiện' },
    { id: 1, label: 'Cấu hình Captcha' },
    { id: 2, label: 'Bảo mật' },
    { id: 3, label: 'Số lượng yêu thích' },
    { id: 4, label: 'Thông tin trang chủ' },
  ];

  handleTabChange(tabId: number): void {
    this.selectedTab = tabId;
  }

  get activeTab() {
    switch (this.selectedTab) {
      case 0:
        return this.displayInfoTab;
      case 1:
        return this.captchaConfigTab;
      case 2:
        return this.securityConfigTab;
      case 3:
        return this.favoritesCountTab;
      case 4:
        return this.homepageInfoCountTab;
      default:
        return undefined;
    }
  }

  onSubmit(): void {
    if (this.activeTab) {
      this.activeTab.onSave();
    } else {
      console.error('No active tab!');
    }
  }
}
