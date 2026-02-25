import { CapitalUse } from '@/interfaces/lnm-cfg-capital.interface';
import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Action, ActionTbbeConfig, BtnComponent, ColumnsTbbeConfig, ConfirmDialogComponent, MODAL_SIZE, SearchChangedEvent, TbBeComponent, TbbeConfig, TitleFlexComponent, ToastService } from '@epas/core';
import { Subject, debounceTime, distinctUntilChanged } from 'rxjs';
import { CreateFormComponent } from './create-form/create-form.component';
import { CapitalUseService } from '@/services/capital-use.service';

@Component({
  selector: 'app-type-of-capital-use',
  imports: [
    TitleFlexComponent,
    TbBeComponent,
    BtnComponent
  ],
  templateUrl: './type-of-capital-use.component.html',
  styleUrl: './type-of-capital-use.component.scss',
})
export class TypeOfCapitalUseComponent implements OnInit {
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly toastService = inject(ToastService);
  private readonly service = inject(CapitalUseService);
  private readonly dialog = inject(MatDialog);

  data: CapitalUse[] = [];
  transferData!: CapitalUse;
  title = 'Danh mục';
  subtitle = 'Loại sử dụng nguồn vốn';
  keyword = '';
  isLoading = true;
  pageSize = 10;
  totalItems = 0;
  currentPage = 0;

  tbConfig: TbbeConfig = {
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

  columns: ColumnsTbbeConfig[] = [
    {
      key: 'capitalUseCode',
      label: 'Mã loại sử dụng vốn',
      width: '150px',
    },
    { key: 'capitalUseName', label: 'Tên loại sử dụng vốn', width: '450px', },
    { key: 'description', label: 'Mô tả' },
  ];

  actions: ActionTbbeConfig[] = [
    {
      type: 'edit',
      onClick: (row: CapitalUse) => this.openEditModal(row, Action.EDIT),
    },
    {
      type: 'delete',
      onClick: (row: CapitalUse) => this.openConfirmDelete(row),
    },
  ];
  searchSubject = new Subject<string>();

  ngOnInit(): void {
    this.loadData();
    this.searchSubject.pipe(debounceTime(100), distinctUntilChanged()).subscribe((keyword) => {
      this.keyword = keyword;
      this.loadData();
    });
  }

  loadData() {
    const pageable = {
      page: this.currentPage,
      size: this.pageSize,
    };

    this.service.search(pageable, this.keyword).subscribe({
      next: (res: any) => {
        if (res.status === 200 && res.data) {
          this.data = res.data.content;
          this.isLoading = false;
          this.totalItems = res.data.totalElements;
          this.cdr.detectChanges();
        }
      },
      error: (err: any) => {
        this.toastService.showError(err.error.message, 'ERRORS');
        this.isLoading = false;
        this.cdr.detectChanges();
      },
    });
  }

  downloadExcel(event: boolean) {
    if (event) {
      const fileName = 'Danh sách loại chỉ tiêu';
      const labels = this.columns.map((col) => col.label);

      this.service.downloadExcel(fileName, labels, this.keyword).subscribe({
        next: (response: any) => {
          const blob = new Blob([response.body], {
            type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
          });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `${fileName}.xlsx`;
          document.body.appendChild(a);
          a.click();
          a.remove();
          URL.revokeObjectURL(url);
        },
        error: (err: any) => {
          this.toastService.showError(err.error.message, 'ERRORS');
        },
      });
    };
  }

  onAdd() {
    this.openModal(undefined, Action.ADD);
  }

  onSearchChange(dataSearch: SearchChangedEvent) {
    this.currentPage = dataSearch.paginator.pageIndex;
    this.pageSize = dataSearch.paginator.pageSize;
    this.keyword = dataSearch.searchTerm ?? '';
    this.loadData();
  }

  onPageChange(event: any) {
    this.currentPage = event.pageIndex;
    this.pageSize = event.pageSize;
    this.loadData();
  }

  openConfirmDelete(row: CapitalUse) {
    const sizeModal = MODAL_SIZE.XS;
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: sizeModal.width,
      height: sizeModal.height,
    });
    dialogRef.afterClosed().subscribe({
      next: (res) => {
        if (res) {
          this.deleteScoring(row);
        }
      },
    });
  }

  deleteScoring(row: CapitalUse) {
    this.service.delete(row.id).subscribe({
      next: () => {
        this.toastService.showSuccess('Xóa thành công', 'Success');
        this.loadData();
      },
      error: (err: any) => {
        this.toastService.showError(err.error.message, 'ERROR');
        this.isLoading = false;
        this.cdr.detectChanges();
      },
    });
  }

  openEditModal(data: CapitalUse, action?: string) {
    this.service.getOne(data.id).subscribe({
      next: (res: any) => {
        this.transferData = res.data;
        this.openModal(this.transferData, action);
      },
      error: (err: any) => {
        this.toastService.showError(err.error.message, 'ERROR');
        this.isLoading = false;
        this.cdr.detectChanges();
      },
    });
  }

  openModal(data?: CapitalUse, action?: string) {
    const sizeModal = MODAL_SIZE.EXTRA_LARGE;
    const dialogRef = this.dialog.open(CreateFormComponent, {
      data: { data, action: action },
      width: sizeModal.width,
      height: sizeModal.height,
      autoFocus: false,
    });

    dialogRef.afterClosed().subscribe({
      next: (res) => {
        if (res) {
          this.pageSize = 10;
          this.currentPage = 0;
          this.loadData();
        }
      },
    });
  }

  openView(data: CapitalUse) {
    this.service.getOne(data.id).subscribe({
      next: (res: any) => {
        this.transferData = res.data;
        console.log(this.transferData);

        this.openModal(this.transferData, Action.VIEW);
      },
      error: (err: any) => {
        this.toastService.showError(err.error.message, 'ERROR');
        this.isLoading = false;
        this.cdr.detectChanges();
      },
    });
  }

}
