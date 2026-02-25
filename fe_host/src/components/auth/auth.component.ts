import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { AsyncPipe, CommonModule } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { SettingLayout } from '../../models';
import { SettingService } from '../../services';
import { TransformImagePipe } from '@epas/core';

@Component({
  selector: 'app-auth',
  imports: [CommonModule, RouterOutlet, MatIconModule, AsyncPipe, TransformImagePipe],
  templateUrl: './auth.component.html',
  styleUrl: './auth.component.scss',
})
export class AuthComponent implements OnInit {
  settingService = inject(SettingService);
  settingLayout: SettingLayout = {
    systemName: '',
    supportPhone: '',
    supportEmail: '',
    urlLogoLogin: '',
  };
  cdr = inject(ChangeDetectorRef);

  ngOnInit(): void {
    // Luôn làm mới cache layout settings khi vào màn hình auth
    this.settingService.reset();
    this.loadSettingLayout();
  }

  loadSettingLayout() {
    this.settingService.getAppConfigWithCache().subscribe({
      next: (res) => {
        this.settingLayout = res;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.log('Không lấy được dữ liệu layout setting', error);
      },
    });
  }

  get systemName(): string {
    return this.settingLayout.systemName || 'HỆ THỐNG TỰ ĐỘNG HÓA <br/> QUY TRÌNH DOANH NGHIỆP';
  }

  get systemNameText(): string {
    return 'HỆ THỐNG TỰ ĐỘNG HÓA QUY TRÌNH DOANH NGHIỆP';
  }

  get supportPhone(): string {
    return this.settingLayout.supportPhone || '0123456789';
  }

  get supportEmail(): string {
    return this.settingLayout.supportEmail || 'support@domain.com';
  }

  get urlLogoLogin(): string {
    return this.settingLayout.urlLogoLogin || '/images/ngv-logo.png';
  }
}
