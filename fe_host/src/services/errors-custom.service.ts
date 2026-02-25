import { inject, Injectable } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';

import { ErrorDialogComponent } from '../components/error-dialog/error-dialog.component';
import { ErrorDialog } from '../models';

@Injectable({
  providedIn: 'root',
})
export class ErrorsCustomService {
  private readonly dialog = inject(MatDialog);

  openDialog(data: ErrorDialog) {
    const dialogRef = this.dialog.open(ErrorDialogComponent, {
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
