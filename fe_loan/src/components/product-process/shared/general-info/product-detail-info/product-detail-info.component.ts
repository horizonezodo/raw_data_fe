import { Component, EventEmitter, Input, Output, OnInit, OnChanges, SimpleChanges, inject } from '@angular/core';
import { FormGroup, FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatDialog } from '@angular/material/dialog';
import {
  MODAL_SIZE,
  TbBeComponent,
  TbbeConfig,
  ColumnsTbbeConfig,
  ActionTbbeConfig,
  SearchChangedEvent,
  HeaderButtonConfig,
} from '@epas/core';
import { ProductDetailDialogComponent } from '../../dialogs/product-detail-dialog/product-detail-dialog.component';
import { LnmTxnProductDtlDTO } from '@/interfaces/product-process.interface';
import { CommonService } from '@/services/common.service';
import { BaseRateService } from '@/services/base-rate.service';
import { Common } from '@/interfaces/common.interface';
import { Observable, map, catchError, of, forkJoin } from 'rxjs';
import { ProductProcessService } from '@/services/product-process.service';
import { ToastrService } from 'ngx-toastr';

export interface ProductDetailInfoDTO extends Partial<LnmTxnProductDtlDTO> {
  // Additional fields for display names
  interestCalcMethodName?: string;
  interestDateMethodName?: string;
  interestBaseCodeName?: string;
}

@Component({
  selector: 'app-product-detail-info',
  imports: [
    CommonModule,
    FormsModule,
    MatIconModule,
    MatButtonModule,
    MatProgressBarModule,
    TbBeComponent
  ],
  templateUrl: './product-detail-info.component.html',
})
export class ProductDetailInfoComponent implements OnInit, OnChanges {
  @Input() formBasicInfo!: FormGroup;
  @Input() isView = false;
  @Input() initialDetails?: LnmTxnProductDtlDTO[];
  @Input() auditMode = false;
  @Output() detailsChange = new EventEmitter<LnmTxnProductDtlDTO[]>();

  private readonly dialog = inject(MatDialog);
  private readonly commonService = inject(CommonService);
  private readonly baseRateService = inject(BaseRateService);
  private readonly productProcessService = inject(ProductProcessService);
  private readonly ts = inject(ToastrService);

  keyword = '';
  pageIndex = 0;
  pageSize = 10;
  totalItems = 0;

  detailInfos: ProductDetailInfoDTO[] = [];
  tableData: ProductDetailInfoDTO[] = [];

  // Selected row for highlighting
  selectedRowIndex: number | null = null;

  // Lookup maps for names
  private readonly interestCalcMethodMap: Map<string, string> = new Map();
  private readonly interestDateMethodMap: Map<string, string> = new Map();
  private readonly interestBaseCodeMap: Map<string, string> = new Map();

  // TbBe configuration
  get tbConfig(): TbbeConfig {
    return {
      select: false,
      sort: false,
      paginator: false,
      downloadExcel: this.isView || this.auditMode,
      viewColumn: this.isView || this.auditMode,
      search: true,
      stt: true,
      emitOnSortChange: false,
      selectedOne: false,
      showHeader: true,
      showTotalRecord: true,
    };
  }

  columns: ColumnsTbbeConfig[] = [
    {
      key: 'effectiveDate',
      label: 'Từ ngày',
      type: 'date',
      format: 'dd/MM/yyyy'
    },
    {
      key: 'interestCalcMethodDisplay',
      label: 'PP tính lãi'
    },
    {
      key: 'interestDateMethodDisplay',
      label: 'PP lấy ngày tính lãi'
    },
    {
      key: 'interestBaseCodeDisplay',
      label: 'Cơ sở tính lãi'
    },
  ];

  get actions(): ActionTbbeConfig[] {
    if (this.isView) {
      return [];
    }
    return [
      {
        type: 'edit',
        onClick: (row: ProductDetailInfoDTO) => this.editRowByRow(row)
      },
      {
        type: 'delete',
        onClick: (row: ProductDetailInfoDTO) => this.removeRowByRow(row)
      },
    ];
  }

  ngOnInit(): void {
    this.loadLookupData();
    this.buildHeaderButtons();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['isView'] || changes['auditMode']) {
      this.buildHeaderButtons();
    }
    if (changes['initialDetails']) {
      if (this.interestCalcMethodMap.size > 0 && this.interestDateMethodMap.size > 0) {
        this.loadInitialData();
      }
    }
  }

  headerButtons: HeaderButtonConfig[] = [];

  private buildHeaderButtons() {
    this.headerButtons = [
      {
        key: 'add',
        label: 'Thêm mới',
        customType: 'add',
        visible: !this.isView && !this.auditMode,
        onClick: this.handleAddClick
      }
    ];
  }

  private readonly handleAddClick = () => {
    this.addNewDetail();
  };


  loadLookupData(): void {
    forkJoin({
      interestCalcMethods: this.loadCommonByParentCode('CM123'),
      interestDateMethods: this.loadCommonByParentCode('CM124'),
      baseRates: this.baseRateService.getAll().pipe(
        catchError((err) => {
          console.error('Error loading base rates:', err);
          return of([]);
        })
      )
    }).subscribe({
      next: ({ interestCalcMethods, interestDateMethods, baseRates }) => {
        // Build lookup maps
        for (const item of interestCalcMethods) {
          this.interestCalcMethodMap.set(item.commonCode, item.commonName);
        }
        for (const item of interestDateMethods) {
          this.interestDateMethodMap.set(item.commonCode, item.commonName);
        }
        for (const item of baseRates) {
          this.interestBaseCodeMap.set(item.baseRateCode || '', item.baseRateName || '');
        }

        // Load initial data after lookup data is ready
        this.loadInitialData();
      },
      error: (err) => {
        console.error('Error loading lookup data:', err);
        // Still try to load initial data even if lookup fails
        this.loadInitialData();
      }
    });
  }

  loadCommonByParentCode(commTypeCode: string): Observable<Common[]> {
    return this.commonService.getAllByTypeCode(commTypeCode).pipe(
      map((res) => res || []),
      catchError((err) => {
        console.error('Error fetching common data:', err);
        return of([]);
      }),
    );
  }

  loadInitialData(): void {
    if (this.initialDetails && this.initialDetails.length > 0) {
      this.detailInfos = this.initialDetails.map(detail => this.mapToDisplayDTO(detail));
    } else {
      this.detailInfos = [];
    }
    this.updateTableData();
    this.emitDetailsChange();
  }

  updateTableData(): void {
    this.totalItems = this.filteredInfos.length;
    const startIndex = this.pageIndex * this.pageSize;
    this.tableData = this.pagedInfos.map((info, index) => ({
      ...info,
      _index: startIndex + index,
      interestCalcMethodDisplay: info.interestCalcMethodName || info.interestCalcMethod || '',
      interestDateMethodDisplay: info.interestDateMethodName || info.interestDateMethod || '',
      interestBaseCodeDisplay: info.interestBaseCodeName || info.interestBaseCode || '',
    }));
  }

  private mapToDisplayDTO(detail: LnmTxnProductDtlDTO): ProductDetailInfoDTO {
    return {
      ...detail,
      interestCalcMethodName: detail.interestCalcMethod
        ? this.interestCalcMethodMap.get(detail.interestCalcMethod) || detail.interestCalcMethod
        : '',
      interestDateMethodName: detail.interestDateMethod
        ? this.interestDateMethodMap.get(detail.interestDateMethod) || detail.interestDateMethod
        : '',
      interestBaseCodeName: detail.interestBaseCode
        ? this.interestBaseCodeMap.get(detail.interestBaseCode) || detail.interestBaseCode
        : ''
    };
  }

  getDetailsForSave(): LnmTxnProductDtlDTO[] {
    return this.detailInfos.map(info => ({
      id: info.id,
      effectiveDate: info.effectiveDate,
      principalGraceDay: info.principalGraceDay,
      interestGraceDay: info.interestGraceDay,
      maturityDateRule: info.maturityDateRule,
      interestPaymentMethod: info.interestPaymentMethod,
      isAccruedCalc: info.isAccruedCalc ? 1 : 0,
      interestCalcMethod: info.interestCalcMethod,
      interestBaseCode: info.interestBaseCode,
      isInterestDiffMgmt: info.isInterestDiffMgmt ? 1 : 0,
      interestDateMethod: info.interestDateMethod,
      interestStartMethod: info.interestStartMethod,
      overdueCheckCond: info.overdueCheckCond,
      overdueInterestType: info.overdueInterestType,
      overdueInterestValue: info.overdueInterestValue,
      penaltyInterestType: info.penaltyInterestType,
      penaltyInterestValue: info.penaltyInterestValue,
    }));
  }

  /* ================= FILTER ================= */
  get filteredInfos(): ProductDetailInfoDTO[] {
    let result = this.detailInfos;

    if (this.keyword) {
      const k = this.keyword.toLowerCase();
      result = result.filter(
        (info) =>
          info.effectiveDate?.toString().includes(k) ||
          info.interestCalcMethod?.toLowerCase().includes(k) ||
          info.interestCalcMethodName?.toLowerCase().includes(k) ||
          info.interestDateMethod?.toLowerCase().includes(k) ||
          info.interestDateMethodName?.toLowerCase().includes(k) ||
          info.interestBaseCode?.toLowerCase().includes(k) ||
          info.interestBaseCodeName?.toLowerCase().includes(k)
      );
    }

    return result.sort((a, b) => {
      const dateA = a.effectiveDate ? new Date(a.effectiveDate).getTime() : 0;
      const dateB = b.effectiveDate ? new Date(b.effectiveDate).getTime() : 0;
      return dateB - dateA; // Descending order (newest first)
    });
  }

  get pagedInfos(): ProductDetailInfoDTO[] {
    const start = this.pageIndex * this.pageSize;
    return this.filteredInfos.slice(start, start + this.pageSize);
  }

  onKeywordChange(): void {
    this.pageIndex = 0;
    this.updateTableData();
  }

  onSearchChange(event: SearchChangedEvent): void {
    this.keyword = event.searchTerm || '';
    this.pageIndex = event.paginator.pageIndex;
    this.pageSize = event.paginator.pageSize;
    this.updateTableData();
  }

  onRowClick(row: ProductDetailInfoDTO): void {
    const index = this.findRowIndex(row);
    if (index !== null) {
      this.selectedRowIndex = index;
    }
  }

  onRowDoubleClick(row: ProductDetailInfoDTO): void {
    console.log('this.isView', this.isView);
    const index = this.findRowIndex(row);
    if (index === null) {
      this.openViewDetail(row);
    } else {
      this.editRow(index);
    }
  }

  /**
   * Resolve row index from emitted row data (tb-be may not include `_index`).
   */
  private findRowIndex(row: ProductDetailInfoDTO): number | null {
    const idx = (row as any)._index;
    if (idx !== undefined && idx !== null) {
      return idx;
    }

    const matchIndex = this.filteredInfos.findIndex((item) =>
      item.id === row.id &&
      item.effectiveDate === row.effectiveDate &&
      item.interestCalcMethod === row.interestCalcMethod &&
      item.interestBaseCode === row.interestBaseCode
    );
    if (matchIndex >= 0) {
      return matchIndex;
    }

    const refIndex = this.filteredInfos.indexOf(row);
    return refIndex >= 0 ? refIndex : null;
  }

  private editRowByRow(row: ProductDetailInfoDTO): void {
    console.log('this.isView', this.isView);
    const index = this.findRowIndex(row);
    if (index !== null) {
      this.editRow(index);
    }
  }

  private removeRowByRow(row: ProductDetailInfoDTO): void {
    const index = this.findRowIndex(row);
    if (index !== null) {
      this.removeRow(index);
    }
  }

  private openViewDetail(row: ProductDetailInfoDTO): void {
    this.dialog.open(ProductDetailDialogComponent, {
      ...MODAL_SIZE.EXTRA_LARGE,
      data: { data: row, isView: true }
    });
  }

  /* ================= ROW ================= */

  removeRow(index: number) {
    if (index >= 0 && index < this.filteredInfos.length) {
      const itemToRemove = this.filteredInfos[index];
      const actualIndex = this.detailInfos.findIndex(d =>
        d.id === itemToRemove.id &&
        d.effectiveDate === itemToRemove.effectiveDate &&
        d.interestCalcMethod === itemToRemove.interestCalcMethod &&
        d.interestBaseCode === itemToRemove.interestBaseCode
      );
      if (actualIndex >= 0) {
        this.detailInfos.splice(actualIndex, 1);
        this.emitDetailsChange();
      }
    }
    const totalPages = Math.ceil(this.totalItems / this.pageSize);
    if (this.pageIndex >= totalPages && this.pageIndex > 0) {
      this.pageIndex = totalPages - 1;
    }
    this.updateTableData();
  }

  editRow(index: number) {
    if (index >= 0 && index < this.filteredInfos.length) {
      const rowData = this.filteredInfos[index];
      const dialogRef = this.dialog.open(ProductDetailDialogComponent, {
        ...MODAL_SIZE.EXTRA_LARGE,
        data: { data: rowData, isView: this.isView }
      });

      dialogRef.afterClosed().subscribe((result) => {
        if (result) {
          // Find and update in detailInfos
          const actualIndex = this.detailInfos.findIndex(d =>
            d.id === rowData.id &&
            d.effectiveDate === rowData.effectiveDate &&
            d.interestCalcMethod === rowData.interestCalcMethod &&
            d.interestBaseCode === rowData.interestBaseCode
          );
          if (actualIndex >= 0) {
            const updated = { ...this.detailInfos[actualIndex], ...result };
            // Update display names
            updated.interestCalcMethodName = result.interestCalcMethod
              ? this.interestCalcMethodMap.get(result.interestCalcMethod) || result.interestCalcMethod
              : '';
            updated.interestDateMethodName = result.interestDateMethod
              ? this.interestDateMethodMap.get(result.interestDateMethod) || result.interestDateMethod
              : '';
            updated.interestBaseCodeName = result.interestBaseCode
              ? this.interestBaseCodeMap.get(result.interestBaseCode) || result.interestBaseCode
              : '';
            this.detailInfos[actualIndex] = updated;
            this.updateTableData();
            this.emitDetailsChange();
          }
        }
      });
    }
  }

  addNewDetail() {
    console.log("vao day");
    const dialogRef = this.dialog.open(ProductDetailDialogComponent, {
      ...MODAL_SIZE.EXTRA_LARGE,
      data: { isView: false }
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        const newDetail: ProductDetailInfoDTO = {
          id: undefined,
          ...result,
          interestCalcMethodName: result.interestCalcMethod
            ? this.interestCalcMethodMap.get(result.interestCalcMethod) || result.interestCalcMethod
            : '',
          interestDateMethodName: result.interestDateMethod
            ? this.interestDateMethodMap.get(result.interestDateMethod) || result.interestDateMethod
            : '',
          interestBaseCodeName: result.interestBaseCode
            ? this.interestBaseCodeMap.get(result.interestBaseCode) || result.interestBaseCode
            : ''
        };
        this.detailInfos.push(newDetail);
        const totalItems = this.filteredInfos.length;
        const totalPages = Math.ceil(totalItems / this.pageSize);
        this.pageIndex = totalPages > 0 ? totalPages - 1 : 0;
        this.updateTableData();
        this.emitDetailsChange();
      }
    });
  }

  private emitDetailsChange(): void {
    this.detailsChange.emit(this.getDetailsForSave());
  }

  onExportExcel(): void {
    const exportData = this.tableData.length > 0 ? this.tableData : [];
    if (exportData.length === 0) return;

    this.productProcessService.exportDetail(exportData).subscribe({
      next: (blob: Blob) => {
        const url = globalThis.URL.createObjectURL(blob);

        const a = document.createElement('a');
        a.href = url;
        a.download = 'Danh_sach_chi_tiet_san_pham.xlsx';
        a.click();

        globalThis.URL.revokeObjectURL(url);
      },
      error: () => {
        this.ts.error('Xuất Excel thất bại');
      },
    });
  }
}
