import { Component, inject, OnInit } from '@angular/core';
import {
  BtnComponent,
  ColumnsTbfeConfig,
  TbFeComponent,
  TbfeConfig,
  ToastService,
} from '@epas/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { HrmInfEmployeeService } from '@/services/hrm-inf-employee.service';
import { HrmInfEmployee } from '@/interfaces/hrm-inf-employee.interface';
import { CrmInfCustService } from '@/services/crm-inf-cust.service';

@Component({
  selector: 'txn-code-popup',
  imports: [FormsModule, ReactiveFormsModule, BtnComponent, TbFeComponent],
  templateUrl: './txn-code-popup.component.html',
  styleUrls: [],
  standalone: true,
})
export class TxnCodePopupComponent implements OnInit {
  private readonly matDialogData = inject(MAT_DIALOG_DATA);
  private readonly ts = inject(ToastService);
  public dialogRef = inject(MatDialogRef<TxnCodePopupComponent>);
  private readonly custService = inject(CrmInfCustService);
  private readonly hrmInfEmployeeService = inject(HrmInfEmployeeService);
  isLoading = true;
  pageSize = 10;
  totalItems = 0;
  currentPage = 0;
  dataTable: HrmInfEmployee[] = [];
  title: string = 'Chọn loại phát sinh';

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
    { key: 'code', label: 'Mã người giao dịch' },
    { key: 'name', label: 'Tên người giao dịch' },
    { key: 'identificationId', label: 'Số CCCD' },
    { key: 'currentAddress', label: 'Địa chỉ' },
  ];

  ngOnInit(): void {
    this.loadListEmployee();
  }

  choseParent(event: any) {
    this.dialogRef.close(event);
  }

  closeModal() {
    this.dialogRef.close();
  }

  private loadListEmployee() {
    const params: any = {
      keyword: '',
      page: 0,
      size: 10,
    };

    const selected = this.matDialogData.value;

    if (selected === 'EMPL') {
      this.hrmInfEmployeeService.getAll(params).subscribe({
        next: (res: any) => {
          this.dataTable = res.data.content;
          this.totalItems = this.dataTable.length;
          this.isLoading = false;
        },
        error: () => {
          this.ts.showError('Lấy danh sách thất bại!');
        },
      });
    }
    else {
      this.custService.getAll(params).subscribe({
        next: (res: any) => {
          this.dataTable = res.data.content;
          this.totalItems = this.dataTable.length;
          this.isLoading = false;
        },
        error: () => {
          this.ts.showError('Lấy danh sách thất bại!');
        },
      });
    }
  }

}
