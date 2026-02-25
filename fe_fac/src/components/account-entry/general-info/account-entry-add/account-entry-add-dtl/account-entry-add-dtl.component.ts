import { Component, EventEmitter, inject, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import {
  Action,
  ActionTbIpConfig,
  ColumnsTbInput,
  DataDialog,
  InputTableConfigComponent,
  TbIpConfig,
  ToastService,
} from '@epas/core';
import { catchError, map, Observable, of, ReplaySubject } from 'rxjs';
import { AccountEntry, AccountEntryDtl } from '@/interfaces/account-entry.interface';
import { Common } from '@/interfaces/common.interface';
import { CommonService } from '@/services/common.service';
import { CtgCfgAccClassService } from '@/services/ctg-cfg-acc-class.service';
import { CtgCfgAccClass } from '@/interfaces/ctg-cfg-acc-class.interface';
import { AccountEntryService } from '@/services/account-entry.service';

@Component({
  selector: 'app-account-entry-add-dtl',
  templateUrl: './account-entry-add-dtl.component.html',
  styleUrls: [],
  imports: [ReactiveFormsModule, InputTableConfigComponent],
  standalone: true,
})
export class AccountEntryAddDtlComponent implements OnInit, OnDestroy {
  @Input() dataRow!: any;
  @Input() actionEdit!: string;
  @Output() tableChange = new EventEmitter<any[]>();
  private readonly toastService = inject(ToastService);
  public dialogData = inject(MAT_DIALOG_DATA) as DataDialog<any>;
  private readonly commonService = inject(CommonService);
  private readonly acctEntryService = inject(AccountEntryService);
  listResponseDtl: AccountEntryDtl[] = [];
  data: AccountEntry;
  private readonly destroyed$: ReplaySubject<boolean> = new ReplaySubject(1);
  action: Action = this.dialogData.action;
  listCommon: Common[] = [];
  rows: any[] = [];
  allAmtParams: Common[] = [];
  listAccClass: CtgCfgAccClass[] = [];

  private readonly accClassService = inject(CtgCfgAccClassService);

  config: TbIpConfig = {
    stt: true,
    showHeader: true,
    showTotalRecord: true,
    showToolbar: true,
    toolbarTitle: 'Phát sinh chi tiết',
  };

  actions: ActionTbIpConfig[] = [
    { type: 'add', icon: 'add', label: 'Thêm dòng', colorIcon: 'green' },
    {
      type: 'delete',
      icon: 'delete',
      label: 'Xóa dòng',
      colorIcon: 'red',
      onClick: (row) => this.deleteRow(row),
    },
  ];

  columns: ColumnsTbInput[] = [
    {
      key: 'entryType',
      label: 'Loại',
      type: 'select',
      validate: {
        required: true,
        message: { required: 'Loại là bắt buộc' },
      },
    },
    {
      key: 'accSideType',
      label: 'Nguồn tài khoản',
      type: 'select',
      options: [
        { value: 'CUSTOMER', label: 'CUSTOMER' },
        { value: 'INTERNAL', label: 'INTERNAL' },
        { value: 'CONTEXT', label: 'CONTEXT' },
      ],
      validate: {
        required: true,
        message: { required: 'Nguồn tài khoản là bắt buộc' },
      },
    },
    {
      key: 'accClassCode',
      label: 'Mã phân loại nội bộ',
      type: 'select',
      disableWhen: {
        field: 'accSideType',
        notEquals: 'INTERNAL',
      },
    },
    {
      key: 'amtType',
      label: 'Loại số tiền',
      type: 'select',
      validate: {
        required: true,
        message: { required: 'Loại số tiền là bắt buộc' },
      },
    },
    {
      key: 'amtParamCode',
      label: 'Tham số tiền',
      type: 'select',
      dependOn: 'amtType',
      loadOptions: (row: any): Observable<any[]> | any[] => {
        if (!row?.amtType) {
          return [];
        }

        return this.getAmtParamCode('CM081', row.amtType);
      },
    },
    {
      key: 'entrySeqNo',
      label: 'Thứ tự',
      type: 'text',
    },
    { key: 'description', label: 'Mô tả', type: 'text' },
  ];

  constructor() {
    this.data = this.dialogData.data;
  }

  ngOnInit(): void {
    this.getCommonNameByCommonCode('CM049');
    this.getCommonNameByCommonCode('CM080');
    if (this.action !== 'add') {
      this.getAccClassByAccSideType('INTERNAL');
    }

    if (this.action !== 'add') {
      this.loadData();
    }
  }

  onTableChange(newRows: any[]) {

    this.rows = newRows.map((row, index) => {
      // Tìm ID từ dòng hiện tại thay vì dùng listResponseDtl[index]
      const existingRow = this.rows[index];

      if (row.accSideType === 'INTERNAL') {
        this.getAccClassByAccSideType(row.accSideType);
      }

      return {
        ...row,
        id: row.id || existingRow?.id || null
      };
    });
    this.tableChange.emit(this.rows);
  }

  private patchColumnOptions(key: string, source: any[], valueKey: string, labelKey: string) {
    const col = this.columns.find((c) => c.key === key);
    if (!col) return;
    col.options = source.map((x) => ({
      value: x[valueKey],
      label: x[labelKey],
    }));
  }

  getAmtParamCode(commonTypeCode: string, amtTypeSelect?: string): Observable<any[]> {
    // Trả về Observable để Lib tự xử lý
    return this.commonService.getAll(commonTypeCode).pipe(
      map((res: any) => {
        const allData = res.data || [];
        // Logic filter theo amtTypeSelect
        return this.action === 'view'
          ? allData
          : allData.filter((item: any) => item.parentCode === amtTypeSelect);
      }),
      // Map lại format label/value cho đồng nhất nếu cần
      map((data) =>
        data.map((item: { commonCode: any }) => ({
          label: item.commonCode,
          value: item.commonCode,
        })),
      ),
      catchError(() => {
        this.toastService.showError('Lấy danh sách thất bại!');

        return of([]);
      }),
    );
  }

  getCommonNameByCommonCode(commonTypeCode: string) {
    this.commonService.getAll(commonTypeCode).subscribe({
      next: (res: any) => {
        if (commonTypeCode === 'CM081') {
          this.allAmtParams = res.data;
        } else if (commonTypeCode === 'CM049') {
          this.listCommon = res.data;
          this.patchColumnOptions('entryType', res.data, 'commonCode', 'commonName');
        } else {
          this.patchColumnOptions('amtType', res.data, 'commonCode', 'commonName');
        }
      },
      error: () => {
        this.toastService.showError('Lấy danh sách thất bại!');
      },
    });
  }

  getAccClassByAccSideType(accSideType: string) {
    this.accClassService.getAccClassByAccSideType(accSideType).subscribe({
      next: (res: any) => {
        this.listAccClass = res.data;
        this.patchColumnOptions('accClassCode', res.data, 'accClassCode', 'accClassCode');
      },
      error: () => {
        this.toastService.showError('Lấy danh sách thất bại!');
      },
    });
  }

  loadData() {
    this.acctEntryService.getListEntryDetail(this.dataRow.entryCode).subscribe({
      next: (res: any) => {
        if (res.status === 200 && res.data) {
          this.rows = res.data.map((item: any) => ({ ...item }));
          this.listResponseDtl = [...res.data];
        }
      },
      error: (err: any) => {
        this.toastService.showError(err.error.message, 'ERRORS');
      },
    });
  }

  onView(action: Action) {
    return action === 'view';
  }

  ngOnDestroy(): void {
    this.destroyed$.next(true);
    this.destroyed$.complete();
  }

  @Output() rowDeleted = new EventEmitter<number>();
  deletedIds: number[] = [];

  private deleteRow(row: any) {
    if (row.id && !confirm('Dòng này đã lưu trên hệ thống, bạn chắc chắn muốn xóa?')) {
      return;
    }

    if (row.id) {
      this.rowDeleted.emit(row.id);
      this.deletedIds.push(row.id);
      this.rows = this.rows.filter((item) => item !== row);
    } else {
      const index = this.rows.indexOf(row);
      if (index > -1) {
        this.rows.splice(index, 1);
      }
    }
    this.rows = [...this.rows];

    this.tableChange.emit(this.rows);
  }
}
