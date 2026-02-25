import { Injectable } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { ErrorsDialogComponent } from 'errors-dialog';
import { MODAL_SIZE } from 'regex';
import { ErrorsDialog } from '@mfe/service-common';

@Injectable({
  providedIn: 'root',
})
export class ErrorsCustomService {
  constructor(private dialog: MatDialog) {}

  openDialog(data: ErrorsDialog) {
    const sizeModal = MODAL_SIZE.XS;
    const dialogRef = this.dialog.open(ErrorsDialogComponent, {
      width: sizeModal.width,
      height: sizeModal.height,
      data: data,
    });
    dialogRef.afterClosed().subscribe({
      next: (res) => {
        if (res) {
          console.log(res);
        }
      },
    });
  }
}
