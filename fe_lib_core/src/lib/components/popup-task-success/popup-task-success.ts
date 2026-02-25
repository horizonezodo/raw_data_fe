import { CommonModule } from "@angular/common";
import { Component, inject } from "@angular/core";
import {
  MAT_DIALOG_DATA,
  MatDialogModule,
  MatDialogRef,
} from "@angular/material/dialog";
import { BtnComponent } from "../btn/btn.component";
import { Router } from "@angular/router";

@Component({
  selector: "lib-popup-task-success",
  imports: [CommonModule, MatDialogModule, BtnComponent],
  templateUrl: "./popup-task-success.html",
})
export class PopupTaskSuccess {
  private readonly data = inject<any>(MAT_DIALOG_DATA);
  private readonly router = inject(Router);
  dialogRef = inject(MatDialogRef<PopupTaskSuccess>);

  title = "Tạo lệnh mới thành công";
  message = `Khởi tạo thành công lệnh: ${this.data.processInstanceCode}`;

  goToTransactionInbox() {
    this.dialogRef.close(true);
  }

  onAdd() {
    this.dialogRef.close(false);
  }
}
