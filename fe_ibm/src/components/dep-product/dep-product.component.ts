import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, DestroyRef, inject, OnInit } from '@angular/core';
import { MatCheckboxChange, MatCheckboxModule } from '@angular/material/checkbox';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatExpansionModule } from '@angular/material/expansion';
import { FormBuilder, FormGroup, ReactiveFormsModule, FormControl } from '@angular/forms';
import {
  ColumnsTbbeConfig,
  SearchChangedEvent,
  TbBeComponent,
  TbbeConfig,
  ToastService,
  BtnComponent,
  LayoutSidebarDynamicComponent,
  FormFieldComponent,
  MODAL_SIZE,
  TitleFlexComponent,
  PageResponse,
  ActionTbbeConfig,
  Action,
  ConfirmDialogComponent,
} from '@epas/core';
import { MatDialog } from '@angular/material/dialog';
import { ReplaySubject } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DepProductService } from '@/services/dep-product.service';
import { CommonService } from '@/services/common.service';
import { DepProductModel } from '@/interfaces/dep-product.interface';
import { DepProductGeneralInfoComponent } from './dep-product-general-info/dep-product-general-info.component';


@Component({
  selector: 'app-dep-product',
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
    FormFieldComponent,
    TitleFlexComponent
  ],
  templateUrl: './dep-product.component.html',
  styleUrl: './dep-product.component.scss',
  standalone: true
})
export class DepProductComponent implements OnInit{
  private readonly md = inject(MatDialog);
  private readonly depProductService = inject(DepProductService);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly ts = inject(ToastService);
  private readonly fb = inject(FormBuilder);
  private readonly commonService = inject(CommonService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly destroyed$: ReplaySubject<false> = new ReplaySubject(1);

  readonly title = 'Danh mục';
  readonly subtitle = 'Sản phẩm tiền gửi TCTD khác';
  isLoading = true;
  depProduct: DepProductModel[] = [];
  get tableData(): DepProductModel[] {
    return this.depProduct;
  }
  formGroup!: FormGroup;
  pageSize = 10;
  pageIndex = 0;
  totalItems = 0;
  pageSizes = [5, 10, 25, 100];
  globalSearchKeyword = '';
  // ================= TABLE =================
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
    { key: 'ibmDepProductCode', label: 'Mã sản phẩm',},
    { key: 'ibmDepProductName', label: 'Tên sản phẩm' },
    { key: 'ibmDepProductTypeName', label: 'Loại tiền gửi' },
    { key: 'interestPaymentMethodName', label: 'Hình thức nhận lãi' },
    { key: 'interestRateTypeName', label: 'Loại lãi suất' },
  ];

  // ================= LIST DATA =================
  depProductTypeList: { ibmDepProductCode: string; ibmDepProductName?: string }[] = [];
  ibmDepProductTypeCodesExpanded = false;
  depProductTypeListExpanded = false;

  // ================= TREE =================
  isSelectAll = true;
  depProductTypeListTree: string[] = [];

  actions: ActionTbbeConfig[] = [
    {
      type: 'edit',
      onClick: (row: DepProductModel) => this.openModal(row, Action.EDIT),
    },
    {
      type: 'delete',
      onClick: (row: DepProductModel) => this.openConfirmDelete(row),
    },
  ];

  ngOnInit(): void {
    this.getIbmDepProductTypeCode();
    this.initForm();
    this.loadData();
  }

  initForm(): void {
    this.formGroup = this.fb.group({
      customerCode: [''],
      customerName: [''],
      identificationId: [''],
      mobileNumber: [''],
      orgCode: [''],
    });
  }

  toggleAllDepProductType(checked: boolean): void {
    if (checked) {
      this.depProductTypeListTree = (this.depProductTypeList || [])
        .map(a => a.ibmDepProductCode)
        .filter((code): code is string => !!code);
    } else {
      this.depProductTypeListTree = [];
    }
    this.loadData();
  }

  openConfirmDelete(row: DepProductModel) {
    const dialogRef = this.md.open(ConfirmDialogComponent, {
      ...MODAL_SIZE.XS,
    });
    dialogRef.afterClosed().subscribe({
      next: (res: any) => {
        if (res) {
          this.deleteItem(row.id);
        }
      },
    });
  }

  deleteItem(id: string): void {
    this.depProductService.delete(id).subscribe({
      next: () => {
        this.pageIndex = 0;
        this.pageSize = 10;
        this.loadData();
        this.ts.showSuccess('Xóa thành công!', 'Thành công');
      },
      error: () => {
        this.ts.showError('Xóa sản phẩm thất bại!');
      },
    });
  }

  loadData(): void {
    this.isLoading = true;
    const pageable = {
      page: this.pageIndex,
      size: this.pageSize,
    };
    this.depProductService
      .search(this.globalSearchKeyword, this.depProductTypeListTree, pageable)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (res) => this.handleSearchResponse(res?.data),
        error: () => this.handleSearchError(),
      });
  }

  private handleSearchResponse(res?: PageResponse<DepProductModel[]>): void {
    this.depProduct =
      res?.content?.map((i: DepProductModel) => ({
        ...i,
      })) ?? [];
    this.totalItems = res?.totalElements ?? 0;
    this.isLoading = false;
    this.cdr.detectChanges();
  }

  private handleSearchError(): void {
    this.ts.showError('Lỗi tải dữ liệu', 'Errors');
    this.depProduct = [];
    this.isLoading = false;
    this.cdr.detectChanges();
  }

  onRowClick(row: DepProductModel): void { }


  getControl(controlName: string): FormControl {
    return this.formGroup.get(controlName) as FormControl;
  }

  getIbmDepProductTypeCode(): void {
    this.commonService.getAllByTypeCode('CM134').subscribe({
      next: (res: any) => {
        this.depProductTypeList = res.map((item: any) => ({
          ibmDepProductCode: item.commonCode,
          ibmDepProductName: item.commonName,
        }));
        this.depProductTypeListTree = this.depProductTypeList.map(item => item.ibmDepProductCode);
        this.loadData();
      },
    });
  }

  onSearchChanged(dataSearch: SearchChangedEvent): void {
    this.globalSearchKeyword = dataSearch.searchTerm || '';
    this.pageIndex = dataSearch.paginator.pageIndex;
    this.pageSize = dataSearch.paginator.pageSize;
    this.loadData();
  }

  onSearchTreeByDepProductType(typeCode: string, change: MatCheckboxChange): void {
    const checked = change.checked;
    const exists = this.depProductTypeListTree.includes(typeCode);

    if (checked && !exists) {
      this.depProductTypeListTree = [...this.depProductTypeListTree, typeCode];
    } else if (!checked && exists) {
      this.depProductTypeListTree = this.depProductTypeListTree.filter(code => code !== typeCode);
    }
    this.loadData();
  }

  downloadExcel(event: boolean) {
    if (event) {
      const fileName = 'San-pham-tien-gui';

      this.depProductService.export(fileName).subscribe({
        next: (res: any) => {
          const blob = res.body as Blob;
          this.saveFile(blob, fileName.concat('.xlsx'));
        },
        error: () => {
          this.handleSearchError();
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

  onAdd() {
    this.openModal(null, Action.ADD);
  }

  onView(row: DepProductModel) {
    this.openModal(row, Action.VIEW);
  }

  openModal(data?: any, action?: string) {
    const dialogRef = this.md.open(DepProductGeneralInfoComponent, {
      data: { data, action: action },
      ...MODAL_SIZE.LARGE,
      autoFocus: false,
    });
    dialogRef.afterClosed().subscribe({
      next: (res) => {
        if (res) {
          this.pageIndex = 0;
          this.loadData();
        }
      },
    });
  }
}
