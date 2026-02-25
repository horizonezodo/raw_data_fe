import { Component, inject } from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";
import {
  MAT_DIALOG_DATA,
  MatDialogModule,
  MatDialogRef,
} from "@angular/material/dialog";
import { BtnComponent } from "../btn/btn.component";
import { TextareaComponent } from "../textarea/textarea.component";
import {
  ConfirmDialogData,
  ConfirmDialogTextareaConfig,
  ConfirmDialogButtonConfig,
} from "../../interfaces/confirm-dialog.interface";

@Component({
  selector: "lib-confirm-dialog",
  imports: [
    CommonModule,
    MatDialogModule,
    FormsModule,
    BtnComponent,
    TextareaComponent,
  ],
  templateUrl: "./confirm-dialog.component.html",
  styleUrl: "./confirm-dialog.component.scss",
})
export class ConfirmDialogComponent {
  private readonly data = inject<ConfirmDialogData>(MAT_DIALOG_DATA);
  dialogRef = inject(MatDialogRef<ConfirmDialogComponent>);

  title: string = this.data?.title ?? "Thông báo";
  message: string | string[] =
    this.data?.message ?? "Bạn có chắc chắn muốn xóa không?";
  messageList: string[] | null = Array.isArray(this.data?.message)
    ? this.data.message
    : null;
  confirmText: string = this.data?.confirmText ?? "Xác nhận";
  cancelText: string = this.data?.cancelText ?? "Hủy";
  textareaConfig: ConfirmDialogTextareaConfig | null =
    this.data?.textarea ?? null;
  textareaValue = this.textareaConfig?.value ?? "";
  confirmButtonConfig: ConfirmDialogButtonConfig = {
    customType: "complete",
    ...this.data?.confirmButton,
  };
  cancelButtonConfig: ConfirmDialogButtonConfig = {
    customType: "cancel",
    ...this.data?.cancelButton,
  };

  isArray(value: unknown): value is string[] {
    return Array.isArray(value);
  }

  onConfirm() {
    this.closeDialog(true);
  }

  onCancel() {
    this.closeDialog(false);
  }

  get shouldRenderTextarea(): boolean {
    return !!this.textareaConfig;
  }

  get isConfirmDisabled(): boolean {
    if (!this.textareaConfig?.required) {
      return false;
    }

    return !this.textareaValue?.trim();
  }

  get confirmButtonClass(): string {
    const customClass = this.confirmButtonConfig.class ?? "";
    return customClass ? `${customClass} ml-8` : "ml-8";
  }

  private closeDialog(confirmed: boolean): void {
    if (this.shouldRenderTextarea) {
      this.dialogRef.close({
        confirmed,
        textareaValue: this.textareaValue,
      });
      return;
    }

    this.dialogRef.close(confirmed);
  }
}
