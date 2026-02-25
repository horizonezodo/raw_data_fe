import { CoaAccRes } from '@/interfaces/coa-acc.interface';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { CoaAccService } from '@/services/coa-acc.service';
import { Component, inject, OnInit } from '@angular/core';
import {
  BtnComponent,
  ColumnsTbfeConfig,
  TbFeComponent,
  TbfeConfig,
  ToastService,
} from '@epas/core';

@Component({
  selector: 'app-choose-parent-popup',
  imports: [TbFeComponent, BtnComponent],
  templateUrl: './choose-parent-popup.component.html',
})
export class ChooseParentPopupComponent implements OnInit {
  isLoading = true;

  pageSize = 10;
  totalItems = 0;
  currentPage = 0;
  dataTable: CoaAccRes[] = [];
  public data_detail = inject(MAT_DIALOG_DATA) as {
    versionCode?: string;
    isInternal?: string;
    title?: string;
    type: string;
  };
  title: string = this.data_detail.title || 'Chọn tài khoản cấp cha';
  isInternal = this.data_detail.isInternal;
  type = this.data_detail.type;
  tbConfig: TbfeConfig = {
    select: false,
    sort: true,
    paginator: false,
    downloadExcel: false,
    viewColumn: false,
    search: true,
    stt: true,
    emitOnSortChange: false,
    selectedOne: false,
  };
  columns: ColumnsTbfeConfig[] = [
    { key: 'accCoaCode', label: 'Mã tài khoản' },
    { key: 'accCoaName', label: 'Tên tài khoản' },
  ];

  private readonly service = inject(CoaAccService);
  private readonly ts = inject(ToastService);
  public dialogRef = inject(MatDialogRef<ChooseParentPopupComponent>);

  constructor() {
    if (this.type === 'STANDARD') this.isInternal = 'TKTC';
  }

  ngOnInit(): void {
    this.service.getAllByIsInternal(this.isInternal).subscribe({
      next: (res) => {
        this.dataTable = res.data;
        this.totalItems = this.dataTable.length;
        this.isLoading = false;
      },
      error: (err) => {
        this.ts.showError(err.error.message, 'ERROR');
        this.isLoading = false;
      },
    });
  }

  choseParent(event: any) {
    this.dialogRef.close(event);
  }

  closeModal() {
    this.dialogRef.close();
  }
}
