import { ProductProcessService } from '@/services/product-process.service';
import { CommonService } from '@/services/common.service';
import { Common } from '@/interfaces/common.interface';
import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatIconModule } from '@angular/material/icon';
import {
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
  ToastService
} from '@epas/core';
import { map, catchError, Observable, of } from 'rxjs';
import { LnmCfgProductDTO } from '@/interfaces/product-process.interface';
import { Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';

@Component({
  selector: 'app-product-process',
  imports: [
    TitleFlexComponent,
    LayoutSidebarDynamicComponent,
    MatCheckboxModule,
    MatIconModule,
    TbBeComponent,
    BtnComponent
  ],
  templateUrl: './product-process.component.html',
})
export class ProductProcessComponent implements OnInit {

  private readonly commonService = inject(CommonService);
  private readonly productProcessService = inject(ProductProcessService);
  private readonly ts = inject(ToastService)
  private readonly dialog = inject(MatDialog);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly router = inject(Router);


  title: string = 'Danh mục';
  subtitle: string = 'Sản phẩm tín dụng';
  listProductType: Common[] = [];
  listSeletectedProductType: string[] = [];
  areasExpandedProduct: boolean = true;
  isLoading: boolean = false;
  tableData: LnmCfgProductDTO[] = [];
  pageSize = 10;
  totalItems = 0;
  currentPage = 0;
  keyword: string = '';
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
    { key: 'lnmProductCode', label: 'Mã sản phẩm' },
    { key: 'lnmProductName', label: 'Tên sản phẩm' },
    { key: 'commonName', label: 'Loại vay' },
    { key: 'interestRateName', label: 'Loại lãi suất' }
  ];

  actions: ActionTbbeConfig[] = [
    {
      type: 'edit',
      onClick: (row: LnmCfgProductDTO) => this.openEditModel(row),
    },
    {
      type: 'delete',
      onClick: (row: LnmCfgProductDTO) => this.openConfirmDelete(row),
    },
  ];


  ngOnInit(): void {
    this.loadCommonByParentCode('CM120').subscribe((data) => {
      const mapped = data.map(c => ({
        ...c,
        isChecked: true
      }));
      const codes = mapped.map(c => c.commonCode);
      this.listProductType = mapped;
      this.listSeletectedProductType = codes;
      this.loadData();
    });


  }

  loadCommonByParentCode(commTypeCode: string): Observable<any[]> {
    return this.commonService.getAllByTypeCode(commTypeCode).pipe(
      map((res) => res || []),
      catchError((err) => {
        console.error('Error fetching data:', err);
        return of([]);
      }),
    );
  }

  isAllChildChecked(list: Common[]) {
    return list.every(i => i.isChecked);
  }

  onToggleAllChild(list: Common[], checked: boolean) {
    for (const i of list) {
      i.isChecked = checked;
    }

    this.listSeletectedProductType = list.filter(g => g.isChecked).map(g => g.commonCode);
    this.loadData();
  }

  onChildChecked(item: Common, checked: boolean) {
    item.isChecked = checked;
    this.listSeletectedProductType = this.listProductType.filter(g => g.isChecked).map(g => g.commonCode);
    this.loadData();
  }

  toggleAreasExpand() {
    this.areasExpandedProduct = !this.areasExpandedProduct;
  }

  loadData() {
    this.isLoading = true;
    const pageable = { page: this.currentPage, size: this.pageSize };
    this.productProcessService.search(pageable, this.keyword, this.listSeletectedProductType).subscribe({
      next: (res) => {
        this.isLoading = false;
        if (res.status === 200) {

          this.tableData = res.data.content || [];
          this.totalItems = res.data.totalElements || 0;
        }
      },
      error: (err) => {
        this.isLoading = false;
        this.ts.showError(err.message || err.error.message
        );
      }
    });
  }

  openConfirmDelete(row: LnmCfgProductDTO) {
    const sizeModal = MODAL_SIZE.XS;
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: sizeModal.width,
      height: sizeModal.height,
    });
    dialogRef.afterClosed().subscribe({
      next: (res) => {
        if (res) {
          this.delete(row);
        }
      },
    });
  }

  delete(row: LnmCfgProductDTO) {
    this.productProcessService.delete(row.id).subscribe({
      next: () => {
        this.loadData();
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.ts.showError(err.error.message, "ERROR");
        this.cdr.detectChanges();
      }
    })
  }

  openEditModel(row: LnmCfgProductDTO) {
    const queryParams = {
      layout: false,
      id: row.id
    };

    this.router.navigate(['loan/product-process/adjust/init'], { queryParams });
  }

  openView(row: LnmCfgProductDTO) {
    const queryParams = {
      id: row.id,
    };

    this.router.navigate(['loan/product-process/info/detail'], { queryParams });
  }

  onSearchChange(dataSearch: SearchChangedEvent) {
    this.currentPage = dataSearch.paginator.pageIndex;
    this.pageSize = dataSearch.paginator.pageSize;
    this.keyword = dataSearch.searchTerm ?? '';
    this.loadData();
  }

  onAdd() {
    const queryParams = {
      layout: false,
    };

    this.router.navigate(['loan/product-process/register/init'], { queryParams });
  }

  onExportExcel(): void {
    console.log('this.tableData', this.tableData);
    const exportData = this.tableData.length > 0 ? this.tableData : [];
    if (exportData.length === 0) return;

    this.productProcessService.exportExcel(exportData).subscribe({
      next: (blob: Blob) => {
        const url = globalThis.URL.createObjectURL(blob);

        const a = document.createElement('a');
        a.href = url;
        a.download = 'Danh_sach_san_pham.xlsx';
        a.click();

        globalThis.URL.revokeObjectURL(url);
      },
      error: () => {
        this.ts.showError('Xuất Excel thất bại');
      },
    });
  }
}
