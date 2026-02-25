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
import {FacAccClassService} from '@/services/fac-acc-class.service';
import {AccClass} from '@/interfaces/acc-class.interface';

@Component({
  selector: 'app-acc-class',
  imports: [TitleFlexComponent, TbBeComponent, BtnComponent],
  templateUrl: './acc-class.component.html',
  standalone: true,
})
export class AccClassComponent implements OnInit {
  private readonly dialog = inject(MatDialog);
  private readonly facAccClassService = inject(FacAccClassService);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly toastService = inject(ToastService);
  private readonly dialogRef = inject(MatDialogRef<AccClassComponent>);


  title = 'Chọn mã phân loại';
  pageIndex = 0;
  pageSize = 10;
  searchTerm = '';
  totalElements = 0;

  isLoading = true;
  tableData: AccClass[] = [];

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
    { key: 'accClassCode', label: 'Mã phân loại' },
    { key: 'accClassName', label: 'Tên phân loại' },
  ];

  ngOnInit(): void {
    this.getData();
  }

  getData() {
    this.isLoading = false;

    const pageable = {
      page: this.pageIndex,
      size: this.pageSize,
    };

    this.facAccClassService.search(this.searchTerm, pageable).subscribe({
      next: (res) => {
        this.tableData = res.data.content?.map((item: any) => ({
          accClassCode: item.accClassCode,
          accClassName: item.accClassName,
        }));
        this.totalElements = res.data.totalElements;
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.toastService.showError('Lấy danh sách phân loại thất bại!');
        this.isLoading = false;
        this.cdr.detectChanges();
      },
    });
  }

  onSearchChanged(dataSearch: SearchChangedEvent): void {
    this.pageIndex = dataSearch.paginator.pageIndex;
    this.pageSize = dataSearch.paginator.pageSize;
    this.searchTerm = dataSearch.searchTerm ?? '';
    this.getData();
  }

  onPick(row: AccClass) {
    this.closeModal(row);
  }

  closeModal(result?: any): void {
    this.dialogRef.close(result);
  }

}
