import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import {
  CtgCfgScoringIndcGroupModel,
  CtgCfgScoringIndcGroupService,
} from 'category-data-access';
import {
  ActionTbbeConfig,
  ColumnsTbbeConfig,
  SearchChangedEvent,
  TbbeConfig,
} from 'custom-tb-be';
import { Action, ToastService } from '@mfe/service-common';
import { ReplaySubject, takeUntil } from 'rxjs';
import { MatDialog } from '@angular/material/dialog';
import { MODAL_SIZE } from 'regex';
import { ConfirmDialogComponent } from 'confirm-dialog';
import { ScoringIndcGroupDetailComponent } from './scoring-indc-group-detail/scoring-indc-group-detail.component';

@Component({
  selector: 'lib-scoring-indc-group',
  templateUrl: './scoring-indc-group.component.html',
  styleUrls: ['./scoring-indc-group.component.css'],
})
export class ScoringIndcGroupComponent implements OnInit, OnDestroy {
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

  ctgCfgScoringIndcGroup: CtgCfgScoringIndcGroupModel[];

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
    { key: 'scoringIndcGroupCode', label: 'Mã nhóm chỉ tiêu' },
    { key: 'scoringIndcGroupName', label: 'Tên nhóm chỉ tiêu', width: '115px' },
    { key: 'weightScore', label: 'Trọng số', type: 'text', width: '60px' },
    {
      key: 'sortNumber',
      label: 'Thứ tự hiển thị',
      type: 'number',
      width: '95px',
    },
  ];

  actions: ActionTbbeConfig[] = [
    {
      type: 'edit',
      onClick: (row: CtgCfgScoringIndcGroupModel) =>
        this.openModal(row, Action.EDIT),
    },
    {
      type: 'delete',
      onClick: (row: CtgCfgScoringIndcGroupModel) =>
        this.openConfirmDelete(row),
    },
  ];

  private destroyed$: ReplaySubject<false> = new ReplaySubject(1);

  constructor(
    private dialog: MatDialog,
    private ctgCfgScoringIndcGroupService: CtgCfgScoringIndcGroupService,
    private toastService: ToastService,
    private cdr: ChangeDetectorRef
  ) {}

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
        this.ctgCfgScoringIndcGroup.forEach((item)=>{
          item.weightScore=this.numberToVNString(item.weightScore)
        })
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
    this.searchTerm = dataSearch.searchTerm;
    this.getData();
  }

  resetPage() {
    (this.currentPage = 0), (this.pageSize = 10);
  }

  filter: string;

  downloadExcel(event: boolean) {
    if (event) {
      const fileName = 'Danh sách nhóm chỉ tiêu xếp hạng';

      this.ctgCfgScoringIndcGroupService
        .downloadExcel(
          this.filter,
          fileName,
          this.columns.map((col) => col.label)
        )
        .subscribe({
          next: (res) => {
            const blob = res.body as Blob;
            this.saveFile(blob, fileName.concat('.xlsx'));
          },
          error: (e) => {
            this.toastService.showError('Lỗi xuất file', 'Errors');
          },
        });
    }
  }

  private saveFile(blob: Blob, fileName: string) {
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  }

  openConfirmDelete(row: CtgCfgScoringIndcGroupModel) {
    const sizeModal = MODAL_SIZE.SMALL;
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: sizeModal.width,
      height: sizeModal.height,
    });
    dialogRef.afterClosed().subscribe({
      next: (res) => {
        if (res) {
          this.deleteData(row);
        }
      },
    });
  }

  deleteData(row: CtgCfgScoringIndcGroupModel) {
    if (row.scoringIndcGroupCode) {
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
  }

  openModal(data?: any, action?: string) {
    const sizeModal = MODAL_SIZE.LARGE;
    const dialogRef = this.dialog.open(ScoringIndcGroupDetailComponent, {
      width: sizeModal.width,
      height: sizeModal.height,
      minWidth: sizeModal.width,
      data: { data, action: action },
    });
    dialogRef.afterClosed().subscribe({
      next: (res) => {
        if (res) {
          this.pageIndex = 0;
          this.getData();
        }
      },
    });
  }

  numberToVNString(value: number): string {
  if (value === null || value === undefined || isNaN(value)) return '';
  return value.toLocaleString('vi-VN');
}
  ngOnInit(): void {
    this.getData();
  }
  ngOnDestroy(): void {
    this.destroyed$.complete();
    this.destroyed$.unsubscribe();
  }
}
