import {
  ChangeDetectorRef,
  Component,
  EventEmitter,
  Input,
  OnChanges,
  OnDestroy,
  OnInit,
  Output,
  SimpleChanges,
  ViewChild,
} from '@angular/core';

import { ReplaySubject, takeUntil } from 'rxjs';
import { MatDialog } from '@angular/material/dialog';
import { CtgCfgInterestRateModel } from '@/interfaces/ctg-cfg-interest-rate.interface';
import { CtgCfgInterestRateDtlModel } from '@/interfaces/ctg-cfg-interest-rate-dtl.interface';
import { CtgCfgInterestRateDtlService } from '@/services/ctg-cfg-interest-rate-dtl.service';
import {
  ActionTbfeConfig,
  ColumnsTbfeConfig,
  SearchChangedEvent,
  TbFeComponent,
  TbfeConfig,
  ToastService,
} from '@epas/core';

@Component({
  selector: 'lib-interest-info',
  templateUrl: './interest-info.component.html',
  imports: [TbFeComponent],
})
export class InterestInfoComponent implements OnDestroy, OnChanges, OnInit {
  @ViewChild('table') childTable!: TbFeComponent;
  @Input() interestCode!: string;
  @Input() isEdit!: boolean;
  @Input() isView!: boolean;
  @Input() isAdd!: boolean;
  @Input() isByBalance!: boolean;
  interestRate!: CtgCfgInterestRateModel;
  @Output() dataReady = new EventEmitter<any>();
  isAddRow!: boolean;
  currentPage: number = 0;
  totalItems: number = 0;
  isLoading = false;

  pageSizes = [5, 10, 25, 100];

  pageIndex: number = 0;
  pageSize: number = 10;
  searchTerm: string = '';
  totalElements: number = 1;
  filter!: string;

  ctgCfgInterestRateDtl: CtgCfgInterestRateDtlModel[] = [{}];

  optionFes: TbfeConfig = {
    sort: false,
    paginator: true,
    selectedOne: false,
    add: false,
    downloadExcel: false,
    search: true,
    viewColumn: true,
    showHeader: true,
    stt: false
  };

  columns: ColumnsTbfeConfig[] = [
    {
      key: 'id',
      label: '',
      type: 'input',
      width: '0px',
      typeInput: 'number',
    },

    {
      key: 'interestRate',
      label: 'Lãi suất',
      type: 'input',
      width: '90px',
      typeInput: 'number',
    },
    {
      key: 'negotiatedRate',
      label: 'Lãi suất thỏa thuận',
      type: 'input',
      typeInput: 'number',
      width: '90px',
    },
    {
      key: 'previousRate',
      label: 'Lãi suất liền kề',
      type: 'input',
      width: '90px',
      typeInput: 'number',
    },
    {
      key: 'effectiveDate',
      label: 'Ngày áp dụng',
      type: 'input',
      width: '130px',
      typeInput: 'date',
    },
    {
      key: 'amountFrom',
      label: 'Số dư từ',
      type: 'input',
      width: '95px',
      typeInput: 'number',
    },
    {
      key: 'amountTo',
      label: 'Số dư đến',
      width: '95px',
      type: 'input',
      typeInput: 'number',
    },
    {
      key: 'docNo',
      label: 'Số văn bản quy định',
      width: '80px',
      type: 'input',
      typeInput: 'text'
    },
    {
      key: 'docEffectiveDate',
      label: 'Ngày hiệu lực văn bản',
      width: '130px',
      type: 'input',
      typeInput: 'date',
    },
  ];

  actions: ActionTbfeConfig[] = [
    {
      type: 'add',
      onClick: (row: any) => this.addRow(),
    },
    {
      type: 'delete',
      onClick: (row: CtgCfgInterestRateDtlModel) => {
        this.openConfirmDelete(row);
      },
    },
  ];
  private readonly destroyed$: ReplaySubject<false> = new ReplaySubject(1);

  constructor(
    private readonly dialog: MatDialog,
    private readonly ctgCfgInterestRateDtlService: CtgCfgInterestRateDtlService,
    private readonly toastService: ToastService,
    private readonly cdr: ChangeDetectorRef,
  ) { }
  ngOnInit(): void {
    console.log(this.isView);

  }

  getData() {
    this.isLoading = true;
    const params: any = {
      interestCode: this.interestCode,
      keyword: this.searchTerm,
      page: this.pageIndex,
      size: this.pageSize,
      sort: 'asc',
    };

    this.filter = this.searchTerm;
    this.ctgCfgInterestRateDtlService.getDetail(params).subscribe({
      next: (res) => {
        this.ctgCfgInterestRateDtl = res.data.content;
        this.denormalizeRates(this.ctgCfgInterestRateDtl);
        for (const item of this.ctgCfgInterestRateDtl) {
          item.interestRateFormat = `${item.interestRate}%`;
          item.negotiatedRateFormat = `${item.negotiatedRate}%`;
          item.previousRateFormat = `${item.previousRate}%`;
        }


        if (this.ctgCfgInterestRateDtl.length === 0) {
          this.ctgCfgInterestRateDtl = [{}];
        }
        this.oldData = this.ctgCfgInterestRateDtl;

        this.totalElements = res.data.totalElements;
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

  getAll() {
    this.isLoading = true;
    const params: any = {
      interestCode: this.interestCode,
      keyword: this.searchTerm,
    };

    this.ctgCfgInterestRateDtlService.getAll(params).subscribe({
      next: (res) => {
        this.oldData = res.data;

        if (this.ctgCfgInterestRateDtl.length === 0) {
          this.ctgCfgInterestRateDtl = [{}];
          this.oldData = this.ctgCfgInterestRateDtl;
        }
        this.denormalizeRates(this.oldData);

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

  getReqInterestRateDtl() {
    this.oldData = this.ctgCfgInterestRateDtl;
    this.normalizeRates(this.oldData);
    for (const item of this.oldData) {
      item.interestCode = this.interestRate.interestCode;
      item.orgCode = this.interestRate.orgCode;
      item.isActive = this.interestRate.isActive;
    }

  }

  isCheck: boolean = false;
  createInterestRateDtl() {
    if (!this.checkAmount(this.oldData)) {
      this.toastService.showWarning('Số dư từ không được vượt quá số dư đến!', 'Cảnh báo');
      return; // chặn lưu
    }
    if (!this.checkUnique(this.oldData)) {
      this.toastService.showWarning('Thông tin lãi suất đã tồn tại.', 'Cảnh báo');
      return; // chặn lưu
    }
    this.isCheck = true;
    this.getReqInterestRateDtl();

    this.ctgCfgInterestRateDtlService
      .create(this.oldData)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res: any) => {
          this.toastService.showSuccess('Tạo mới thành công', 'Success');

          this.isLoading = false;
          this.cdr.detectChanges();
        },
        error: () => {
          this.toastService.showError('Lỗi tạo mới dữ liệu', 'Errors');
          this.isLoading = false;
          this.cdr.detectChanges();
        },
      });
  }

  isUpdate: boolean = true;

  onUpdate() {
    this.isCheck = true;
    for (const item of this.deleteId) {
      this.deleteById(item);
    }

    this.getReqInterestRateDtl();
    this.ctgCfgInterestRateDtlService
      .update(this.ctgCfgInterestRateDtl)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res: any) => {
          this.cdr.detectChanges();
          this.toastService.showSuccess('Sửa thành công', 'Success');
        },
        error: () => {
          this.isLoading = false;
          this.cdr.detectChanges();
        },
      });
  }

  checkAmount(check: CtgCfgInterestRateDtlModel[]): boolean {
    return check.every((item) => item.amountFrom! <= item.amountTo!);
  }
  checkUnique(data: CtgCfgInterestRateDtlModel[]): boolean {
    const seen = new Set<string>();

    for (const item of data) {
      // Nếu cả 3 trường đều có giá trị thì mới tạo key
      if (
        item.amountFrom != null &&
        item.amountTo != null &&
        item.effectiveDate != null &&
        item.effectiveDate !== undefined
      ) {
        const key = `${item.amountFrom}|${item.amountTo}|${item.effectiveDate}`;

        if (seen.has(key)) {
          return false; // phát hiện trùng
        }
        seen.add(key);
      }
    }

    return true; // không có dòng nào trùng
  }

  deleteById(id: number) {
    this.ctgCfgInterestRateDtlService
      .deleteById(id)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res: any) => {
          this.isLoading = false;
          this.cdr.detectChanges();

          this.getData();
        },
        error: () => {
          this.isLoading = false;
          this.cdr.detectChanges();
        },
      });
  }

  onSearchChanged(dataSearch: SearchChangedEvent): void {
    this.pageIndex = dataSearch.paginator.pageIndex;
    this.pageSize = dataSearch.paginator.pageSize;

    if (this.searchTerm != dataSearch.searchTerm) {
      this.searchTerm = dataSearch.searchTerm;
      this.getData();
    }

    if (this.isAdd || this.isEdit) {
      this.ctgCfgInterestRateDtl = this.oldData.slice(
        Number(this.pageIndex) * Number(this.pageSize),
        Number(this.pageIndex) * Number(this.pageSize) + Number(this.pageSize),
      );
    } else {
      this.getData();
    }
  }

  resetPage() {
    ((this.currentPage = 0), (this.pageSize = 10));
  }

  deleteId: number[] = [];

  openConfirmDelete(row: CtgCfgInterestRateDtlModel) {
    if (this.isEdit) {
      if (row.id != null) {
        this.deleteId.push(row.id);
      }
      this.deleteData(row);
    } else {
      this.deleteData(row);
    }
  }

  deleteData(row: CtgCfgInterestRateDtlModel) {
    // Xóa trong oldData
    if (this.totalElements > 1) {
      const index = this.oldData.findIndex(
        (item) =>
          item.amountFrom === row.amountFrom &&
          item.amountTo === row.amountTo &&
          item.docNo === row.docNo &&
          item.effectiveDate === row.effectiveDate &&
          item.interestRate === row.interestRate &&
          item.negotiatedRate === row.negotiatedRate &&
          item.previousRate === row.previousRate,
      );

      if (index !== -1) {
        this.oldData.splice(index, 1); // chỉ xóa 1 phần tử đầu tiên khớp
      }

      this.totalElements = this.oldData.length;
      // Xóa trong ctgCfgInterestRateDtl
      const index1 = this.ctgCfgInterestRateDtl.findIndex(
        (item) =>
          item.amountFrom === row.amountFrom &&
          item.amountTo === row.amountTo &&
          item.docNo === row.docNo &&
          item.effectiveDate === row.effectiveDate &&
          item.interestRate === row.interestRate &&
          item.negotiatedRate === row.negotiatedRate &&
          item.previousRate === row.previousRate,
      );

      if (index1 !== -1) {
        this.ctgCfgInterestRateDtl.splice(index1, 1); // chỉ xóa 1 phần tử đầu tiên khớp
      }

      this.totalElements = this.oldData.length;
    }
    if (this.isAdd || this.isEdit) {
      this.ctgCfgInterestRateDtl = this.oldData.slice(
        Number(this.pageIndex) * Number(this.pageSize),
        Number(this.pageIndex) * Number(this.pageSize) + Number(this.pageSize),
      );
    }
  }

  oldData: CtgCfgInterestRateDtlModel[] = this.ctgCfgInterestRateDtl;

  addRow() {
    const newRow: CtgCfgInterestRateDtlModel = {};
    this.oldData = [...this.oldData, newRow];
    this.ctgCfgInterestRateDtl = this.oldData.slice(0, this.pageSize);

    this.totalElements = this.oldData.length;

    if (this.isAdd || this.isEdit) {
      const pageCount = Math.ceil(this.totalElements / this.pageSize); // tổng số trang
      this.pageIndex = pageCount - 1; // gán pageIndex về trang cuối
      const begin = this.pageIndex * this.pageSize; // index bắt đầu
      this.ctgCfgInterestRateDtl = this.oldData.slice(begin, this.totalElements);
    }

    this.isAddRow = true;
  }

  onDataSubmit(data: any[]): void {
    this.ctgCfgInterestRateDtl = data;

    this.oldData = this.ctgCfgInterestRateDtl;
  }

  // Chuyển string VN -> number
  convertVNStringToNumber(value: any): number | null {
    if (value === null || value === undefined) return null;

    const strValue = String(value).trim();

    const numberValue = Number.parseFloat(
      strValue.replaceAll('.', '').replace(',', '.')
    );

    return Number.isNaN(numberValue) ? null : numberValue;
  }


  // Ví dụ cập nhật toàn bộ object
  normalizeRates(rows: any[]) {
    for (const row of rows) {
      row.interestRate = this.convertVNStringToNumber(row.interestRate);
      row.negotiatedRate = this.convertVNStringToNumber(row.negotiatedRate);
      row.previousRate = this.convertVNStringToNumber(row.previousRate);
      row.amountFrom = this.convertVNStringToNumber(row.amountFrom);
      row.amountTo = this.convertVNStringToNumber(row.amountTo);
    }
  }


  convertNumberToVNString(value: any): string | null {
    if (value === null || value === undefined || value === '') return null;

    const numValue = Number(value);

    if (Number.isNaN(numValue)) return null;

    return numValue.toLocaleString('vi-VN');
  }


  denormalizeRates(rows: any[]) {
    for (const row of rows) {
      row.interestRate = this.convertNumberToVNString(row.interestRate);
      row.negotiatedRate = this.convertNumberToVNString(row.negotiatedRate);
      row.previousRate = this.convertNumberToVNString(row.previousRate);
      row.amountFrom = this.convertNumberToVNString(row.amountFrom);
      row.amountTo = this.convertNumberToVNString(row.amountTo);
    }

  }


  ngOnDestroy(): void {
    this.destroyed$.complete();
    this.destroyed$.unsubscribe();
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['interestCode']?.currentValue) {
      if (this.isEdit) {
        this.getData();
        this.getAll();
      } else if (this.isView) {
        this.actions = [];
        this.getData();
      }
    }
  }
}
