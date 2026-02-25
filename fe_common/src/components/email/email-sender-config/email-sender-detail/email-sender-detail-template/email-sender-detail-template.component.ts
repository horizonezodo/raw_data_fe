import { CommonModule } from '@angular/common';
import { Component, EventEmitter, inject, Input, Output } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';

import { EmailTemplateModelComponent } from './modal/email-template-model.component';
import {
  BtnComponent,
  ColumnsTbbeConfig,
  MODAL_SIZE,
  SearchFilter,
  TbBeComponent,
  TbbeConfig,
  TitleFlexComponent,
  ToastService,
} from '@epas/core';
import { EmailTemplateModel } from '@/interfaces/email-template.interface';

@Component({
  selector: 'app-email-sender-detail-template',
  imports: [ReactiveFormsModule, CommonModule, TitleFlexComponent, BtnComponent, TbBeComponent],
  templateUrl: './email-sender-detail-template.component.html',
  styleUrl: './email-sender-detail-template.component.scss',
})
export class EmailSenderDetailTemplateComponent {
  @Input() data: EmailTemplateModel[] = [];
  @Input() isView!: boolean;
  @Input() isEdit!: boolean;
  @Input() isAdd!: boolean;
  @Input() formGroup!: FormGroup;
  @Output() dataChange = new EventEmitter<EmailTemplateModel[]>();
  private readonly dialog = inject(MatDialog);
  private readonly dialogRef = inject(MatDialogRef<EmailSenderDetailTemplateComponent>);
  private readonly toastService = inject(ToastService);

  title = 'Danh sách template mail';
  selectedItems: EmailTemplateModel[] = [];
  // pagination and search
  pageSize = 10;
  currentPage = 0;
  searchFilter: SearchFilter = {
    filter: '',
    pageable: {
      page: this.currentPage,
      size: this.pageSize,
    },
  };

  tbConfig: TbbeConfig = {
    select: true,
    sort: true,
    paginator: true,
    downloadExcel: false,
    viewColumn: false,
    search: false,
    stt: false,
    emitOnSortChange: false,
    showHeader: true,
  };

  columns: ColumnsTbbeConfig[] = [
    { key: 'mailTemplateCode', label: 'Mã code mail' },
    { key: 'mailTemplateName', label: 'Tên cấu hình mail', width: '250px' },
  ];

  openModal() {
    const dialogRef = this.dialog.open(EmailTemplateModelComponent, {
      data: {
        formData: this.formGroup,
        dataSelected: this.data,
      },
      ...MODAL_SIZE.LARGE,
    });
    dialogRef.afterClosed().subscribe({
      next: (res) => {
        if (res) {
          this.data = [...this.data, ...res];
          this.formGroup.patchValue({
            templateIds: this.data
              .map((item) => item.id)
              .filter((id): id is number => id !== undefined),
          });
          this.dataChange.emit(this.data);
        }
      },
    });
  }

  onAdd() {
    this.openModal();
  }

  // onDelete(items: EmailTemplateModel[]): void {
  //   if (!items?.length) return;
  //   this.data = this.data.filter(
  //     (e) => !items.some((i) => i.mailTemplateCode === e.mailTemplateCode)
  //   );
  //   this.formGroup.patchValue({
  //     templateIds: this.data
  //       .map((i) => i.id)
  //       .filter((id): id is number => id !== undefined),
  //   });
  // }

  onDeleteSelected(): void {
    if (!this.selectedItems.length) {
      this.toastService.showWarning('Vui lòng chọn ít nhất một template để xóa');
      return;
    }
    this.data = this.data.filter(
      (e) => !this.selectedItems.some((i) => i.mailTemplateCode === e.mailTemplateCode),
    );
    this.formGroup.patchValue({
      templateIds: this.data.map((i) => i.id).filter((id): id is number => id !== undefined),
    });
    this.dataChange.emit(this.data);
    this.selectedItems = [];
  }

  onSelect(items: EmailTemplateModel[]): void {
    if (!items?.length) return;
    const nonDup = items.filter(
      (item) => !this.selectedItems.some((s) => s.mailTemplateCode === item.mailTemplateCode),
    );
    if (!nonDup.length) return;
    this.selectedItems = [...this.selectedItems, ...nonDup];
  }
  closeModal(ok: boolean): void {
    this.dialogRef.close(ok);
  }
}
