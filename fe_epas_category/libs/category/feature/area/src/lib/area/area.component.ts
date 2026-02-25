import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { Action, ToastService } from '@mfe/service-common';
import {
  Area,
  AreaService,
  ComInfOrganizationModel,
  CtgComAreaTypeModel,
  CtgComAreaTypeService,
  Organization,
  OrganizationService,
} from 'category-data-access';
import { ReplaySubject, takeUntil } from 'rxjs';
import {
  ActionTbbeConfig,
  ColumnsTbbeConfig,
  SearchChangedEvent,
  TbbeConfig,
} from 'tb-be';
import { AreaDetailComponent } from '../area-detail/area-detail.component';
import { MODAL_SIZE } from 'regex';
import { ConfirmDialogComponent } from 'confirm-dialog';
import { MatDialog } from '@angular/material/dialog';
import { FormBuilder, FormGroup } from '@angular/forms';

@Component({
  selector: 'lib-area',
  templateUrl: './area.component.html',
  styleUrls: ['./area.component.scss'],
})
export class AreaComponent implements OnInit, OnDestroy {
  title = 'Thông tin khu vực';
  subtitle = 'Danh sách khu vực';
  pageSizes = [5, 10, 25, 100];
  dataTable: Area[];
  pageSize: number = 10;
  currentPage: number = 0;
  totalItems: number = 0;
  isLoading = true;
  keywordSearch = '';
  sidebarFormGroup: FormGroup;
  areaTypeTypesExpanded: boolean = false;
  selectedAreaTypeCodes: string[] = [];
  private destroyed$: ReplaySubject<false> = new ReplaySubject(1);

  constructor(
    private dialog: MatDialog,
    private cdr: ChangeDetectorRef,
    private toastService: ToastService,
    private areaService: AreaService,
    private fb: FormBuilder,
    private comInfOrgService: OrganizationService,
    private areaTypeService: CtgComAreaTypeService
  ) {}
  ngOnInit(): void {
    this.onSearchAll('');
    this.initForm();
    this.getOrg();
    this.getAreaTypes();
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
    const sizeModal = MODAL_SIZE.LARGE;
    const dialogRef = this.dialog.open(AreaDetailComponent, {
      data: { data, action: action },
      width: sizeModal.width,
      height: sizeModal.height,
    });
    dialogRef.afterClosed().subscribe({
      next: (res) => {
        if (res) {
          this.currentPage = 0;
          this.selectedAreaTypeCodes = this.comAreaTypes.map(
            (a) => a.areaTypeCode
          );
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
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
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
    };

    this.areaService
      .search(params)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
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

  onSearchTree(params: any) {
    this.isLoading = true;
    this.areaService
      .search(params)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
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

  comInfOrganization: Organization[];

  getOrg() {
    this.comInfOrgService
      .getAllOrganization()
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res) => {
          this.comInfOrganization = res.data;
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

  comAreaTypes: CtgComAreaTypeModel[];
  getAreaTypes() {
    this.areaTypeService
      .getDistinctAreaTypes()
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res) => {
          this.comAreaTypes = res.data;

          this.selectedAreaTypeCodes = this.comAreaTypes.map(
            (a) => a.areaTypeCode
          );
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

  onRowDoubleClick(row: Area): void {
    this.openModal(row, Action.VIEW);
  }

  onViewAll(): void {
    this.isLoading = true;

    const params: any = {
      filter: this.keywordSearch,
      pageable: {
        page: this.currentPage,
        size: this.totalItems || 9999,
      },
    };

    this.areaService
      .search(params)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res) => {
          this.totalItems = res.totalElements;
          this.dataTable = res.content;
          this.currentPage = res.pageNumber;
          this.totalItems = res.totalElements;
          if (!this.pageSizes.includes(this.totalItems)) {
            this.pageSizes = [...this.pageSizes, this.totalItems].sort(
              (a, b) => a - b
            );
          }
          this.pageSize = this.totalItems;
          this.currentPage = 0;
          this.isLoading = false;
          this.cdr.detectChanges();
        },
        error: (err: any) => {
          this.toastService.showError('Lỗi tải danh sách khu vực', 'Errors');
          this.isLoading = false;
          this.dataTable = [];
          this.cdr.detectChanges();
        },
      });
  }

  onSearchChanged(dataSearch: SearchChangedEvent): void {
    this.currentPage = dataSearch.paginator.pageIndex;
    this.pageSize = dataSearch.paginator.pageSize;
    this.keywordSearch = dataSearch.searchTerm;
    this.onSearchTree(this.getReqSearchTree());
  }
  selectedOrgCode: string;
  onOrgCodeChange(event: Event) {
    this.selectedOrgCode = (event.target as HTMLSelectElement).value;

    this.onSearchTree(this.getReqSearchTree());
  }

  onAreaTypeCheckboxChange(code: string, checked: boolean): void {
    if (checked) {
      this.selectedAreaTypeCodes.push(code);
    } else {
      this.selectedAreaTypeCodes = this.selectedAreaTypeCodes.filter(
        (c) => c !== code
      );
    }

    this.onSearchTree(this.getReqSearchTree());
  }

  getReqSearchTree(): any {
    const params: any = {
      filter: this.keywordSearch,
      orgCode: this.selectedOrgCode,
      areaTypeCodes: this.selectedAreaTypeCodes,
      pageable: {
        page: this.currentPage,
        size: this.pageSize,
      },
    };
    return params;
  }

  toggleSelectAll(checked: boolean) {
    if (checked) {
      this.selectedAreaTypeCodes = this.comAreaTypes.map((a) => a.areaTypeCode);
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
