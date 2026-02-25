import { ChangeDetectorRef, Component, inject, OnDestroy, OnInit } from '@angular/core';

import { forkJoin, ReplaySubject, takeUntil } from 'rxjs';

import { AreaDetailComponent } from './area-detail/area-detail.component';
import { MatDialog } from '@angular/material/dialog';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import {
  Action,
  ActionTbbeConfig,
  BtnComponent,
  ColumnsTbbeConfig,
  ConfirmDialogComponent,
  LayoutSidebarDynamicComponent,
  MODAL_SIZE,
  SearchChangedEvent,
  TbBeComponent,
  TbbeConfig,
  TitleFlexComponent,
  ToastService,
} from '@epas/core';
import { Area } from '@/interfaces/area.interface';
import { Resource } from '@/interfaces/resource.interface';
import { AreaService } from '@/services/area.service';
import { CtgComAreaTypeService } from '@/services/ctg-com-area-type.service';
import { CtgComAreaTypeModel } from '@/interfaces/ctg-com-area-type.interface';
import { MatIcon } from '@angular/material/icon';
import { MatCheckbox } from '@angular/material/checkbox';
import { CommonModule } from '@angular/common';
import { ResourceService } from '@/services/resource.service';

@Component({
  selector: 'lib-area',
  templateUrl: './area.component.html',
  styleUrls: ['./area.component.scss'],
  imports: [
    CommonModule,
    MatCheckbox,
    ReactiveFormsModule,
    TitleFlexComponent,
    TbBeComponent,
    MatIcon,
    BtnComponent,
    LayoutSidebarDynamicComponent,
  ],
  standalone: true,
})
export class AreaComponent implements OnInit, OnDestroy {
  title = 'Thông tin khu vực';
  subtitle = 'Danh sách khu vực';
  pageSizes = [5, 10, 25, 100];
  dataTable!: Area[];
  pageSize: number = 10;
  currentPage: number = 0;
  totalItems: number = 0;
  isLoading = true;
  keywordSearch = '';
  sidebarFormGroup!: FormGroup;
  areaTypeTypesExpanded: boolean = false;
  selectedAreaTypeCodes: string[] = [];
  private readonly destroyed$: ReplaySubject<false> = new ReplaySubject(1);
  private readonly dialog = inject(MatDialog);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly toastService = inject(ToastService);
  private readonly areaService = inject(AreaService);
  private readonly fb = inject(FormBuilder);
  private readonly areaTypeService = inject(CtgComAreaTypeService);
  private readonly resourceService = inject(ResourceService);

  ngOnInit(): void {
    this.initForm();
    this.loadOrgCodeAndAreaTypes();

    this.sidebarFormGroup.get('orgCode')?.valueChanges.subscribe((orgCode) => {
      this.selectedOrgCode = orgCode;
      this.onSearchTree(this.getReqSearchTree());
    });
  }

  initForm() {
    this.sidebarFormGroup = this.fb.group({
      orgCode: [''],
      areaTypeCodes: [[]],
    });
  }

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
    { key: 'areaCode', label: 'Mã khu vực' },
    { key: 'areaName', label: 'Tên khu vực' },
    { key: 'orgName', label: 'Chi nhánh' },
    { key: 'areaTypeName', label: 'Loại khu vực' },
    { key: 'wardName', label: 'Phường/xã' },
  ];

  actions: ActionTbbeConfig[] = [
    {
      type: 'edit',
      onClick: (row: Area) => this.openModal(row, Action.EDIT),
    },
    {
      type: 'delete',
      onClick: (row: Area) => this.openConfirmDelete(row),
    },
  ];

  openModal(data?: any, action?: string) {
    const dialogRef = this.dialog.open(AreaDetailComponent, {
      data: { data, action: action },
      ...MODAL_SIZE.LARGE,
    });
    dialogRef.afterClosed().subscribe({
      next: (res) => {
        if (res) {
          this.currentPage = 0;
          this.selectedAreaTypeCodes = this.comAreaTypes
            .map((a) => a.areaTypeCode)
            .filter((c): c is string => c != null);
          this.sidebarFormGroup.get('orgCode')?.setValue('');

          this.getData();
        }
      },
    });
  }

  openConfirmDelete(row: Area) {
    const sizeModal = MODAL_SIZE.XS;
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: sizeModal.width,
      height: sizeModal.height,
    });
    dialogRef.afterClosed().subscribe({
      next: (res: any) => {
        if (res) {
          this.deleteItem(row.id);
        }
      },
    });
  }

  downloadExcel(event: boolean) {
    if (event) {
      const labels: string[] = this.columns.map((item) => item.label);
      const fileName = 'Danh sách khu vực';
      this.areaService
        .downloadExcel(this.keywordSearch, fileName, labels)
        .subscribe({
          next: (res: any) => {
            const blob = res.body as Blob;
            this.saveFile(blob, fileName.concat('.xlsx'));
          },
          error: (err: any) => {
            this.toastService.showError('Lỗi tải file', err);
          },
        });
    }
  }

  deleteItem(id: number): void {
    this.areaService.delete(id).subscribe({
      next: () => {
        this.getData();
        this.toastService.showSuccess('Xóa thành công', 'Success');
      },
      error: () => {
        this.toastService.showError('Xóa thất bại', 'Errors');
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

  ngOnDestroy() {
    this.destroyed$.complete();
    this.destroyed$.unsubscribe();
  }

  onSearchAll(keyword: string) {
    this.keywordSearch = keyword;
    this.currentPage = 0;

    this.getData();
  }

  getData() {
    this.isLoading = true;

    const params: any = {
      filter: this.keywordSearch,
      pageable: {
        page: this.currentPage,
        size: this.pageSize,
      },
      orgCode: this.selectedOrgCode,
    };

    this.areaService
      .search(params)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (data) => {
          this.totalItems = data.totalElements;
          this.dataTable = data.content;
          this.isLoading = false;
          this.cdr.detectChanges();
        },
        error: (err) => {
          this.toastService.showError(err.message || 'Lỗi tải dữ liệu', 'Errors');
          this.isLoading = false;
          this.cdr.detectChanges();
        },
      });
  }

  onSearchTree(params: any) {
    this.isLoading = true;
    this.areaService.search(params).pipe(takeUntil(this.destroyed$)).subscribe({
      next: (data) => {
        this.dataTable = data.content;
        this.totalItems = data.totalElements;
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.toastService.showError(
          err.message || 'Lỗi tải dữ liệu',
          'Errors'
        );
        this.isLoading = false;
        this.cdr.detectChanges();
      },
    });
  }

  orgResource!: Resource[];
  comAreaTypes!: CtgComAreaTypeModel[];
  onSearchChanged(dataSearch: SearchChangedEvent): void {
    this.currentPage = dataSearch.paginator.pageIndex;
    this.pageSize = dataSearch.paginator.pageSize;
    this.keywordSearch = dataSearch.searchTerm ?? '';
    this.onSearchTree(this.getReqSearchTree());
  }
  selectedOrgCode!: string;
  onOrgCodeChange(event: Event) {
    this.selectedOrgCode = (event.target as HTMLSelectElement).value;

    this.onSearchTree(this.getReqSearchTree());
  }

  onAreaTypeCheckboxChange(code: string, checked: boolean): void {
    if (checked) {
      this.selectedAreaTypeCodes.push(code);
    } else {
      this.selectedAreaTypeCodes = this.selectedAreaTypeCodes.filter((c) => c !== code);
    }

    this.onSearchTree(this.getReqSearchTree());
  }

  getReqSearchTree(): any {
    return {
      filter: this.keywordSearch,
      orgCode: this.selectedOrgCode,
      areaTypeCodes: this.selectedAreaTypeCodes,
      pageable: {
        page: this.currentPage,
        size: this.pageSize,
      },
    };
  }

  loadOrgCodeAndAreaTypes() {
    this.isLoading = true;

    forkJoin({
      orgCodes: this.resourceService.getListBranch(),
      areaTypes: this.areaTypeService.getDistinctAreaTypes(),
    })
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: ({ orgCodes, areaTypes }) => {
          this.orgResource = orgCodes;

          if (this.orgResource.length === 1) {
            const code = this.orgResource[0].resourceCode;
            this.selectedOrgCode = code;
            this.sidebarFormGroup.get('orgCode')?.setValue(code, { emitEvent: false });
          }

          this.comAreaTypes = areaTypes.data;

          this.selectedAreaTypeCodes = this.comAreaTypes
            .map((a) => a.areaTypeCode)
            .filter((c): c is string => c != null);

          this.onSearchTree(this.getReqSearchTree());
        },
        error: (err) => {
          this.toastService.showError(err.message || 'Lỗi tải dữ liệu', 'Errors');
          this.isLoading = false;
          this.cdr.detectChanges();
        },
      });
  }

  toggleSelectAll(checked: boolean) {
    if (checked) {
      this.selectedAreaTypeCodes = this.comAreaTypes
        .map((a) => a.areaTypeCode)
        .filter((c): c is string => c != null);
    } else {
      this.selectedAreaTypeCodes = [];
    }

    this.onSearchTree(this.getReqSearchTree());
  }
  isAllSelected(): boolean {
    return (
      Array.isArray(this.selectedAreaTypeCodes) &&
      Array.isArray(this.comAreaTypes) &&
      this.selectedAreaTypeCodes.length === this.comAreaTypes.length
    );
  }

  onView(row: Area) {
    this.openModal(row, Action.VIEW);
  }

  isExpandAreaType() {
    this.areaTypeTypesExpanded = !this.areaTypeTypesExpanded;
  }
}
