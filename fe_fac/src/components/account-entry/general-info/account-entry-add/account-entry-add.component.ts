import {
  Component,
  EventEmitter,
  inject,
  Input,
  OnChanges,
  OnDestroy,
  OnInit,
  Output,
  SimpleChanges,
} from '@angular/core';
import { FormGroup } from '@angular/forms';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import {
  Action,
  ColumnsTbInput,
  DataDialog,
  InputTableConfigComponent,
  TbIpConfig,
  ToastService,
} from '@epas/core';
import { ReplaySubject } from 'rxjs';
import {
  AccountEntry,
  AccountProcess,
  AcctEntrySearchDetail,
} from '@/interfaces/account-entry.interface';
import { Common } from '@/interfaces/common.interface';
import { CommonService } from '@/services/common.service';
import { AccountEntryAddDtlComponent } from '@/components/account-entry/general-info/account-entry-add/account-entry-add-dtl/account-entry-add-dtl.component';
import { AccountEntryService } from '@/services/account-entry.service';

@Component({
  selector: 'app-account-entry-add',
  templateUrl: './account-entry-add.component.html',
  styleUrls: [],
  imports: [InputTableConfigComponent, AccountEntryAddDtlComponent],
  standalone: true,
})
export class AccountEntryAddComponent implements OnInit, OnDestroy, OnChanges {
  private readonly toastService = inject(ToastService);
  public dialogData = inject(MAT_DIALOG_DATA) as DataDialog<any>;
  rows: any[] = [];
  private readonly acctEntryService = inject(AccountEntryService);
  listEntryTypeCode: Common[] = [];
  private readonly commonService = inject(CommonService);
  dataSearch: AcctEntrySearchDetail = {
    acctProcessCode: '',
    orgCode: '',
  };
  pageIndex = 0;
  pageSize = 10;

  config: TbIpConfig = {
    paginator: false,
    search: false,
    stt: true,
    showHeader: true,
    showTotalRecord: true,
    showToolbarAdd: true,
    showToolbarDelete: true,
    showCheckBox: true,
    showToolbar: true,
    toolbarTitle: 'Danh sách phát sinh',
    showExpandButton: true,
    onToolbarDelete: (selectedRows) => this.handleToolbarDelete(selectedRows),
  };

  columns: ColumnsTbInput[] = [
    {
      key: 'entryTypeCode',
      label: 'Loại phát sinh',
      type: 'select',
      validate: {
        required: true,
        message: { required: 'Loại phát sinh là bắt buộc' },
      },
    },
    {
      key: 'entryName',
      label: 'Tên phát sinh',
      type: 'text',
      validate: {
        required: true,
        message: { required: 'Tên phát sinh là bắt buộc' },
      },
    },
    {
      key: 'ledgerType',
      label: 'Loại sổ kế toán',
      type: 'select',
      validate: {
        required: true,
        message: { required: 'Loại sổ kế toán là bắt buộc' },
      },
    },
    {
      key: 'entryDir',
      label: 'Hướng phát sinh',
      type: 'select',
      validate: {
        required: true,
        message: { required: 'Hướng phát sinh là bắt buộc' },
      },
    },
    {
      key: 'description',
      label: 'Mô tả',
      type: 'text',
    },
    {
      key: 'entrySeqNo',
      label: 'Thứ tự',
      type: 'text',
      validate: {
        required: true,
        message: { required: 'Thứ tự là bắt buộc' },
      },
    },
  ];

  formGroup!: FormGroup;
  data: AccountProcess;
  private readonly destroyed$: ReplaySubject<boolean> = new ReplaySubject(1);
  action: Action = this.dialogData.action;
  private _moduleCodeSelect!: string;

  @Input() listResponseCreate: AccountEntry[] = [];
  @Input() moduleCode!: string;
  @Output() clickFromChild = new EventEmitter<void>();

  @Input()
  set moduleCodeSelect(value: string) {
    if (!value) return;
    this._moduleCodeSelect = value;
  }

  get moduleCodeSelect(): string {
    return this._moduleCodeSelect;
  }

  constructor() {
    this.data = this.dialogData.data;
  }

  ngOnInit(): void {
    this.getCommonNameByCommonCode('CM141');
    this.getCommonNameByCommonCode('CM142');
    if (this.action !== 'add') {
      this.loadData();
      const moduleCode = this.dialogData.data.moduleCode;
      this.getEntryTypeCode(moduleCode, 'CM078');
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['moduleCodeSelect']) {
      const value = changes['moduleCodeSelect'].currentValue;
      if (!value) return;

      this.getEntryTypeCode(value, 'CM078');
    }
  }

  loadData() {
    const pageable = {
      page: this.pageIndex,
      size: this.pageSize,
    };

    this.dataSearch.acctProcessCode = this.data.acctProcessCode;
    this.dataSearch.orgCode = this.data.orgCode;
    this.acctEntryService.getListDetail(this.dataSearch, pageable).subscribe({
      next: (res: any) => {
        if (res.status === 200 && res.data) {
          this.listResponseCreate = [...res.data.content];
          this.rows = [...res.data.content];
        }
      },
      error: (err: any) => {
        this.toastService.showError(err.error.message, 'ERRORS');
      },
    });
  }

  onTableChange(newRowsFromLib: any[]) {
    this.rows = newRowsFromLib.map((newRow, index) => {
      const oldRow = this.rows.find(r => r.id && r.id === newRow.id) || this.rows[index];

      return {
        ...newRow,
        id: newRow.id || oldRow?.id || this.listResponseCreate[index]?.id || null,
        acctEntryDtlDTO: oldRow?.acctEntryDtlDTO ?? [],
        deletedIdDtls: oldRow?.deletedIdDtls ?? []
      };
    });
  }

  onDetailChange(rowIndex: number, rows: any[]) {
    this.rows[rowIndex].acctEntryDtlDTO = rows;
    this.rows[rowIndex].deletedIdDtls = [...this.deletedDetailIds];
  }

  getRows() {
    return this.rows;
  }

  private patchColumnOptions(key: string, source: any[], valueKey: string, labelKey: string) {
    this.columns = this.columns.map((c) => {
      if (c.key === key) {
        return {
          ...c,
          options: source.map((x) => ({
            value: x[valueKey],
            label: x[labelKey],
          })),
        };
      }
      return c;
    });
  }

  getEntryTypeCode(moduleCode: string, commonCode: string) {
    this.acctEntryService.getEntryTypeCode(moduleCode, commonCode).subscribe({
      next: (res: any) => {
        this.listEntryTypeCode = res.data;
        this.patchColumnOptions('entryTypeCode', res.data, 'commonCode', 'commonName');
      },
      error: () => {
        this.toastService.showError('Lấy danh sách thất bại!');
      },
    });
  }

  getCommonNameByCommonCode(commonCode: string) {
    this.commonService.getAll(commonCode).subscribe({
      next: (res: any) => {
        this.listEntryTypeCode = res.data;

        if (commonCode === 'CM141') {
          this.patchColumnOptions('ledgerType', res.data, 'commonValue', 'commonName');
        } else if (commonCode === 'CM142') {
          this.patchColumnOptions('entryDir', res.data, 'commonValue', 'commonName');
        }
      },
      error: () => {
        this.toastService.showError('Lấy danh sách thất bại!');
      },
    });
  }

  onView(action: Action) {
    return action === 'view';
  }

  // 1. Kho chứa ID bị xóa từ các bảng con
  deletedDetailIds: number[] = [];

  // 2. Hàm gom ID
  collectDeletedDetailIds(id: number) {
    if (!this.deletedDetailIds.includes(id)) {
      this.deletedDetailIds.push(id);
    }
  }

  deletedEntryIds: number[] = [];

  handleToolbarDelete(selectedRows: any[]) {
    for (const row of selectedRows) {
      if (row.id) {
        if (!this.deletedEntryIds.includes(row.id)) {
          this.deletedEntryIds.push(row.id);
        }
      }
      this.rows = this.rows.filter(item => item !== row);
    }

    this.rows = [...this.rows];
  }

  getDeletedEntryIds() {
    return this.deletedEntryIds;
  }

  ngOnDestroy(): void {
    this.destroyed$.next(true);
    this.destroyed$.complete();
  }
}
