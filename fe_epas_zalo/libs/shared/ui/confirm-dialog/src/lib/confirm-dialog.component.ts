import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { ButtonFlexComponent } from 'button-flex';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'lib-confirm-dialog',
  templateUrl: './confirm-dialog.component.html',
  styleUrls: ['./confirm-dialog.component.scss'],
  imports: [
    CommonModule,
    ButtonFlexComponent,
    MatDialogModule
  ],
  standalone: true
})
export class ConfirmDialogComponent {
  constructor(
    private dialogRef: MatDialogRef<ConfirmDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public length: number) {
  }
  onCancel() {
    this.dialogRef.close(false)

  }

  onConfirm() {
    this.dialogRef.close(true)

  }
}
