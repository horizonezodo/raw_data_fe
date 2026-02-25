import {Component, Input} from '@angular/core';
import {MatSnackBar} from "@angular/material/snack-bar";


@Component({
  selector: 'lib-client-secret',
  templateUrl: './client-secret.component.html',
  styleUrls: ['./client-secret.component.scss'],
})
export class ClientSecretComponent {
  @Input() clientSecret: string;
  isPasswordVisible: boolean = false;

  constructor(private snackBar: MatSnackBar) {
  }

  togglePasswordVisibility() {
    this.isPasswordVisible = !this.isPasswordVisible;
  }

  copyToClipboard(secret: string) {
    navigator.clipboard.writeText(secret).then(() => {
      this.snackBar.open('Sao chép thành công!', 'Đóng', {duration: 2000});
    });
  }
}
