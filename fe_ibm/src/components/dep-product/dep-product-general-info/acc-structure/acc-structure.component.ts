import { AccStructure } from '@/interfaces/acc-structure.interface';
import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';

import {
  BtnComponent,
  ColumnsTbbeConfig,
  SearchChangedEvent,
  TbBeComponent,
  TbbeConfig,
  TitleFlexComponent,
  ToastService,
} from '@epas/core';
import {FacAccStructureService} from '@/services/fac-acc-structure.service';

@Component({
  selector: 'app-acc-structure',
  imports: [TitleFlexComponent, TbBeComponent, BtnComponent],
  templateUrl: './acc-structure.component.html',
  standalone: true,
})
export class AccStructureComponent implements OnInit {
  private readonly dialog = inject(MatDialog);
  private readonly facAccStructureService = inject(FacAccStructureService);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly toastService = inject(ToastService);
  private readonly dialogRef = inject(MatDialogRef<AccStructureComponent>);


  title = 'Chọn mã cấu trúc tài khoản';
  pageIndex = 0;
  pageSize = 10;
  searchTerm = '';
  totalElements = 0;

  isLoading = true;
  tableData: AccStructure[] = [];

  tbConfig: TbbeConfig = {
    select: false,
    sort: true,
    paginator: true,
    downloadExcel: false,
    viewColumn: false,
    search: true,
    stt: true,
    emitOnSortChange: false,
    selectedOne: false,
    showHeader: true,
  };

  columns: ColumnsTbbeConfig[] = [
    { key: 'accStructureCode', label: 'Mã cấu trúc TK' },
    { key: 'accStructureName', label: 'Tên cấu trúc TK' },
  ];

  ngOnInit(): void {
    this.getData();
  }

  getData(): void {
    this.isLoading = false;

    this.facAccStructureService
      .getAll()
      .subscribe({
        next: (res) => {
          this.tableData = res.data.map((item: any) => ({
            accStructureCode: item.accStructureCode,
            accStructureName: item.accStructureName,
          }));
          this.totalElements = this.tableData.length;
        },
        error: (err) => {
          this.toastService.showError(err.error?.message ?? 'Lấy danh sách mã cấu trúc tài khoản thất bại', 'ERROR');
        },
      });
  }

  onSearchChanged(dataSearch: SearchChangedEvent): void {
    this.pageIndex = dataSearch.paginator.pageIndex;
    this.pageSize = dataSearch.paginator.pageSize;
    this.searchTerm = dataSearch.searchTerm ?? '';
    this.getData();
  }

  onPick(row: AccStructure) {
    this.closeModal(row);
  }

  closeModal(result?: any): void {
    this.dialogRef.close(result);
  }
}
