import { Component, inject, OnInit, OnDestroy } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { map, Observable, ReplaySubject, switchMap, takeUntil, timer } from 'rxjs';
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from '@angular/material/dialog';

import {
  Action,
  BtnComponent,
  ColumnsTbbeConfig,
  ActionTbbeConfig,
  TbbeConfig,
  SearchChangedEvent,
  ToastService,
  FormFieldComponent,
  MODAL_SIZE,
} from '@epas/core';

import { ComCfgTxnContentService } from '@/services/com-cfg-txn-content.service';
import {
  ComCfgTxnContentDto,
  ComCfgTxnContentDtlSaveDto,
  ComCfgTxnContentSaveDto,
} from '@/interfaces/com-cfg-txn-content.interface';
import { ComInfOrganizationModel } from '@/interfaces/com-inf-organization.interface';
import { ComInfOrganizationService } from '@/services/com-inf-organization.service';
import { CommonService } from '@/services/common.service';
import { Common } from '@/interfaces/common.interface';
import { ComCfgBusModule } from '@/interfaces/com-cfg-bus.module';
import { TxnContentFormDetailComponent } from '@/components/txn-content/txn-content-form/txn-content-form-detail/txn-content-form-detail.component';
import { TxnContentFormDetailItemComponent } from '@/components/txn-content/txn-content-form/txn-content-form-detail/txn-content-form-detail-item/txn-content-form-detail-item.component';

@Component({
  selector: 'lib-txn-content-detail',
  standalone: true,
  imports: [ReactiveFormsModule, FormFieldComponent, BtnComponent, TxnContentFormDetailComponent],
  templateUrl: './txn-content-form.component.html',
})
export class TxnContentFormComponent implements OnInit, OnDestroy {
  private readonly fb = inject(FormBuilder);
  private readonly dialog = inject(MatDialog);
  private readonly dialogRef = inject(MatDialogRef<TxnContentFormComponent>);
  private readonly toast = inject(ToastService);
  private readonly organizationService = inject(ComInfOrganizationService);
  private readonly contentService = inject(ComCfgTxnContentService);
  private readonly destroyed$ = new ReplaySubject<boolean>(1);
  private readonly commonService = inject(CommonService);

  dataDialog = inject(MAT_DIALOG_DATA) as {
    action: Action;
    data?: ComCfgTxnContentDto;
    moduleCodes: ComCfgBusModule[];
    details?: ComCfgTxnContentDtlSaveDto[];
  };

  moduleCodes: ComCfgBusModule[] = [];

  isView = this.dataDialog.action === Action.VIEW;
  isEdit = this.dataDialog.action === Action.EDIT;
  title = this.getTitle();

  form!: FormGroup;
  contentCode!: string;

  valueTypes: Common[] = [];
  valueTypesMap: Record<string, string> = {};
  formatMasks: Common[] = [];
  details: ComCfgTxnContentDtlSaveDto[] = [];
  organizations: ComInfOrganizationModel[] = [{ orgName: '00 - Tất cả chi nhánh', orgCode: '%' }];
  totalItems = 0;
  pageSize = 10;
  pageIndex = 0;

  tbConfig: TbbeConfig = {
    paginator: true,
    search: true,
    stt: true,
    selectedOne: false,
  };

  columns: ColumnsTbbeConfig[] = [
    { key: 'contentDtlCode', label: 'Mã thành phần' },
    { key: 'contentValueTypeName', label: 'Kiểu dữ liệu' },
    { key: 'contentValue', label: 'Giá trị nội dung' },
    { key: 'sortNumber', label: 'Thứ tự nội dung' },
  ];

  actions: ActionTbbeConfig[] = [
    {
      type: 'edit',
      onClick: (row) => this.openDtlModal(row, Action.EDIT),
    },
    {
      type: 'delete',
      onClick: (row) => this.deleteDtl(row.id),
    },
  ];

  private getTitle(): string {
    if (this.isView) return 'Xem thông tin cấu trúc diễn giải';
    if (this.isEdit) return 'Sửa thông tin cấu trúc diễn giải';
    return 'Thêm mới cấu trúc diễn giải';
  }
  ngOnInit(): void {
    this.initForm();
    this.getAllOrganization();
    this.loadCommon();

    if (this.dataDialog.moduleCodes) {
      this.moduleCodes = this.dataDialog.moduleCodes;
    }

    if (this.isEdit || this.isView) {
      const data = this.dataDialog.data!;
      this.contentCode = data.contentCode;
      this.form.patchValue(data);

      if (this.dataDialog.details?.length) {
        this.details = this.dataDialog.details.map((x) => ({
          ...x,
          contentValueTypeName: x.contentValueTypeName || this.valueTypesMap[x.contentValueType],
        }));

        this.totalItems = this.details.length;
      } else {
        this.loadDtl();
      }
    }

    if (this.isView) {
      this.form.disable();
    }
  }

  getAllOrganization() {
    this.organizationService
      .getAll()
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res) => {
          this.organizations = [...this.organizations, ...res.data];
        },
        error: (e) => {
          this.toast.showError(e.error.message, 'Failure');
        },
      });
  }

  initForm(): void {
    this.form = this.fb.group({
      contentCode: [
        {
          value: '',
          disabled: this.isEdit,
        },
        [Validators.required],
        this.validateContentCodeExist.bind(this),
      ],
      contentName: ['', Validators.required],
      orgCode: ['', Validators.required],
      moduleCode: ['', Validators.required],
      length: ['', Validators.required],
      contentText: [''],
    });
  }

  loadCommon() {
    this.commonService.getAllByTypeCode('CM118').subscribe((res) => {
      this.valueTypes = res;
      this.valueTypesMap = res.reduce(
        (acc, cur) => {
          acc[cur.commonCode] = cur.commonName;
          return acc;
        },
        {} as Record<string, string>,
      );
    });

    this.commonService.getAllByTypeCode('CM119').subscribe((res) => {
      this.formatMasks = res;
    });
  }

  loadDtl(event?: SearchChangedEvent): void {
    if (!this.contentCode) return;

    this.contentService.detailSearch(this.contentCode, event).subscribe((res) => {
      const page = res.data;

      this.details = page.content.map((x): ComCfgTxnContentDtlSaveDto => {
        return {
          id: x.id,
          contentDtlCode: x.contentDtlCode,
          contentValueType: x.contentValueType,
          contentValueTypeName: this.valueTypesMap[x.contentValueType] || '',
          contentValue: x.contentValue,
          sortNumber: x.sortNumber,
          formatMask: x.formatMask,
          length: x.length,
        };
      });

      this.totalItems = page.totalElements;
      this.pageIndex = page.pageNumber;
      this.pageSize = page.pageSize;
    });
  }

  onSubmit(): void {
    if (this.form.invalid) return;
    const normalizedDetails = this.details.map((d) => ({
      ...d,
      contentValueType: d.contentValueType || this.getValueTypeByName(d.contentValueTypeName),
    }));
    const payload: ComCfgTxnContentSaveDto = {
      ...this.form.getRawValue(),
      details: normalizedDetails,
      id: this.isEdit ? this.dataDialog.data?.id : undefined,
    };

    this.contentService.save(payload).subscribe(() => {
      this.toast.showSuccess(this.isEdit ? 'Cập nhật thành công' : 'Thêm mới thành công');
      this.dialogRef.close(true);
    });
  }

  private getValueTypeByName(name?: string): string | undefined {
    return Object.keys(this.valueTypesMap).find((k) => this.valueTypesMap[k] === name);
  }

  openDtlModal(row: any, action: string): void {
    const size = MODAL_SIZE.LARGE;
    this.dialog.open(TxnContentFormDetailItemComponent, {
      ...size,
      data: { row, action },
      width: size.width,
      height: size.height,
    });
  }

  deleteDtl(id: number): void {
    this.contentService.detailDelete(id).subscribe(() => {
      this.toast.showSuccess('Xóa thành phần thành công');
      this.loadDtl();
    });
  }

  close(): void {
    this.dialogRef.close(false);
  }

  getControl(name: string): FormControl {
    return this.form.get(name) as FormControl;
  }

  ngOnDestroy(): void {
    this.destroyed$.next(true);
    this.destroyed$.complete();
  }

  validateContentCodeExist(control: AbstractControl): Observable<ValidationErrors | null> {
    return timer(300).pipe(
      switchMap(() =>
        this.contentService
          .checkContentCodeExist(control.value)
          .pipe(map((isExist) => (isExist ? { contentCodeDuplicated: true } : null))),
      ),
    );
  }
}
