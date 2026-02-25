import { Common } from '@/interfaces/common.interface';
import { CrmInfCusService } from '@/services/crm-inf-cus.service';
import { HrmInfEmployeeService } from '@/services/hrm-inf-employee.service';
import { ChangeDetectorRef, Component, DestroyRef, inject, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import {
  BtnComponent,
  ColumnsTbfeConfig,
  DataDialog,
  TbFeComponent,
  TbfeConfig,
  ToastService,
} from '@epas/core';
import { finalize } from 'rxjs';

@Component({
  selector: 'txn-code-popup',
  imports: [FormsModule, ReactiveFormsModule, BtnComponent, TbFeComponent],
  templateUrl: './selected-popup.component.html',
  styleUrls: [],
  standalone: true,
})
export class SelectedPopupComponent implements OnInit {
  public dialogData = inject(MAT_DIALOG_DATA) as DataDialog<any>;
  private readonly hrmService = inject(HrmInfEmployeeService);
  private readonly crmService = inject(CrmInfCusService);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly destroyRef = inject(DestroyRef);

  private readonly ts = inject(ToastService);
  public dialogRef = inject(MatDialogRef<SelectedPopupComponent>);

  data = this.dialogData.data.value ?? '';

  isLoading = true;
  pageSize = 10;
  totalItems = 0;
  currentPage = 0;
  dataTable: Common[] = [];
  title: string = 'Chọn người giao dịch';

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
    { key: 'address', label: 'Địa chỉ' },
  ];

  ngOnInit(): void {
    this.getList();
  }

  choseParent(event: any) {
    this.dialogRef.close(event);
  }

  closeModal() {
    this.dialogRef.close();
  }

  private getList() {
    this.isLoading = true;
    const params = {
      page: this.currentPage,
      size: this.pageSize,
    };
    if (this.data === 'EMPL') {
      this.hrmService
        .getList(params)
        .pipe(
          finalize(() => {
            this.isLoading = false;
            this.cdr.detectChanges();
          }),
          takeUntilDestroyed(this.destroyRef),
        )
        .subscribe({
          next: (res) => {
            this.dataTable = res.data.content;
            this.totalItems = res.data.totalElements;
          },
          error: () => {
            this.dataTable = [];
            this.totalItems = 0;
          },
        });
    } else if (this.data === 'CUST') {
      this.crmService
        .getList(params)
        .pipe(
          finalize(() => {
            this.isLoading = false;
            this.cdr.detectChanges();
          }),
          takeUntilDestroyed(this.destroyRef),
        )
        .subscribe({
          next: (res) => {
            this.dataTable = res.data.content;
            this.totalItems = res.data.totalElements;
          },
          error: () => {
            this.dataTable = [];
            this.totalItems = 0;
          },
        });
    } else {
      this.dataTable = [];
      this.totalItems = 0;
    }
  }
}
