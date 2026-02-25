import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { ErrorsDialog } from '@mfe/service-common';
import { ButtonFlexComponent } from 'button-flex';

@Component({
  selector: 'lib-errors-dialog',
  standalone: true,
  imports: [CommonModule, ButtonFlexComponent, MatDialogModule],
  templateUrl: './errors-dialog.component.html',
  styleUrls: ['./errors-dialog.component.scss'],
})
export class ErrorsDialogComponent {
  constructor(@Inject(MAT_DIALOG_DATA) public data: ErrorsDialog) {}
}
