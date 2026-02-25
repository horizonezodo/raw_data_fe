import { Component, Input, Output, EventEmitter, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatMenuModule } from '@angular/material/menu';
import { MatButtonModule } from '@angular/material/button';
import { MatDividerModule } from '@angular/material/divider';
import { MatDialog } from '@angular/material/dialog';
import { ProfileComponent } from './profile/profile.component';

@Component({
  selector: 'app-user-menu',
  imports: [
    CommonModule,
    MatIconModule,
    MatTooltipModule,
    MatMenuModule,
    MatButtonModule,
    MatDividerModule,
  ],
  templateUrl: './user-menu.component.html',
  styleUrl: './user-menu.component.scss',
  standalone: true
})
export class UserMenuComponent {
  private readonly dialog = inject(MatDialog);
  @Input() userName = '';
  @Input() userEmail = '';
  @Input() userAvatarUrl: string | null = null;
  @Input() username: string | null = null;

  @Output() settingsClick = new EventEmitter<void>();
  @Output() logoutClick = new EventEmitter<void>();


  getTooltipText(): string {
    const username = this.username || this.userName || 'User';
    return `Tài khoản: ${username}`;
  }

  openProfile(): void {
    this.dialog.open(ProfileComponent, {
      width: '600px',
    });
  }

  openSettings(): void {
    this.settingsClick.emit();
  }

  logout(): void {
    this.logoutClick.emit();
  }
}
