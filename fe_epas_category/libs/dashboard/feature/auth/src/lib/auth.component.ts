import { Component, OnInit } from '@angular/core';
import { SettingLayout, SettingService } from 'admin/data-access';

@Component({
  selector: 'lib-auth',
  templateUrl: './auth.component.html',
  styleUrls: ['./auth.component.scss'],
})
export class AuthComponent implements OnInit {
  settingLayout: SettingLayout;

  constructor(private settingService: SettingService) {}
  ngOnInit(): void {
    this.loadSettingLayout();
  }

  loadSettingLayout() {
    this.settingService.getLayoutSettingWithCache().subscribe({
      next: (res) => {
        this.settingLayout = res;
      },
      error: (error) => {
        console.log('Không lấy được dữ liệu layout setting', error);
      },
    });
  }

  get systemName(): string {
    return (
      this.settingLayout.systemName ||
      'HỆ THỐNG TỰ ĐỘNG HÓA <br/> QUY TRÌNH DOANH NGHIỆP'
    );
  }

  get supportPhone(): string {
    return this.settingLayout.supportPhone || '0123456789';
  }

  get supportEmail(): string {
    return this.settingLayout.supportEmail || 'support@domain.com';
  }
}
