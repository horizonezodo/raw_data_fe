import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';

import {
  ActionTbbeConfig,
  ColumnsTbbeConfig,
  SearchChangedEvent,
  TbbeConfig,
  TbBeComponent,
  TitleFlexComponent,
  BtnComponent,
  LayoutSidebarDynamicComponent, Action, ConfirmDialogComponent, MODAL_SIZE, ToastService
} from '@epas/core';

import { ReplaySubject, takeUntil } from 'rxjs';
import { MatDialog } from '@angular/material/dialog';

import { InterestRateDetailComponent } from './ctg-cfg-interest-rate-detail/interest-rate-detail.component';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { CtgCfgInterestRateModel } from '@/interfaces/ctg-cfg-interest-rate.interface';
import { CtgCfgInterestRateService } from '@/services/ctg-cfg-interest-rate.service';
import { CtgCfgInterestRateDtlService } from '@/services/ctg-cfg-interest-rate-dtl.service';
import { OrganizationService } from '@/services/organization.service';
import { CtgCfgBusModuleService } from '@/services/ctg-cfg-bus-module.service';
import { ComInfOrganizationModel } from '@/interfaces/com-inf-organization.interface';
import { CtgCfgBusModuleModel } from '@/interfaces/ctg-cfg-bus-module.model';
import { MatCheckbox } from '@angular/material/checkbox';
import { MatIcon } from '@angular/material/icon';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'lib-ctg-cfg-interest-rate',
  standalone: true,
  templateUrl: './ctg-cfg-interest-rate.component.html',
  styleUrls: ['./ctg-cfg-interest-rate.component.css'],
  imports: [
    CommonModule,
    TbBeComponent,
    TitleFlexComponent,
    BtnComponent,
    MatCheckbox,
    MatIcon,
    LayoutSidebarDynamicComponent,
    FormsModule,
    ReactiveFormsModule,
  ],
})
export class CtgCfgInterestRateComponent implements OnInit, OnDestroy {
  title: string = 'Quản lí danh mục';
  subTitle: string = 'Lãi suất';

  currentPage: number = 0;
  totalItems: number = 0;
  isLoading = true;

  pageSizes = [5, 10, 25, 100];

  pageIndex: number = 0;
  pageSize: number = 10;
  searchTerm: string = '';
  totalElements: number = 0;
  sidebarFormGroup!: FormGroup;
  filter!: string;
  selectedOrgCode: string = '';

  ctgCfgInterestRate!: CtgCfgInterestRateModel[];
  moduleCodes: string[] = [];

  busModulesExpanded: boolean = false;

  organizations!: ComInfOrganizationModel[];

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
    { key: 'interestCode', label: 'Mã lãi suất' },
    { key: 'interestName', label: 'Tên lãi suất', width: '115px' },
    {
      key: 'interestType',
      label: 'Loại lãi suất',
    },
    {
      key: 'currencyCode',
      label: 'Loại tiền tệ',
      width: '95px',
    },
    {
      key: 'moduleCode',
      label: 'Phân hệ',
      width: '95px',
    },
    {
      key: 'orgCode',
      label: 'Chi nhánh',
      width: '95px',
    },
    {
      key: 'isActiveFormat',
      label: 'Trạng thái',
      width: '95px',
    },
  ];

  actions: ActionTbbeConfig[] = [
    {
      type: 'edit',
      onClick: (row: CtgCfgInterestRateModel) => this.openModal(row, Action.EDIT),
    },
    {
      type: 'delete',
      onClick: (row: CtgCfgInterestRateModel) => this.openConfirmDelete(row),
    },
  ];

  private readonly destroyed$: ReplaySubject<false> = new ReplaySubject(1);

  constructor(
    private readonly dialog: MatDialog,
    private readonly ctgCfgInterestRateService: CtgCfgInterestRateService,
    private readonly ctgCfgInterestRateDtlService: CtgCfgInterestRateDtlService,
    private readonly organizationService: OrganizationService,
    private readonly busModuleService: CtgCfgBusModuleService,
    private readonly toastService: ToastService,
    private readonly fb: FormBuilder,
    private readonly cdr: ChangeDetectorRef,
  ) { }

  getData() {
    this.isLoading = true;

    const params: any = {
      keyword: this.searchTerm,
      page: this.pageIndex,
      size: this.pageSize,
      sort: 'asc',
    };
    this.filter = this.searchTerm;

    this.ctgCfgInterestRateService.searchAll(params).subscribe({
      next: (res) => {
        console.log(res);

        this.ctgCfgInterestRate = res.data;
        this.totalElements = res.data.length;
        for (const item of this.ctgCfgInterestRate) {
          item.isActiveFormat = item.isActive ? 'Hiệu lực' : 'Hết hiệu lực';
        }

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
    this.onSearchTree(this.getReqSearchTree());
  }

  resetPage() {
    ((this.currentPage = 0), (this.pageSize = 10));
  }

  downloadExcel(event: boolean) {
    if (event) {
      const fileName = 'Danh sách lãi suất';

      this.ctgCfgInterestRateService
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
          error: (e) => {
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

  openConfirmDelete(row: CtgCfgInterestRateModel) {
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

  deleteData(row: CtgCfgInterestRateModel) {
    if (row.interestCode) {
      this.ctgCfgInterestRateService
        .delete(row.interestCode)
        .pipe(takeUntil(this.destroyed$))
        .subscribe({
          next: () => {
            this.deleteInteresRateDtl(row.interestCode);
            this.getData();

            this.toastService.showSuccess('Xóa thành công', 'Success');
          },
          error: () => {
            this.toastService.showError('Xóa thất bại', 'Errors');
          },
        });
    }
  }

  deleteInteresRateDtl(interestCode: string) {
    this.ctgCfgInterestRateDtlService
      .delete(interestCode)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res: any) => {
          this.isLoading = false;
          this.cdr.detectChanges();
          this.toastService.showSuccess('Xóa thành công', 'Success');
        },
        error: () => {
          this.toastService.showError('Lỗi xóa dữ liệu', 'Errors');
          this.isLoading = false;
          this.cdr.detectChanges();
        },
      });
  }

  openModal(data?: any, action?: string) {
    const sizeModal = MODAL_SIZE.EXTRA_LARGE;
    const dialogRef = this.dialog.open(InterestRateDetailComponent, {
      width: sizeModal.width,
      height: sizeModal.height,
      data: { data, action: action },
    });
    dialogRef.afterClosed().subscribe({
      next: (res) => {
        if (res) {
          this.pageIndex = 0;
          this.moduleCodes = this.busModules.map((a) => a.moduleCode);
          this.sidebarFormGroup.get('orgCode')?.setValue('');

          this.getData();
        }
      },
    });
  }

  getOrganizations() {
    this.organizationService
      .getAll()
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res: any) => {
          this.organizations = res.data;

          this.cdr.detectChanges();
        },
        error: () => {
          this.toastService.showError('Lỗi tải dữ liệu', 'Errors');
          this.isLoading = false;
          this.cdr.detectChanges();
        },
      });
  }

  busModules: CtgCfgBusModuleModel[] = [];
  getBusModules() {
    this.busModuleService
      .getAll()
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res: any) => {
          this.busModules = res.data;
          this.moduleCodes = this.busModules.map((a) => a.moduleCode);
          this.cdr.detectChanges();
        },
        error: () => {
          this.toastService.showError('Lỗi tải dữ liệu', 'Errors');
          this.isLoading = false;
          this.cdr.detectChanges();
        },
      });
  }

  onSearchTree(params: any) {
    this.isLoading = true;
    this.ctgCfgInterestRateService
      .searchAll(params)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res) => {
          this.ctgCfgInterestRate = res.data;
          this.totalElements = res.data.length;
          for (const item of this.ctgCfgInterestRate) {
            item.isActiveFormat = item.isActive ? 'Hiệu lực' : 'Hết hiệu lực';
          }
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

  getReqSearchTree(): any {
    const params: any = {
      keyword: this.searchTerm,
      orgCode: this.selectedOrgCode,
      moduleCodes: this.moduleCodes,
      page: this.pageIndex,
      size: this.pageSize,
      sort: 'asc',
    };
    return params;
  }

  onOrgCodeChange(event: Event) {
    this.selectedOrgCode = (event.target as HTMLSelectElement).value;

    this.onSearchTree(this.getReqSearchTree());
  }

  isAllSelected(): boolean {
    return this.moduleCodes.length === this.busModules.length;
  }

  toggleSelectAll(checked: boolean) {
    if (checked) {
      this.moduleCodes = this.busModules.map((a) => a.moduleCode);
    } else {
      this.moduleCodes = [''];
    }

    this.onSearchTree(this.getReqSearchTree());
  }

  onBusModuleCheckboxChange(code: string, checked: boolean): void {
    if (JSON.stringify(this.moduleCodes) === JSON.stringify([''])) {
      this.moduleCodes = [];
    }

    if (checked) {
      this.moduleCodes.push(code);
    } else {
      this.moduleCodes = this.moduleCodes.filter((c) => c !== code);
    }
    if (this.moduleCodes.length === 0) {
      this.moduleCodes = [''];
    }

    this.onSearchTree(this.getReqSearchTree());
  }

  isExpandBusModule() {
    this.busModulesExpanded = !this.busModulesExpanded;
  }

  initForm() {
    this.sidebarFormGroup = this.fb.group({
      orgCode: [''],
      areaTypeCodes: [[]],
    });
  }

  ngOnInit(): void {
    this.initForm();
    this.onSearchTree(this.getReqSearchTree());
    this.getOrganizations();
    this.getBusModules();
  }
  ngOnDestroy(): void {
    this.destroyed$.complete();
    this.destroyed$.unsubscribe();
  }
}
