import { CoaAccRes } from '@/interfaces/coa-acc.interface';
import { CoaAccService } from '@/services/coa-acc.service';
import { Component, inject, OnInit } from '@angular/core';
import { MatDialogRef } from '@angular/material/dialog';
import {
  BtnComponent,
  ColumnsTbfeConfig,
  TbFeComponent,
  TbfeConfig,
  ToastService,
} from '@epas/core';
@Component({
  selector: 'app-specified-account',
  imports: [TbFeComponent, BtnComponent],
  templateUrl: './specified-account.component.html',
})
export class SpecifiedAccountComponent implements OnInit {
  isLoading = true;
  pageSize = 10;
  totalItems = 0;
  currentPage = 0;
  dataTable: CoaAccRes[] = [];
  title: string = 'Danh sách tài khoản quy định';

  tbConfig: TbfeConfig = {
    select: false,
    sort: true,
    paginator: true,
    downloadExcel: false,
    viewColumn: true,
    search: true,
    stt: true,
    emitOnSortChange: false,
    selectedOne: false,
  };
  columns: ColumnsTbfeConfig[] = [
    { key: 'accCoaCode', label: 'Mã tài khoản quy định' },
    { key: 'accCoaName', label: 'Tên tài khoản quy định' },
    { key: 'coaVersionCode', label: 'Phiên bản kế toán đồ' },
  ];

  private readonly service = inject(CoaAccService);
  private readonly ts = inject(ToastService);
  public dialogRef = inject(MatDialogRef<SpecifiedAccountComponent>);

  ngOnInit(): void {
    this.service.getAll().subscribe({
      next: (res) => {
        this.dataTable = res.data.filter((a) => a.accLevel === 1);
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
