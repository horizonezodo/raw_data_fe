import { CommonModule } from '@angular/common';
import { Component, ChangeDetectorRef, inject, OnDestroy, OnInit } from '@angular/core';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { ReplaySubject, takeUntil } from 'rxjs';
import { ScoringTypeDetailComponent } from './scoring-type-detail/scoring-type-detail.component';
import { Action, ActionTbbeConfig, ColumnsTbbeConfig, ConfirmDialogComponent, MODAL_SIZE, SearchChangedEvent, TbBeComponent, TbbeConfig, ToastService, BtnComponent, TitleFlexComponent } from '@epas/core';
import { CtgCfgScoringTypeModel } from '@/interfaces/ctg-cfg-scoring-type.interface';
import { CtgCfgScoringTypeService } from '@/services/ctg-cfg-scoring-type.service';


@Component({
  selector: 'lib-scoring-type',
  standalone: true,
  imports: [CommonModule, MatDialogModule, TbBeComponent, BtnComponent, TitleFlexComponent],
  templateUrl: './scoring-type.component.html',
})
export class ScoringTypeComponent implements OnInit, OnDestroy {

  private readonly dialog = inject(MatDialog);
  private readonly scoringTypeService = inject(CtgCfgScoringTypeService);
  private readonly toastService = inject(ToastService);
  private readonly cdr = inject(ChangeDetectorRef);

  destroyed$ = new ReplaySubject<boolean>(1);

  title = 'Loại xếp hạng tín dụng';
  subTitle = 'Danh sách loại xếp hạng tín dụng';

  currentPage = 0;
  pageSizes = [5, 10, 25, 100];
  pageIndex = 0;
  pageSize = 10;
  searchTerm = '';
  totalElements = 0;
  isLoading = true;

  scoringTypes: CtgCfgScoringTypeModel[] = [];

  filter = '';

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
    { key: 'scoringTypeCode', label: 'Mã loại xếp hạng' },
    { key: 'scoringTypeName', label: 'Tên loại xếp hạng', width: '115px' },
    { key: 'description', label: 'Mô tả' },
  ];

  actions: ActionTbbeConfig[] = [
    { type: 'edit', onClick: (row: CtgCfgScoringTypeModel) => this.openModal(row, Action.EDIT) },
    { type: 'delete', onClick: (row: CtgCfgScoringTypeModel) => this.openConfirmDelete(row) },
  ];

  ngOnInit(): void {
    this.getData();
  }

  getData() {
    this.isLoading = true;
    const params = { keyword: this.searchTerm, page: this.pageIndex, size: this.pageSize, sort: 'asc' };
    this.filter = this.searchTerm;

    this.scoringTypeService.searchAll(params)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: res => {
          this.scoringTypes = res.data.content;
          this.totalElements = res.data.totalElements;
          this.isLoading = false;
          this.cdr.detectChanges();
        },
        error: err => {
          this.toastService.showError('Lỗi tải dữ liệu', 'Thất bại');
          console.error(err);
          this.isLoading = false;
          this.cdr.detectChanges();
        }
      });
  }

  onSearchChanged(event: SearchChangedEvent) {
    this.pageIndex = event.paginator.pageIndex;
    this.pageSize = event.paginator.pageSize;
    this.searchTerm = event.searchTerm ?? "";
    this.getData();
  }

  resetPage() {
    this.currentPage = 0;
    this.pageSize = 10;
  }

  downloadExcel(event: boolean) {
    if (!event) return;
    const fileName = 'Danh sách loại xếp hạng tín dụng';
    this.scoringTypeService.downloadExcel(
      this.filter,
      fileName,
      this.columns.map(c => c.label)
    ).pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: res => this.saveFile(res.body as Blob, fileName + '.xlsx'),
        error: () => this.toastService.showError('Lỗi xuất file', 'Errors')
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

  openConfirmDelete(row: CtgCfgScoringTypeModel) {
    const size = MODAL_SIZE.SMALL;
    const dialogRef = this.dialog.open(ConfirmDialogComponent, { width: size.width, height: size.height });
    dialogRef.afterClosed().pipe(takeUntil(this.destroyed$)).subscribe(res => {
      if (res) this.deleteData(row);
    });
  }

  deleteData(row: CtgCfgScoringTypeModel) {
    if (!row.scoringTypeCode) return;
    this.scoringTypeService.delete(row.scoringTypeCode)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: () => {
          this.deleteFile(row.scoringTypeCode + 'templateCollectionCode');
          this.deleteFile(row.scoringTypeCode + 'templateResultCode');
          this.getData();
          this.toastService.showSuccess('Xóa thành công', 'Success');
        },
        error: () => this.toastService.showError('Xóa thất bại', 'Errors')
      });
  }

  deleteFile(objectCode: string) {
    this.scoringTypeService.deleteFile(objectCode)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: () => this.cdr.detectChanges(),
        error: () => {
          this.toastService.showError('Lỗi tải dữ liệu', 'Errors');
          this.isLoading = false;
          this.cdr.detectChanges();
        }
      });
  }

  openModal(data?: CtgCfgScoringTypeModel, action?: string) {
    const size = MODAL_SIZE.LARGE;
    const dialogRef = this.dialog.open(ScoringTypeDetailComponent, {
      width: size.width,
      height: size.height,
      data: { data, action }
    });

    dialogRef.afterClosed().pipe(takeUntil(this.destroyed$)).subscribe(res => {
      if (res) {
        this.pageIndex = 0;
        this.getData();
      }
    });
  }

  ngOnDestroy(): void {
    this.destroyed$.next(true);
    this.destroyed$.complete();
  }
}
