import { Component, inject, OnInit } from '@angular/core';
import {
  BtnComponent,
  ColumnsTbfeConfig,
  TbFeComponent,
  TbfeConfig,
  ToastService,
} from '@epas/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatDialogRef } from '@angular/material/dialog';
import { CommonService } from '@/services/common.service';
import { Common } from '@/interfaces/common.interface';

@Component({
  selector: 'entry-type-code-popup',
  imports: [FormsModule, ReactiveFormsModule, BtnComponent, TbFeComponent],
  templateUrl: './entry-type-code-popup.component.html',
  styleUrls: [],
  standalone: true,
})
export class EntryTypeCodePopupComponent implements OnInit {
  isLoading = true;
  pageSize = 10;
  totalItems = 0;
  currentPage = 0;
  dataTable: Common[] = [];
  title: string = 'Chọn loại phát sinh';
  parentCode = 'FAC';

  tbConfig: TbfeConfig = {
    select: false,
    sort: true,
    paginator: true,
    downloadExcel: true,
    viewColumn: true,
    search: true,
    stt: true,
    emitOnSortChange: false,
    selectedOne: false,
  };
  columns: ColumnsTbfeConfig[] = [
    { key: 'commonCode', label: 'Mã loại phát sinh' },
    { key: 'commonName', label: 'Tên loại phát sinh' },
  ];

  private readonly commonService = inject(CommonService);
  private readonly ts = inject(ToastService);
  public dialogRef = inject(MatDialogRef<EntryTypeCodePopupComponent>);

  ngOnInit(): void {
    this.loadEntryTypeName('CM078');
  }

  choseParent(event: any) {
    this.dialogRef.close(event);
  }

  closeModal() {
    this.dialogRef.close();
  }

  private loadEntryTypeName(typeCode: string) {
    this.commonService.getAll(typeCode, this.parentCode).subscribe({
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
}
