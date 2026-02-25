import { Component, inject, Input } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { CommonModule } from '@angular/common';
import { FormFieldComponent } from '@epas/core';

@Component({
  selector: 'app-client-secret',
  imports: [CommonModule, MatIconModule, MatButtonModule, FormFieldComponent],
  templateUrl: './client-secret.component.html',
  styleUrls: ['./client-secret.component.scss'],
})
export class ClientSecretComponent {
  private readonly snackBar = inject(MatSnackBar);

  @Input() clientSecret!: string;
  isPasswordVisible = false;

  togglePasswordVisibility() {
    this.isPasswordVisible = !this.isPasswordVisible;
  }

  copyToClipboard(secret: string) {
    navigator.clipboard.writeText(secret).then(() => {
      this.snackBar.open('Sao chép thành công!', 'Đóng', { duration: 2000 });
    });
  }
}
