import {
  ChangeDetectorRef,
  Component,
  EventEmitter,
  Input,
  OnChanges,
  OnDestroy,
  OnInit,
  Output,
  SimpleChanges,
} from '@angular/core';
import {
  CtgCfgScoringTypeModel,
  CtgCfgScoringTypeService,
} from 'category-data-access';
import {
  ActionTbbeConfig,
  ColumnsTbbeConfig,
  SearchChangedEvent,
  TbbeConfig,
} from 'tb-be';
import { Action, ToastService } from '@mfe/service-common';
import { ReplaySubject, takeUntil } from 'rxjs';
import { MatDialog } from '@angular/material/dialog';
import { MODAL_SIZE } from 'regex';
import { ConfirmDialogComponent } from 'confirm-dialog';
import { ScoringTypeDetailComponent } from './scoring-type-detail/scoring-type-detail.component';

@Component({
  selector: 'lib-scoring-type',
  templateUrl: './scoring-type.component.html',
  styleUrls: ['./scoring-type.component.css'],
})
export class ScoringTypeComponent implements OnInit,OnDestroy{
    title: string = 'Loại xếp hạng tín dụng';
  subTitle: string = 'Danh sách loại xếp hạng tín dụng';

  currentPage: number = 0;
  totalItems: number = 0;
  isLoading = true;

  pageSizes = [5, 10, 25, 100];

  pageIndex: number = 0;
  pageSize: number = 10;
  searchTerm: string = '';
  totalElements: number = 0;

  scoringTypes: CtgCfgScoringTypeModel[];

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
    {
      key: 'description',
      label: 'Mô tả',
    },
  ];

  actions: ActionTbbeConfig[] = [
    {
      type: 'edit',
      onClick: (row: CtgCfgScoringTypeModel) =>
        this.openModal(row, Action.EDIT),
    },
    {
      type: 'delete',
      onClick: (row: CtgCfgScoringTypeModel) => this.openConfirmDelete(row),
    },
  ];

  private destroyed$: ReplaySubject<false> = new ReplaySubject(1);

  constructor(
    private dialog: MatDialog,
    private scoringTypeService:CtgCfgScoringTypeService,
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

    this.scoringTypeService.searchAll(params).subscribe({
      next: (res) => {
        this.scoringTypes = res.data.content;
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
      const fileName = 'Danh sách loại xếp hạng tín dụng';

      this.scoringTypeService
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

  openConfirmDelete(row: CtgCfgScoringTypeModel) {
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

  deleteData(row: CtgCfgScoringTypeModel) {
    if (row.scoringTypeCode) {
      this.scoringTypeService
        .delete(row.scoringTypeCode)
        .pipe(takeUntil(this.destroyed$))
        .subscribe({
          next: () => {
             this.deleteFile(row.scoringTypeCode+'templateCollectionCode');
            this.deleteFile(row.scoringTypeCode+'templateResultCode');
            this.getData();  
            this.toastService.showSuccess('Xóa thành công', 'Success');
          },
          error: () => {
            this.toastService.showError('Xóa thất bại', 'Errors');
          },
        });
    }
  }

  deleteFile(objectCode:string){
    this.scoringTypeService
      .deleteFile(objectCode)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res: any) => {
          this.cdr.detectChanges();
        },
        error: () => {
          this.toastService.showError('Lỗi tải dữ liệu', 'Errors');
          this.isLoading = false;
          this.cdr.detectChanges();
        },
      });
  }

  openModal(data?: any, action?: string) {
    const sizeModal = MODAL_SIZE.LARGE;
    const dialogRef = this.dialog.open(ScoringTypeDetailComponent, {
      width: sizeModal.width,
      height: sizeModal.height,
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
  ngOnInit(): void {
    this.getData();
  }
  ngOnDestroy(): void {
    this.destroyed$.complete();
    this.destroyed$.unsubscribe();
  }
}
