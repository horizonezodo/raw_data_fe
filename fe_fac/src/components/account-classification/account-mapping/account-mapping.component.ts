import { ChangeDetectorRef, Component, inject, Input, OnInit, ViewChild } from '@angular/core';

import { ReplaySubject, takeUntil } from 'rxjs';
import { CommonItem } from '@/interfaces/com-cfg-common.interface';
import { ComInfCurrencyService } from '@/services/com-inf-currency.service';
import { MatDialog } from '@angular/material/dialog';
import { SpecifiedAccountComponent } from './specified-account/specified-account.component';
import { FacCfgAccClassCoaMapService } from '@/services/acc-class-coa-map.service';
import { FacCfgAccCoaMap } from '@/interfaces/acc-class-coa-map.interface';
import { CommonService } from '@/services/common.service';
import { ActionTbfeConfig, ColumnsTbfeConfig, TbfeConfig,TbFeComponent, MODAL_SIZE, TitleFlexComponent, ToastService  } from '@epas/core';

@Component({
  selector: 'app-account-mapping',
  imports: [TbFeComponent, TitleFlexComponent],
  templateUrl: './account-mapping.component.html',
  styleUrl: './account-mapping.component.scss',
})
export class AccountMappingComponent implements OnInit {
  @ViewChild('childTable') child!: TbFeComponent;

  @Input() action!: string;
  @Input() accClassCode!: string;
  dataTable: any[] = [{currencyCode:'VND'}];
  title = 'Danh sách tài khoản quy định';
  isAddRow!: boolean;
  currentPage: number = 0;
  totalItems: number = 0;
  isLoading = false;
  pageSizes = [5, 10, 25, 100];
  isView = false;
  pageIndex: number = 0;
  pageSize: number = 10;
  searchTerm: string = '';
  totalElements: number = 1;
  filter!: string;
  currencys!: CommonItem[];
  commons!: CommonItem[];

  private readonly destroyed$: ReplaySubject<false> = new ReplaySubject(1);

  private readonly commonService = inject(CommonService);
  private readonly currencyService = inject(ComInfCurrencyService);
  private readonly dialog = inject(MatDialog);
  private readonly accClassCoaService = inject(FacCfgAccClassCoaMapService);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly toastService = inject(ToastService);

  tbConfig: TbfeConfig = {
    sort: false,
    downloadExcel: false,
    paginator: true,
    viewColumn: false,
    search: true,
    stt: true,
    emitOnSortChange: false,
    selectedOne: false,
  };

  columns: ColumnsTbfeConfig[] = [
    {
      key: 'accCoaCode',
      label: 'Mã tài khoản quy định',
      type: 'input',
      width: '90px',
      typeInput: 'popup',
      disabled: false,
    },
    {
      key: 'accCoaName',
      label: 'Tên tài khoản quy định',
      type: 'input',
      typeInput: 'text',
      width: '150px',
      disabled: true,
    },
    {
      key: 'coaVersionCode',
      label: 'Phiên bản kế toán đồ',
      type: 'input',
      width: '90px',
      typeInput: 'text',
      disabled: true,
    },
    {
      key: 'common',
      label: 'Nhóm nợ',
      type: 'combobox',
      width: '130px',
      nameCode: 'debtGroupCode',
      disabled: false,
    },

    {
      key: 'comCurrency',
      label: 'Loại tiền tệ',
      type: 'combobox',
      width: '95px',
      nameCode: 'currencyCode',
      disabled: false,
    },
    {
      key: 'effectiveDate',
      label: 'Ngày hiệu lực',
      width: '95px',
      type: 'date-input',
      disabled: false,
    },
  ];

  actions: ActionTbfeConfig[] = [
    {
      type: 'add',
      onClick: (row: any) => {
        this.onAdd();
      },
    },

    {
      type: 'delete',
      onClick: (row: any) => {
        this.deleteRow(row);
      },
    },
  ];



  ngOnInit(): void {
    this.getCommons('CM130');
    this.getCurrencys();
    if (this.accClassCode != null) {
      this.searchAll();
    }
    if (this.action === 'view') {
      for (const item of this.columns) {
        item.disabled = true;
      }
      this.isView = true;
    }
  }

  getCommons(commomTypeCode: string) {
    this.commonService
      .getAll(commomTypeCode)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res: any) => {
          this.commons = res.data.map((row: any) => ({
            ...row,
            code: row.commonCode,
            name: row.commonName,
          }));
          for (const row of this.dataTable) {
            row.common = this.commons;
          }
        },
      });
  }

  getCurrencys() {
    this.currencyService
      .getAll()
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res: any) => {
          this.currencys = res.data.map((row: any) => ({
            ...row,
            code: row.currencyCode,
            name: row.currencyCode,
          }));
          for (const row of this.dataTable) {
            row.comCurrency = this.currencys;
          }
        },
      });
  }

  rowIndex!: number;

  openModal(data: any) {
    if (this.action == 'view') {
      return;
    }
    this.rowIndex = data;
    const sizeModal = MODAL_SIZE.MEDIUM;
    const dialogRef = this.dialog.open(SpecifiedAccountComponent, {
      width: sizeModal.width,
      height: sizeModal.height,
      minWidth: sizeModal.width,
    });
    dialogRef.afterClosed().subscribe({
      next: (res) => {
        if (res) {
          this.changeDataTable(res);
        }
      },
    });
  }

  searchAll() {
    const params: any = {
      keyword: '',
      page: this.currentPage,
      size: this.pageSize,
      accClassCode: this.accClassCode,
    };
    this.accClassCoaService
      .searchAll(params)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res: any) => {
          this.dataTable = res.data.content;

          if (this.dataTable.length === 0 && this.action != 'view') {
            this.dataTable.push({});
          }

          for (const item of this.dataTable) {
            item.common = this.commons;
            item.comCurrency = this.currencys;
          }

          this.cdr.detectChanges();
        },
      });
  }

  create() {
    this.accClassCoaService
      .create(this.child.dataTable as FacCfgAccCoaMap[])
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res: any) => {
          this.cdr.detectChanges();
        },
        error: () => {
          this.toastService.showError('Lỗi tạo dữ liệu', 'Errors');
          this.cdr.detectChanges();
        },
      });
  }

  update() {
    this.accClassCoaService
      .update(this.child.dataTable as FacCfgAccCoaMap[],this.accClassCode)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res: any) => {
          this.cdr.detectChanges();
        },
        error: () => {
          this.toastService.showError('Lỗi cập nhật dữ liệu', 'Errors');
          this.cdr.detectChanges();
        },
      });
  }

  onSave() {
    if (this.action === 'edit') {
      this.update();
    } else {
      this.create();
    }
  }

  changeDataTable(data: any) {
    const { accCoaCode, accCoaName, coaVersionCode } = data;
    Object.assign(this.dataTable[this.rowIndex], { accCoaCode, accCoaName, coaVersionCode });
  }


  onAdd() {
    this.dataTable = [...this.dataTable, { common: this.commons, comCurrency: this.currencys,currencyCode:'VND' }];
  }

  deleteRow(row: any) {
    // Nếu chỉ còn 1 hàng thì không cho xóa
    if (this.dataTable.length === 1) {
      return;
    }

    if (row.id) {
      // Nếu có id → xóa tất cả hàng có cùng id
      this.dataTable = this.dataTable.filter((item) => item.id !== row.id);
    } else {
      // Nếu id null → chỉ xóa đúng hàng đó (tham chiếu)
      const index = this.dataTable.indexOf(row);
      if (index > -1) {
        this.dataTable.splice(index, 1);
        // Gán lại mảng để Angular nhận biết thay đổi
        this.dataTable = [...this.dataTable];
      }
    }
  }
}
