import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';

import { ToastService } from '@epas/core';
import { AuthService, UserService } from '../../../../../services';

@Component({
  selector: 'lib-profile',
  standalone: true,
  imports: [CommonModule, MatIconModule],
  templateUrl: './profile.component.html',
  styleUrl: './profile.component.scss',
})
export class ProfileComponent implements OnInit {
  userService = inject(UserService);
  authService = inject(AuthService);
  dialogRef = inject(MatDialogRef<ProfileComponent>);
  data = inject(MAT_DIALOG_DATA, { optional: true });
  toastService = inject(ToastService);

  userName = '';
  userEmail = '';
  username = '';
  orgName = '';
  userAvatarUrl: string | null = null;

  ngOnInit(): void {
    // Lấy thông tin user
    this.userService.userProfile$.subscribe((user) => {
      if (user) {
        this.userName = this.userService.getFullName() || '';
        this.userEmail = this.userService.getEmail() || '';
        this.username = this.userService.getUsername() || '';
      }
    });

    // Load user info nếu chưa có trong cache
    this.userService.getCurrentUser().subscribe();

    // Lấy org name từ LoginInfo
    const loginInfo = this.authService.getLoginInfo();
    if (loginInfo?.resource) {
      this.orgName = loginInfo.resource.resourceName || '';
    }
  }

  getAvatarInitials(): string {
    if (!this.userName) return 'U';
    const names = this.userName.trim().split(' ');
    if (names.length >= 2) {
      return (names[0][0] + names.at(-1)?.at(0)).toUpperCase();
    }
    return this.userName[0].toUpperCase();
  }

  openEditProfileModal(): void {
    this.toastService.showWarning('Chức năng đang phát triển');
  }

  openChangePasswordModal(): void {
    this.toastService.showWarning('Chức năng đang phát triển');
  }

  closeDialog(): void {
    this.dialogRef.close();
  }
}
