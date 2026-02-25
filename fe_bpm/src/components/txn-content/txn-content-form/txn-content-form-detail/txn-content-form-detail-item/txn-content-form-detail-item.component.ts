import { Component, inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { CommonService } from '@/services/common.service';
import {
  AbstractControl,
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import {
  ComCfgTxnContentDtlDto,
  ComCfgTxnContentDtlSaveDto,
} from '@/interfaces/com-cfg-txn-content.interface';
import { Action, BtnComponent, FormFieldComponent } from '@epas/core';
import { Common } from '@/interfaces/common.interface';
import { map, Observable, of, switchMap, timer } from 'rxjs';
import { ComCfgTxnContentService } from '@/services/com-cfg-txn-content.service';

@Component({
  selector: 'app-txn-content-dtl-detail',
  standalone: true,
  imports: [FormFieldComponent, ReactiveFormsModule, BtnComponent],
  templateUrl: './txn-content-form-detail-item.component.html',
})
export class TxnContentFormDetailItemComponent implements OnInit {
  form!: FormGroup;

  action!: Action;
  isView = false;
  isEdit = false;
  title = '';

  valueTypes: Common[] = [];
  formatMasks: Common[] = [];

  public readonly data = inject<{
    action: Action;
    data?: ComCfgTxnContentDtlDto;
    contentCode: string;
  }>(MAT_DIALOG_DATA);

  private readonly fb = inject(FormBuilder);
  private readonly commonService = inject(CommonService);
  private readonly contentService = inject(ComCfgTxnContentService);
  private readonly dialogRef = inject(MatDialogRef<TxnContentFormDetailItemComponent>);

  ngOnInit(): void {
    this.action = this.data.action;
    this.isView = this.action === Action.VIEW;
    this.isEdit = this.action === Action.EDIT;
    this.title = this.getTitle();

    this.initForm();
    this.loadCommon();

    if (this.isView) this.form.disable();
    if (this.isEdit) this.form.get('contentDtlCode')?.disable();
  }

  private getTitle(): string {
    if (this.isView) return 'Xem thông tin thành phần diễn giải';
    if (this.isEdit) return 'Sửa thông tin thành phần diễn giải';
    return 'Thêm thông tin thành phần diễn giải';
  }

  private initForm(): void {
    this.form = this.fb.group({
      contentDtlCode: ['', [Validators.required], this.validateContentDtlCodeExist.bind(this)],
      contentValueType: [null],
      contentValueTypeCode: ['', Validators.required],
      formatMask: ['', Validators.required],
      sortNumber: [null, Validators.required],
      length: [null],
      contentValue: ['', Validators.required],
    });
  }

  private loadCommon(): void {
    this.commonService.getAllByTypeCode('CM118').subscribe((res) => {
      this.valueTypes = res;

      if (this.data.data) {
        const matched = this.valueTypes.find(
          (v) => v.commonName === this.data.data?.contentValueTypeName,
        );

        this.form.patchValue({
          contentDtlCode: this.data.data.contentDtlCode,
          contentValueType: this.data.data?.contentValueTypeName,
          contentValueTypeCode: matched?.commonCode ?? '',
          formatMask: this.data.data.formatMask,
          sortNumber: this.data.data.sortNumber,
          length: this.data.data.length,
          contentValue: this.data.data.contentValue,
        });
      }
    });

    this.commonService.getAllByTypeCode('CM119').subscribe((res) => {
      this.formatMasks = res;
    });
  }

  onSubmit(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid) return;

    const raw = this.form.getRawValue();

    const selectedType = this.valueTypes.find((v) => v.commonCode === raw.contentValueTypeCode);

    const payload: ComCfgTxnContentDtlSaveDto = {
      id: this.data.data?.id,
      contentDtlCode: raw.contentDtlCode,
      sortNumber: raw.sortNumber,
      length: raw.length,
      contentValue: raw.contentValue,
      formatMask: raw.formatMask,
      contentValueType: raw.contentValueTypeCode,
      contentValueTypeName: selectedType?.commonName ?? '',
    };

    this.dialogRef.close(payload);
  }

  close(): void {
    this.dialogRef.close(false);
  }

  getControl(name: string) {
    return this.form.get(name);
  }

  private validateContentDtlCodeExist(
    control: AbstractControl,
  ): Observable<ValidationErrors | null> {
    if (!control.value || !this.data?.contentCode) {
      return of(null);
    }

    if (this.isEdit && control.value === this.data.data?.contentDtlCode) {
      return of(null);
    }

    return timer(300).pipe(
      switchMap(() =>
        this.contentService
          .checkDetailCodeExist(this.data.contentCode, control.value)
          .pipe(map((isExist) => (isExist ? { contentDtlCodeDuplicated: true } : null))),
      ),
    );
  }
}
