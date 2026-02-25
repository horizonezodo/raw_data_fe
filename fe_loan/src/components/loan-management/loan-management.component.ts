import {
  ChangeDetectorRef,
  Component,
  OnDestroy,
  OnInit,
  ViewChild,
  inject,
} from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  ValidationErrors,
  Validators,
  ReactiveFormsModule,
  FormControl,
} from '@angular/forms';
import { CommonModule } from '@angular/common';
import { MatPaginator } from '@angular/material/paginator';
import { Router } from '@angular/router';
import { ReplaySubject, takeUntil } from 'rxjs';
import { ColumnsTbbeConfig, SearchChangedEvent, TbBeComponent, TbbeConfig, ToastService, BtnComponent, LayoutSidebarDynamicComponent, FormFieldComponent } from '@epas/core';
import { LnmInfLoanReqService } from '@/services/lnm-inf-loan-req.service';
import { OrganizationService } from '@/services/organization.service';
import { Loan } from '@/interfaces/loan-management.interface';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button'
import { MatExpansionModule } from '@angular/material/expansion';
@Component({
  selector: 'lib-loan-management',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    TbBeComponent,
    MatCheckboxModule,
    MatIconModule,
    MatButtonModule,
    MatExpansionModule,
    BtnComponent,
    LayoutSidebarDynamicComponent,
    FormFieldComponent
  ],
  templateUrl: './loan-management.component.html',
})
export class LoanManagementComponent implements OnInit, OnDestroy {
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(TbBeComponent) tableBe!: TbBeComponent;

  // ================= INJECT ================
  private readonly sb = inject(LnmInfLoanReqService);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly ts = inject(ToastService);
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly orgService = inject(OrganizationService);

  // =========================================

  private readonly destroyed$ = new ReplaySubject<boolean>(1);

  formGroup!: FormGroup;
  orgFormGroup!: FormGroup;

  color = 'primary';

  title = 'Hồ sơ đăng ký vay vốn';
  subtitle = 'Danh sách hồ sơ';
  pageSizes = [5, 10, 25, 100];
  isLoading = true;

  loan: Loan[] = [];
  pageSize = 10;
  totalItems = 0;
  currentPage = 0;

  globalSearchKeyword = '';
  orgCode = '';
  disabled = true;
  lstOrgCode: string[] = [];

  selectedAreas = new Set<string>();
  selectedBranch: string[] = [];

  isAdvance = false;
  areasExpanded = false;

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
      key: 'loanRequestCode',
      label: 'Mã đăng ký vay vốn',
      type: 'link',
      onClick: (row: any) => this.onRowClick(row),
      width: '125px',
    },
    { key: 'customerCode', label: 'Mã khách hàng' },
    { key: 'customerName', label: 'Tên khách hàng' },
    { key: 'orgName', label: 'Tên đơn vị' },
    {
      key: 'loanRequestDate',
      label: 'Ngày đăng ký',
      type: 'date',
      format: 'dd/MM/yyyy',
    },
    { key: 'requestedAmt', label: 'Số tiền đăng ký', type: 'number' },
    { key: 'approvedAtm', label: 'Số tiền xét duyệt', type: 'number' },
  ];

  listBranch: { resourceName: string; resourceCode: string }[] = [];
  listAreas: { resourceName: string; resourceCode: string; orgCode?: string }[] =
    [];
  listAreasRight: {
    resourceName: string;
    resourceCode: string;
    orgCode?: string;
  }[] = [];

  constructor() {
    // Form được khởi tạo trong ngOnInit()
  }

  // ======================================================
  // INIT
  // ======================================================
  ngOnInit(): void {
    this.initForm();
    this.getAllBranch();
  }

  ngOnDestroy() {
    this.destroyed$.next(true);
    this.destroyed$.complete();
  }

  initForm() {
    this.formGroup = this.fb.group({
      loanRequestCode: [''],
      customerCode: [''],
      orgCode: [''],
      fromDate: [''],
      toDate: [''],
      areaCode: [{ value: '', disabled: true }, Validators.required],
    });

    this.orgFormGroup = this.fb.group({
      orgCode: [''],
    });

    this.formGroup.valueChanges.subscribe(() => {
      if (!this.isAdvance) {
        this.selectedAreas.clear();
        this.orgFormGroup.patchValue({ orgCode: '' });
        this.isAdvance = true;
      }
    });
  }

  getControl(controlName: string): FormControl {
    return this.formGroup.get(controlName) as FormControl;
  }

  // ======================================================
  // SEARCH PARAM
  // ======================================================
  private getSearchParams(): any {
    const v = this.formGroup.value;

    if (v.areaCode) this.selectedAreas.clear();

    return {
      loanRequestCode: v.loanRequestCode || '',
      customerCode: v.customerCode || '',
      orgCodes: v.orgCode ? [v.orgCode] : [],
      fromDate: v.fromDate || new Date().toISOString().split('T')[0],
      toDate: v.toDate || new Date().toISOString().split('T')[0],
      isAdvance: true,
      areaCodes: v.areaCode ? [v.areaCode] : [],
      globalKeyword: this.globalSearchKeyword || '',
      label: this.columns.map((c) => c.label),
      pageable: {
        page: this.currentPage,
        size: this.pageSize,
      },
    };
  }

  // ======================================================
  // LOAD DATA
  // ======================================================
  loadData(resetPagination = false, isViewAll = false): void {
    this.isLoading = true;

    const searchParams = this.getSearchParams();

    if (!this.isAdvance) {
      const searchFilter = {
        filter: this.globalSearchKeyword,
        areaCodes: [...this.selectedAreas],
        orgCodes: this.selectedBranch,
        isAdvance: false,
        pageable: { page: this.currentPage, size: this.pageSize },
      };

      this.sb
        .getAllLoanInf(searchFilter)
        .pipe(takeUntil(this.destroyed$))
        .subscribe({
          next: (res) => this.handleSearchResponse(res, isViewAll),
          error: (err) => this.handleSearchError(err),
        });

      return;
    }

    this.sb
      .getAllLoanInf(searchParams)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res) => this.handleSearchResponse(res),
        error: (err) => this.handleSearchError(err),
      });
  }

  private handleSearchResponse(res: any, isViewAll = false): void {
    if (res.status === 200 && res.data) {
      this.loan = res.data.content;
      this.totalItems = res.data.totalElements;

      if (isViewAll) {
        this.pageSize = this.totalItems;
        if (!this.pageSizes.includes(this.totalItems)) {
          this.pageSizes = [...this.pageSizes, this.totalItems].sort((a, b) => a - b);
        }
        this.currentPage = 0;
      }
    } else {
      this.loan = [];
      this.totalItems = 0;
    }

    this.isLoading = false;
    this.cdr.detectChanges();
  }

  private handleSearchError(err: any): void {
    this.ts.showError('Lỗi tải dữ liệu', 'Errors');
    this.loan = [];
    this.isLoading = false;
    this.cdr.detectChanges();
    console.error(err);
  }

  // ======================================================
  // SEARCH ACTIONS
  // ======================================================
  onSearch(): void {
    if (!this.formGroup.get('areaCode')) return;
    this.globalSearchKeyword = '';
    this.isAdvance = true;
    this.loadData(true);
  }

  keyword!: string;
  onSearchChanged(dataSearch: SearchChangedEvent): void {
    if (this.keyword !== dataSearch.searchTerm) {
      this.isAdvance = false;
    }

    this.currentPage = dataSearch.paginator.pageIndex;
    this.pageSize = dataSearch.paginator.pageSize;
    this.keyword = dataSearch.searchTerm ?? "";

    const searchFilter = {
      filter: dataSearch.searchTerm ?? "",
      areaCodes: [...this.selectedAreas],
      orgCodes: this.selectedBranch,
      isAdvance: this.isAdvance,
      pageable: {
        page: this.currentPage,
        size: this.pageSize,
      },
    };

    this.sb
      .getAllLoanInf(searchFilter)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res) => this.handleSearchResponse(res),
        error: (err) => this.handleSearchError(err),
      });
  }

  // ======================================================
  // ROW CLICK
  // ======================================================
  onRowClick(row: any) {
    const formKey = 'loan-approval-form';
    const currentPath = this.router.url;
    const pathSegments = currentPath.split('/');
    if (pathSegments.length > 1) pathSegments.pop();
    const basePath = pathSegments.join('/');
    const routePath = `${basePath}/${formKey}`;

    const queryParams = {
      disable: true,
      disableButton: true,
      disableLuuVetTacVu: true,
      isShowTab: false,
      closeButton: 'Quay lại',
      loanReqCode: row.loanRequestCode,
      title: 'Thông tin đăng ký vay vốn',
      isViewDetail: true,
    };

    this.router.navigate([routePath], { queryParams });

    this.cdr.detectChanges();
  }

  // ======================================================
  // DOWNLOAD EXCEL
  // ======================================================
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

  downloadExcel(event: boolean): void {
    if (!event) return;

    const fileName = 'Hồ sơ đăng ký vay vốn';

    const params = this.isAdvance
      ? this.getSearchParams()
      : {
        filter: this.globalSearchKeyword,
        areaCodes: [...this.selectedAreas],
        orgCodes: this.selectedBranch,
        isAdvance: false,
        label: this.columns.map((c) => c.label),
        pageable: { page: this.currentPage, size: this.pageSize },
      };

    this.sb
      .downloadExcel(fileName, params)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res: any) => {
          if (res?.body) {
            this.saveFile(res.body, `${fileName}.xlsx`);
            this.ts.showSuccess('Tải xuống thành công');
          }
        },
        error: (err: any) => {
          this.ts.showError('Lỗi tải file', 'Errors');
          console.error(err);
        },
      });
  }

  // ======================================================
  // PAGINATION
  // ======================================================
  onPageChange(event: { pageIndex: number; pageSize: number }): void {
    this.currentPage = event.pageIndex;
    this.pageSize = event.pageSize;
    this.loadData();
  }

  // ======================================================
  // REFRESH
  // ======================================================
  onRefresh() {
    this.isAdvance = true;
    this.formGroup.patchValue({
      orgCode: '',
      areaCode: '',
      loanRequestCode: '',
      customerCode: '',
      fromDate: '',
      toDate: '',
    });

    this.isAdvance = false;
    this.globalSearchKeyword = '';
    this.loadData(true);
    this.isAdvance = false;
  }

  // ======================================================
  // INIT DATA (BRANCH & AREA)
  // ======================================================
  getAllBranch() {
    this.orgService
      .getAll()
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res) => {
          // handle array response
          this.lstOrgCode = res.data.map((item) => item.orgCode);

          for (const item of res.data) {
            this.selectedBranch.push(item.orgCode);
            this.listBranch.push({
              resourceName: item.orgName,
              resourceCode: item.orgCode,
            });
          }


          this.getAllArea(this.lstOrgCode);
        },
        error: (err) => {
          this.ts.showError('Lỗi tải thông tin chi nhánh', 'Errors');
          console.error(err);
        },
      });
  }

  getAllArea(orgCode: string[]) {
    console.log(orgCode);

  }

  // ======================================================
  // AREA / BRANCH FILTERS
  // ======================================================
  onChangeBranch(event: any) {
    this.orgCode = event.target.value;

    if (this.orgCode.length === 0) {
      this.formGroup.get('areaCode')?.disable();
      return;
    }

    this.formGroup.get('areaCode')?.enable();
    this.listAreasRight = this.listAreas.filter(
      (item) => item.resourceCode === '' || item.orgCode === this.orgCode
    );
  }

  onChangeAll(isChecked: boolean) {
    if (isChecked) {
      if (this.isAdvance) this.changeValueFormGroup();

      for (const item of this.listAreas) {
        this.selectedAreas.add(item.resourceCode);
      }

      this.isAdvance = false;
    } else {
      this.selectedAreas.clear();
    }

    this.loadData();
  }

  updateAreaChecked(area: any, checked: boolean) {
    if (checked) {
      if (this.isAdvance) this.changeValueFormGroup();
      this.selectedAreas.add(area.resourceCode);
    } else {
      this.selectedAreas.delete(area.resourceCode);
    }

    this.loadData();
  }

  isRowSelectedAll() {
    return this.selectedAreas.size !== 0;
  }

  isRowSelected(area: any) {
    return this.selectedAreas.has(area.resourceCode);
  }

  onChangeTreeBranch(event: any) {
    const branch = event.target.value;
    this.selectedBranch = [];

    if (branch === '') {
      this.selectedBranch = this.listBranch.map((i) => i.resourceCode);
      this.selectedAreas.clear();
      for (const a of this.listAreas) {
        this.selectedAreas.add(a.resourceCode);
      }
    } else {
      this.selectedBranch.push(branch);
      this.selectedAreas.clear();
      for (const a of this.listAreas) {
        if (a.orgCode === branch) {
          this.selectedAreas.add(a.resourceCode);
        }
      }
    }

    if (this.isAdvance) {
      this.changeValueFormGroup();
      this.isAdvance = false;
    }

    this.loadData();
  }

  changeValueFormGroup() {
    this.listAreasRight = [];
    this.formGroup.patchValue({
      loanRequestCode: '',
      customerCode: '',
      orgCode: '',
      fromDate: '',
      toDate: '',
      areaCode: '',
    });
  }

  // ======================================================
  // VIEW ALL
  // ======================================================
  onViewAll() {
    this.isLoading = true;
    this.isAdvance = true;
    this.formGroup.reset();
    this.isAdvance = false;
    this.currentPage = 0;
    this.pageSize = this.totalItems;
    this.loadData(false, true);
  }

  // ======================================================
  // VALIDATE
  // ======================================================
  validateFromDateLessThanToDate(
    formGroup: FormGroup
  ): ValidationErrors | null {
    const fromDate = new Date(formGroup.get('fromDate')?.value);
    const toDate = new Date(formGroup.get('toDate')?.value);

    if (fromDate && toDate && fromDate > toDate) return { dateRangeInvalid: true };
    return null;
  }

  toggleAreasExpand() {
    this.areasExpanded = !this.areasExpanded;
  }
}
