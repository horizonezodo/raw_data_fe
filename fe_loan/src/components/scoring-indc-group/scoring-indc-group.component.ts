import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, inject, OnDestroy, OnInit } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { ReplaySubject, takeUntil } from 'rxjs';
import { ScoringIndcGroupDetailComponent } from './scoring-indc-group-detail/scoring-indc-group-detail.component';
import { ToastService, TbbeConfig, ColumnsTbbeConfig, ActionTbbeConfig, Action, SearchChangedEvent, MODAL_SIZE, ConfirmDialogComponent, BtnComponent, TbBeComponent, TitleFlexComponent } from '@epas/core';
import { CtgCfgScoringIndcGroupModel } from '@/interfaces/ctg-cfg-scoring-indc-group.interface';
import { CtgCfgScoringIndcGroupService } from '@/services/ctg-cfg-scoring-indc-group.service';

@Component({
  selector: 'lib-scoring-indc-group',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatIconModule,
    MatButtonModule,
    BtnComponent,
    TbBeComponent,
    TitleFlexComponent
  ],
  templateUrl: './scoring-indc-group.component.html',
})
export class ScoringIndcGroupComponent implements OnInit, OnDestroy {
  // ---------- INJECT SERVICES ----------
  private readonly dialog = inject(MatDialog);
  private readonly toastService = inject(ToastService);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly ctgCfgScoringIndcGroupService = inject(CtgCfgScoringIndcGroupService);

  // ---------- VARIABLES ----------
  title: string = 'Nhóm chỉ tiêu xếp hạng';
  subTitle: string = 'Danh sách nhóm chỉ tiêu xếp hạng';

  currentPage: number = 0;
  totalItems: number = 0;
  isLoading = true;

  pageSizes = [5, 10, 25, 100];
  pageIndex: number = 0;
  pageSize: number = 10;
  searchTerm: string = '';
  totalElements: number = 0;

  ctgCfgScoringIndcGroup: CtgCfgScoringIndcGroupModel[] = [];
  filter: string = '';

  private readonly destroyed$: ReplaySubject<boolean> = new ReplaySubject(1);

  // ---------- TABLE CONFIG ----------
  tbConfig: TbbeConfig = {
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
    { key: 'scoringIndcGroupCode', label: 'Mã nhóm chỉ tiêu', width: '250px' },
    { key: 'scoringIndcGroupName', label: 'Tên nhóm chỉ tiêu', width: '250px' },
    { key: 'weightScore', label: 'Trọng số', type: 'text' },
    { key: 'sortNumber', label: 'Thứ tự hiển thị', type: 'text' },
  ];

  actions: ActionTbbeConfig[] = [
    { type: 'edit', onClick: (row) => this.openModal(row, Action.EDIT) },
    { type: 'delete', onClick: (row) => this.openConfirmDelete(row) },
  ];

  // ---------- METHODS ----------
  ngOnInit(): void {
    this.getData();
  }

  ngOnDestroy(): void {
    this.destroyed$.next(true);
    this.destroyed$.complete();
  }

  getData() {
    this.isLoading = true;

    const params: any = {
      keyword: this.searchTerm,
      page: this.pageIndex,
      size: this.pageSize,
      sort: 'asc',
    };
    this.filter = this.searchTerm;

    this.ctgCfgScoringIndcGroupService.searchAll(params).subscribe({
      next: (res) => {
        this.ctgCfgScoringIndcGroup = res.data.content;
        for (const item of this.ctgCfgScoringIndcGroup) {
          item.weightScore = this.numberToVNString(item.weightScore);
        }

        this.totalElements = res.data.totalElements;
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.toastService.showError('Lỗi tải dữ liệu', 'Thất bại');
        console.log(err.message);
        this.isLoading = false;
        this.cdr.detectChanges();
      },
    });
  }

  onSearchChanged(dataSearch: SearchChangedEvent): void {
    this.pageIndex = dataSearch.paginator.pageIndex;
    this.pageSize = dataSearch.paginator.pageSize;
    this.searchTerm = dataSearch.searchTerm ?? "";
    this.getData();
  }

  resetPage() {
    this.currentPage = 0;
    this.pageSize = 10;
  }

  downloadExcel(event: boolean) {
    if (!event) return;

    const fileName = 'Danh sách nhóm chỉ tiêu xếp hạng';

    this.ctgCfgScoringIndcGroupService
      .downloadExcel(this.filter, fileName, this.columns.map((col) => col.label))
      .subscribe({
        next: (res) => {
          const blob = res.body as Blob;
          this.saveFile(blob, fileName.concat('.xlsx'));
        },
        error: () => {
          this.toastService.showError('Lỗi xuất file', 'Errors');
        },
      });
  }

  private saveFile(blob: Blob, fileName: string) {
    const a = document.createElement('a');
    const url = URL.createObjectURL(blob);

    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();

    a.remove();
    URL.revokeObjectURL(url);
  }

  openConfirmDelete(row: CtgCfgScoringIndcGroupModel) {
    const sizeModal = MODAL_SIZE.SMALL;
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: sizeModal.width,
      height: sizeModal.height,
    });
    dialogRef.afterClosed().subscribe((res) => {
      if (res) this.deleteData(row);
    });
  }

  deleteData(row: CtgCfgScoringIndcGroupModel) {
    if (!row.scoringIndcGroupCode) return;

    this.ctgCfgScoringIndcGroupService
      .delete(row.scoringIndcGroupCode)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: () => {
          this.getData();
          this.toastService.showSuccess('Xóa thành công', 'Success');
        },
        error: () => {
          this.toastService.showError('Xóa thất bại', 'Errors');
        },
      });
  }

  openModal(data?: any, action?: string) {
    const sizeModal = MODAL_SIZE.LARGE;
    const dialogRef = this.dialog.open(ScoringIndcGroupDetailComponent, {
      width: sizeModal.width,
      height: sizeModal.height,
      minWidth: sizeModal.width,
      data: { data, action },
    });

    dialogRef.afterClosed().subscribe((res) => {
      if (res) {
        this.pageIndex = 0;
        this.getData();
      }
    });
  }

  numberToVNString(value: number): string {
    if (value == null || Number.isNaN(value)) return '';
    return value.toLocaleString('vi-VN');
  }
}
