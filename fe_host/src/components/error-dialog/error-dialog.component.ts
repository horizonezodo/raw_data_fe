import { Component, inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { ToastrService } from 'ngx-toastr';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';

import { BtnComponent } from '@epas/core';

@Component({
  selector: 'lib-error-dialog',
  imports: [CommonModule, BtnComponent, MatDialogModule, MatIconModule],
  templateUrl: './error-dialog.component.html',
  styleUrl: './error-dialog.component.scss',
})
export class ErrorDialogComponent {
  private readonly data = inject(MAT_DIALOG_DATA);
  private readonly dialogRef = inject(MatDialogRef<ErrorDialogComponent>);
  private readonly toast = inject(ToastrService);

  title = this.data.title || 'Thông báo';
  requestId = this.data.requestId || '';
  content: string | string[] = this.data.content || '';

  isArray(value: any): value is string[] {
    return Array.isArray(value);
  }

  closeModel(ok: boolean) {
    this.dialogRef.close(ok);
  }

  copyRequestId() {
    if (this.requestId) {
      navigator.clipboard.writeText(this.requestId);
      this.toast.success('Đã copy mã tra cứu!');
    }
  }
}
