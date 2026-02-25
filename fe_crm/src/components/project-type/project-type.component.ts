import { ChangeDetectorRef, Component, inject, OnDestroy, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { ReplaySubject, takeUntil } from 'rxjs';
import {
  Action,
  ActionTbbeConfig,
  BtnComponent,
  ColumnsTbbeConfig,
  ConfirmDialogComponent,
  MODAL_SIZE,
  SearchChangedEvent,
  TbBeComponent,
  TbbeConfig,
  TitleFlexComponent,
  ToastService,
} from '@epas/core';
import { CrmCfgProjectType } from '@/interfaces/crm-cfg-project-type.interface';
import { CrmCfgProjectTypeService } from '@/services/crm-cfg-project-type.service';
import { TabGroupComponent } from './tab-group/tab-group.component';
import { CrmCfgProjectTypeTemplateService } from '@/services/crm-cfg-project-type-template.service';
@Component({
  selector: 'app-project-type',
  templateUrl: './project-type.component.html',

  imports: [TitleFlexComponent, TbBeComponent, BtnComponent],
})
export class ProjectTypeComponent implements OnInit, OnDestroy {
  title: string = 'Quản lý dự án';
  subTitle: string = 'Loại dự án';

  currentPage: number = 0;
  totalItems: number = 0;
  isLoading = true;

  pageSizes = [5, 10, 25, 100];

  pageIndex: number = 0;
  pageSize: number = 10;
  searchTerm: string = '';
  totalElements: number = 0;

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

  projectTypes!: CrmCfgProjectType[];

  columns: ColumnsTbbeConfig[] = [
    { key: 'projectTypeCode', label: 'Mã loại dự án' },
    { key: 'projectTypeName', label: 'Tên loại dự án' },
    { key: 'description', label: 'Mô tả' },
  ];

  actions: ActionTbbeConfig[] = [
    {
      type: 'edit',
      onClick: (row: CrmCfgProjectType) => this.openModal(row, Action.EDIT),
    },
    {
      type: 'delete',
      onClick: (row: CrmCfgProjectType) => this.openConfirmDelete(row),
    },
  ];

  private readonly destroyed$: ReplaySubject<false> = new ReplaySubject(1);

  private readonly cdr = inject(ChangeDetectorRef);
  private readonly toastService = inject(ToastService);
  private readonly dialog = inject(MatDialog);
  private readonly projectTypeService = inject(CrmCfgProjectTypeService);
  private readonly projectTypeTemplateService = inject(CrmCfgProjectTypeTemplateService);

  getData() {
    this.isLoading = true;

    const params: any = {
      keyword: this.searchTerm,
      page: this.pageIndex,
      size: this.pageSize,
      sort: ',asc',
    };
    this.filter = this.searchTerm;

    this.projectTypeService.searchAll(params).subscribe({
      next: (res) => {
        this.projectTypes = res.data.content;
        this.totalElements = res.data.totalElements;
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.toastService.showError('Lỗi tải dữ liệu', 'Thất bại');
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

  filter!: string;

  downloadExcel(event: boolean) {
    if (event) {
      const fileName = 'Danh sách loại dự án';

      this.projectTypeService
        .downloadExcel(
          this.filter,
          fileName,
          this.columns.map((col) => col.label),
        )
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

  openConfirmDelete(row: CrmCfgProjectType) {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      ...MODAL_SIZE.XS,
    });
    dialogRef.afterClosed().subscribe({
      next: (res) => {
        if (res) {
          this.deleteData(row);
          this.deleteDataTemplate(row);
        }
      },
    });
  }

  deleteData(row: CrmCfgProjectType) {
    if (row.id) {
      this.projectTypeService
        .delete(row.id)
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

  deleteDataTemplate(row: CrmCfgProjectType) {
    if (row.projectTypeCode) {
      this.projectTypeTemplateService
        .delete(row.projectTypeCode)
        .pipe(takeUntil(this.destroyed$))
        .subscribe({
          next: () => {
            this.toastService.showSuccess('Xóa thành công', 'Success');
          },
        });
    }
  }

  openModal(data?: any, action?: string) {
    const dialogRef = this.dialog.open(TabGroupComponent, {
      ...MODAL_SIZE.LARGE,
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
