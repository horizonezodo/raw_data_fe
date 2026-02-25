import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, DestroyRef, inject, OnInit } from '@angular/core';
import { MatCheckboxChange, MatCheckboxModule } from '@angular/material/checkbox';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatExpansionModule } from '@angular/material/expansion';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { forkJoin } from 'rxjs';

import {
  BtnComponent,
  ColumnsTbbeConfig,
  LayoutSidebarDynamicComponent,
  PageResponse,
  SearchChangedEvent,
  TbBeComponent,
  TbbeConfig,
  TitleFlexComponent,
  ToastService,
} from '@epas/core';
import { ProfileService } from '@/services/profile.service';
import { CtgComAreaService } from '@/services/ctg-com-area.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CtgComAreaDto, CtgInfWardDto } from '@/interfaces/ctg-com-area.interface';
import { CrmCommonService } from '@/services/crm-common.service';
import { CustomerProfileExcelDto } from '@/interfaces/customer-register.interface';
import { CustomerSearchRequestDto } from '@/interfaces/profile.interface';
import { CustomerInfoService } from '@/services/customer-info.service';

@Component({
  selector: 'app-customer-info',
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
    TitleFlexComponent,
  ],
  templateUrl: './customer-info.component.html',
})
export class CustomerInfoComponent implements OnInit {
  // ================= DI (Angular 20) =================
  private readonly router = inject(Router);
  private readonly profileService = inject(ProfileService);
  private readonly custInfoService = inject(CustomerInfoService);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly ts = inject(ToastService);
  private readonly fb = inject(FormBuilder);
  private readonly commonService = inject(CrmCommonService);
  private readonly ctgInfAreaService = inject(CtgComAreaService);
  private readonly destroyRef = inject(DestroyRef);

  selectedRows: any[] = [];

  // ================= BASIC =================
  readonly title = 'Hồ sơ khách hàng';
  readonly subtitle = 'Danh sách khách hàng';

  isLoading = true;
  profile: CustomerProfileExcelDto[] = [];

  sidebarFormGroup!: FormGroup;

  pageSize = 10;
  pageIndex = 0;
  totalItems = 0;
  pageSizes = [5, 10, 25, 100];

  globalSearchKeyword = '';
  searchSource: 'sidebar' | 'advanced' = 'advanced';
  sidebarOrgCode: string = '';

  // ================= TABLE =================
  tbConfig: TbbeConfig = {
    select: true,
    sort: true,
    paginator: true,
    downloadExcel: true,
    viewColumn: true,
    search: true,
    stt: true,
    emitOnSortChange: false,
    selectedOne: true,
  };

  columns: ColumnsTbbeConfig[] = [
    {
      key: 'customerCode',
      label: 'Mã khách hàng',
      type: 'link',
      onClick: (row: CustomerProfileExcelDto) => this.onRowClick(row),
    },
    { key: 'customerName', label: 'Tên khách hàng', width: '150px' },
    { key: 'customerType', label: 'Loại KH', width: '60px' },
    { key: 'mobileNumber', label: 'Số di động' },
    { key: 'identificationId', label: 'CCCD/ĐKKD' },
    { key: 'address', label: 'Địa chỉ', width: '300px' },
  ];

  // ================= LIST DATA =================
  listBranch: { name: string; value: string }[] = [{ name: '--- Chọn chi nhánh ---', value: '' }];
  listCustomerTypes: { name: string; value: string }[] = [];
  checkedCustomerTypes: Record<string, boolean> = {};

  customerTypesExpanded = false;
  areasExpanded = false;

  // ================= TREE =================
  wards: CtgInfWardDto[] = [];
  areas: CtgComAreaDto[] = [];
  areaListTree: string[] = [];
  sizeAreaTree = 0;
  isSelectAll = true;

  // ================= LIFECYCLE =================
  ngOnInit(): void {
    this.initForm();
    this.initSidebarAndLoadData();
  }

  // ================= INIT FORM =================
  initForm(): void {
    this.sidebarFormGroup = this.fb.group({
      orgCode: [''],
      areaCodes: [[]],
      customerTypes: [[]],
    });

    this.sidebarFormGroup
      .get('orgCode')
      ?.valueChanges.pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((orgCode) => {
        this.searchSource = 'sidebar';
        this.sidebarOrgCode = (orgCode as string) || '';
        this.getListWard((orgCode as string) || '', () => {
          this.loadData(true);
        });
      });
  }

  // ================= API =================
  getListWard(orgCode: string, onComplete?: () => void): void {
    this.ctgInfAreaService
      .getListWardByOrg(orgCode)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (res: any) => {
          this.wards = res.data;
          this.getListAreaByWard(onComplete);
        },
        error: () => {
          this.ts.showError('Lỗi tải dữ liệu phường/xã', 'Errors');
          if (onComplete) {
            onComplete();
          }
        },
      });
  }

  getListAreaByWard(onComplete?: () => void): void {
    this.ctgInfAreaService
      .getListAreaByWard()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (res: any) => {
          this.areas = res.data || [];
          const wardCodes = new Set(this.wards.map((w) => w.wardCode));
          const relevantAreas = this.areas.filter(
            (a) => a.wardCode && wardCodes.has(a.wardCode),
          );
          this.areaListTree = relevantAreas.map((a) => a.areaCode!);
          this.sizeAreaTree = this.areaListTree.length;
          this.isSelectAll = true; // By default, all areas of the new branch are selected
          this.cdr.detectChanges();

          if (onComplete) {
            onComplete();
          }
        },
        error: (err) => {
          this.ts.showError('Lỗi tải dữ liệu khu vực', err);
          // On error, clear the list and proceed
          this.areas = [];
          this.areaListTree = [];
          this.sizeAreaTree = 0;
          this.isSelectAll = false;
          this.cdr.detectChanges();
          if (onComplete) {
            onComplete();
          }
        },
      });
  }
  // ================= SEARCH =================
  private getSearchParams(): CustomerSearchRequestDto {
    // 2. Lấy giá trị từ Sidebar Form
    const sidebarVal = this.sidebarFormGroup.value;

    // 3. Xử lý logic Customer Types (giữ nguyên logic cũ của bạn để lấy list đã check)
    const sidebarCustomerTypes = sidebarVal.customerTypes || [];
    const selectedCustomerTypes =
      sidebarCustomerTypes.length > 0
        ? sidebarCustomerTypes
        : Object.keys(this.checkedCustomerTypes).filter((key) => this.checkedCustomerTypes[key]);

    // 4. Xử lý logic OrgCode (Ưu tiên sidebarOrgCode đã lưu khi change)
    const currentOrgCode = sidebarVal.orgCode || '';

    // 5. Xử lý logic AreaCodes (Lấy từ cây khu vực đã chọn)
    // Nếu đang ở mode 'advanced' mà muốn bỏ qua area thì bạn có thể check this.searchSource
    // Tuy nhiên, thường thì search Dto sẽ gửi tất cả filter hiện có.
    const selectedAreaCodes = this.areaListTree || [];

    // 6. Map sang Dto

    // (Optional) Logic cũ của bạn có phân chia source.
    // Nếu muốn khi search Advanced thì bỏ qua các filter sidebar (hoặc ngược lại),
    // bạn có thể thêm điều kiện if (this.searchSource === 'sidebar') tại đây để reset các field khác về null.
    // Nhưng với Dto, gửi tất cả lên server xử lý thường là cách tốt nhất.

    return {
      // Search chung (từ ô search trên header bảng hoặc sidebar)
      keyword: this.globalSearchKeyword || '',

      // Filter Sidebar
      orgCode: currentOrgCode,
      areaCodes: selectedAreaCodes,
      customerTypes: selectedCustomerTypes,
    };
  }

  loadData(reset = false): void {
    this.isLoading = true;
    if (reset) {
      this.pageIndex = 0;
    }

    // Lấy Dto đã map
    const searchDto = this.getSearchParams();

    // để nhận vào 1 object Dto thay vì các tham số lẻ (types, keyword...).
    this.custInfoService
      .search(searchDto, this.pageIndex, this.pageSize)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (res: PageResponse<CustomerProfileExcelDto[]>) => this.handleSearchResponse(res),
        error: () => this.handleSearchError(),
      });
  }

  downloadExcel(event: boolean) {
    if (event) {
      const searchDto = this.getSearchParams();
      const fileName = 'Danh sách hồ sơ khách hàng';

      this.custInfoService
        .exportExcel(searchDto, 'all', this.pageIndex, this.pageSize)
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({
          next: (blob: Blob) => {
            this.saveFile(blob, fileName.concat('.xlsx'));
          },
          error: (err: any) => {
            this.ts.showError('Lỗi tải file', err);
          },
        });
    }
  }

  private handleSearchResponse(res: PageResponse<CustomerProfileExcelDto[]>): void {
    this.profile =
      res?.content?.map((i: CustomerProfileExcelDto) => ({
        ...i,
        customerType: this.convertCustomerType(i.customerType || ''),
      })) ?? [];
    this.totalItems = res?.totalElements ?? 0;
    this.isLoading = false;
    this.cdr.detectChanges();
  }

  private handleSearchError(): void {
    this.ts.showError('Lỗi tải dữ liệu', 'Errors');
    this.profile = [];
    this.isLoading = false;
    this.cdr.detectChanges();
  }

  // ================= UTIL =================
  private convertCustomerType(code: string): string {
    switch (code) {
      case 'CM007.001':
        return 'Cá nhân';
      case 'CM007.002':
        return 'Tổ chức';
      default:
        return code;
    }
  }

  onRowClick(row: CustomerProfileExcelDto): void {
    if (!row.customerCode) return;
    const queryParams = {
      layout: false,
      redirect: "crm/customer/info"
    };
    this.router.navigate(['crm/customer/info', row.customerCode], { queryParams });
  }

  onOrgCodeChange(event?: Event): void {
    const orgCode = (event?.target as HTMLSelectElement)?.value || '';
    this.getListWard(orgCode);
  }

  toggleAreasExpand() {
    this.areasExpanded = !this.areasExpanded;
  }
  onSearchChanged(dataSearch: SearchChangedEvent): void {
    this.globalSearchKeyword = dataSearch.searchTerm || '';
    this.pageIndex = dataSearch.paginator.pageIndex;
    this.pageSize = dataSearch.paginator.pageSize;
    this.loadData(false);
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

  isAllCustomerTypesChecked(): boolean {
    if (!this.listCustomerTypes || this.listCustomerTypes.length <= 1) return false;
    return this.listCustomerTypes.slice(1).every((type) => this.checkedCustomerTypes[type.value]);
  }

  toggleAllCustomerTypes(checked: boolean) {
    if (this.listCustomerTypes && this.listCustomerTypes.length > 1) {
      for (const type of this.listCustomerTypes.slice(1)) {
        this.checkedCustomerTypes[type.value] = checked;
      }
      this.updateCustomerTypeForm();
      this.searchSource = 'sidebar';
      this.loadData(true);
    }
  }

  updateCustomerTypeForm() {
    const selectedTypes = Object.keys(this.checkedCustomerTypes).filter(
      (key) => this.checkedCustomerTypes[key],
    );
    this.sidebarFormGroup.get('customerTypes')?.setValue(selectedTypes);
  }

  toggleCustomerTypesExpand() {
    this.customerTypesExpanded = !this.customerTypesExpanded;
  }

  onCustomerTypeCheckboxChange(typeValue: string, checked: boolean) {
    this.checkedCustomerTypes[typeValue] = checked;
    this.updateCustomerTypeForm();
    this.searchSource = 'sidebar';
    this.loadData(true);
  }

  toggleAllAreas(checked: boolean): void {
    if (checked) {
      this.areaListTree = this.areas
        .filter((area) => !!area.wardCode)
        .map((area) => area.areaCode!);
    } else {
      this.areaListTree = [];
    }
    this.searchSource = 'sidebar';
    this.loadData(true);
  }

  isWardSelected(wardCode: string): boolean {
    if (!this.areas || !Array.isArray(this.areas)) return false;

    const wardAreas = this.areas.filter((area) => area.wardCode === wardCode);

    return (
      wardAreas.length > 0 && wardAreas.every((area) => this.areaListTree.includes(area.areaCode!))
    );
  }

  initWardTree(wardCode: string, checked: boolean): void {
    // Lấy tất cả area thuộc ward đó
    const relatedAreas = this.areas.filter((area) => area.wardCode === wardCode);

    if (checked) {
      // Thêm tất cả areaCode nếu chưa có
      for (const area of relatedAreas) {
        const areaCode = area.areaCode;
        if (areaCode && !this.areaListTree.includes(areaCode)) {
          this.areaListTree.push(areaCode);
        }
      }
    } else {
      // Bỏ tất cả areaCode ra khỏi danh sách
      this.areaListTree = this.areaListTree.filter(
        (code) => !relatedAreas.some((area) => area.areaCode === code),
      );
    }

    this.isSelectAll = this.areaListTree.length >= this.sizeAreaTree;

    this.searchSource = 'sidebar';
    this.loadData(true);
  }

  onSearchTreeByArea(areaCode: string, event: MatCheckboxChange) {
    if (event.checked) {
      if (!this.areaListTree.includes(areaCode)) {
        this.areaListTree.push(areaCode);
      }
    } else {
      this.areaListTree = this.areaListTree.filter((item) => item !== areaCode);
    }

    this.isSelectAll = this.areaListTree.length >= this.sizeAreaTree;

    this.searchSource = 'sidebar';
    this.loadData(true);
  }

  onRegisterInit(): void {
    const queryParams = {
      layout: false,
    };

    this.router.navigate(['crm/customer/register/init'], { queryParams });
  }

  onAdjustInit(): void {
    const queryParams = {
      customerCode: this.selectedRows[0].customerCode,
      layout: false,
    };

    if (this.selectedRows.length > 0) {
      this.router.navigate(['crm/customer/adjust/init'], { queryParams });
    }
  }

  onSelectedChange(selected: any[]): void {
    this.selectedRows = selected;
  }

  initSidebarAndLoadData() {
    // Hiển thị loading trong lúc chờ tất cả dữ liệu sidebar
    this.isLoading = true;

    // Gọi song song 3 API: Chi nhánh, Loại khách hàng, Phường xã (theo orgCode rỗng mặc định)
    forkJoin({
      branches: this.commonService.getOrganizations(),
      types: this.profileService.listCustomerType(),
      wards: this.ctgInfAreaService.getListWardByOrg(''), // Mặc định load tất cả hoặc theo logic ban đầu
    }).subscribe({
      next: (res: any) => {
        // 1. XỬ LÝ CHI NHÁNH
        if (res.branches?.data) {
          this.listBranch = res.branches.data.map((item: any) => ({
            name: item.orgName,
            value: item.orgCode,
          }));
        }

        // 2. XỬ LÝ LOẠI KHÁCH HÀNG
        if (res.types?.status === 200 && res.types?.data) {
          const data = (res.types.data as any[]).map((item) => ({
            name: item.commonName,
            value: item.commonCode,
          }));
          this.listCustomerTypes = [{ name: '--- Chọn loại khách hàng ---', value: '' }, ...data];

          // Logic check default (bỏ item đầu tiên)
          this.checkedCustomerTypes = {};
          if (this.listCustomerTypes.length > 1) {
            for (const type of this.listCustomerTypes.slice(1)) {
              this.checkedCustomerTypes[type.value] = true;
            }
          }
          // Cập nhật form control để đồng bộ
          this.updateCustomerTypeForm();
        }

        // 3. XỬ LÝ PHƯỜNG/XÃ (WARDS)
        if (res.wards?.data) {
          this.wards = res.wards.data;
        }

        // 4. TIẾP TỤC GỌI API KHU VỰC (AREAS) - Do phụ thuộc vào Wards
        // (Nếu API này không phụ thuộc input từ Ward thì có thể đưa lên forkJoin luôn)
        this.ctgInfAreaService.getListAreaByWard().subscribe({
          next: (areaRes: any) => {
            if (areaRes?.data) {
              this.areas = areaRes.data;
              // Logic mặc định chọn tất cả khu vực
              this.areaListTree = this.areas.filter((a) => !!a.wardCode).map((a) => a.areaCode!);
              this.sizeAreaTree = this.areaListTree.length;
              this.isSelectAll = true;
            }

            // ===> QUAN TRỌNG: TẤT CẢ ĐÃ XONG, GIỜ MỚI GỌI SEARCH <===
            this.loadData(true);
          },
          error: (err) => {
            this.ts.showError('Lỗi lấy danh sách khu vực', err);
            this.loadData(true); // Vẫn load data dù lỗi khu vực
          },
        });
      },
      error: (err) => {
        this.ts.showError('Lỗi khởi tạo dữ liệu ban đầu', err);
        this.loadData(true); // Fallback để không bị treo loading
      },
    });
  }
}
