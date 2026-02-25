
import { NgClass } from '@angular/common';
import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { Action, BtnComponent, DataDialog, FormFieldComponent, TextareaComponent, ToastService } from '@epas/core';

import { ReplaySubject } from 'rxjs';
import { MatCheckbox } from '@angular/material/checkbox';
import { CommonService } from '@/services/common.service';
import { Common } from '@/interfaces/common.interface';
import { DepProductDtlModel } from '@/interfaces/dep-product-dtl.interface';
import {BaseIntService} from '@/services/base-int.service';
import {BaseInt} from '@/interfaces/base-int.interface';

@Component({
  selector: 'app-dep-product-dtl-info-dtl',
  templateUrl: './dep-product-dtl-info-dtl.component.html',
  styleUrls: ['./dep-product-dtl-info-dtl.component.scss'],
  imports: [
    ReactiveFormsModule,
    NgClass,
    BtnComponent,
    FormFieldComponent,
    MatCheckbox,
    TextareaComponent,
  ],
  standalone: true,
})
export class DepProductDtlInfoDtlComponent implements OnInit, OnDestroy {
  private readonly toastService = inject(ToastService);
  private readonly commonService = inject(CommonService);
  private readonly baseIntService = inject(BaseIntService);
  private readonly fb = inject(FormBuilder);
  private readonly dialogRef = inject(MatDialogRef<DepProductDtlInfoDtlComponent>);
  public country = inject(MAT_DIALOG_DATA) as DataDialog<any>;

  formDepProductDtl!: FormGroup;
  data: DepProductDtlModel;
  isAdd: boolean;
  isView: boolean;
  isEdit: boolean;
  title = '';
  maturityDateRuleList: Common[] = [];
  interestCalcMethodList: Common[] = [];
  interestDateMethodList: Common[] = [];
  baseIntCodeList: BaseInt[] = [];
  interestStartMethodList: Common[] = [];

  private readonly destroyed$: ReplaySubject<boolean> = new ReplaySubject(1);

  constructor() {
    const { action } = this.country;
    this.isView = action === Action.VIEW;
    this.isEdit = action === Action.EDIT;
    this.isAdd = action == Action.ADD;
    this.data = this.country.data;
  }

  initForm() {
    this.formDepProductDtl = this.fb.group({
      effectiveDate: ['', [Validators.required]],
      maturityDateRule: [''],
      interestCalcMethod: [''],
      interestDateMethod: [''],
      interestBaseCode: ['CSTL01'],
      interestStartMethod: [''],
      isEarlySettlement: [true],
      isPartialWithdraw: [true],
    });
  }

  ngOnInit(): void {
    this.initForm();
    this.getAllCommon('CM140', 'maturityDateRuleList');
    this.getAllCommon('CM137', 'interestCalcMethodList');
    this.getAllCommon('CM138', 'interestDateMethodList');
    this.getAllBaseInt();
    this.getAllCommon('CM139', 'interestStartMethodList');

    if (this.isEdit || this.isView) {
      if (this.isEdit) {
        this.title = 'Sửa thông tin sản phẩm chi tiết';
      } else {
        this.formDepProductDtl.disable();
        this.title = 'Xem thông tin sản phẩm chi tiết';
      }
      // Populate form với data khi edit/view
      if (this.data) {
        this.populateForm(this.data);
      }
    } else {
      this.title = 'Thêm mới thông tin sản phẩm chi tiết';
    }
  }

  private populateForm(data: DepProductDtlModel): void {
    // Format effectiveDate để hiển thị trong input date
    let effectiveDateValue = '';
    if (data.effectiveDate) {
      const dateValue = data.effectiveDate as any;
      if (typeof dateValue === 'string') {
        effectiveDateValue = dateValue.split('T')[0];
      } else if (dateValue instanceof Date) {
        effectiveDateValue = dateValue.toISOString().split('T')[0];
      }
    }

    this.formDepProductDtl.patchValue({
      effectiveDate: effectiveDateValue,
      maturityDateRule: data.maturityDateRule || '',
      interestCalcMethod: data.interestCalcMethod || '',
      interestDateMethod: data.interestDateMethod || '',
      interestBaseCode: data.interestBaseCode || 'CSTL01',
      interestStartMethod: data.interestStartMethod || '',
      isEarlySettlement: data.isEarlySettlement === 1 || (data.isEarlySettlement as any) === true,
      isPartialWithdraw: data.isPartialWithdraw === 1 || (data.isPartialWithdraw as any) === true,
    });
  }

  onSubmit(): void {
    if (this.formDepProductDtl.invalid) {
      this.toastService.showWarning(
        'Vui lòng kiểm tra và nhập đầy đủ thông tin bắt buộc!',
        'Cảnh báo',
      );
      this.formDepProductDtl.markAllAsTouched();
      return;
    }

    if (this.isEdit) {
      const formUpdate = this.formDepProductDtl.getRawValue();
      this.updateReport(formUpdate);
    } else if (!this.isView) {
      const formCreate = this.formDepProductDtl.getRawValue();
      this.createReport(formCreate);
    }
  }

  private createReport(formData: any): void {
    // Tạo object mới từ form data
    const newData: DepProductDtlModel = {
      id: '',
      orgCode: this.data?.orgCode || '',
      ibmDepProductCode: this.data?.ibmDepProductCode || '',
      effectiveDate: formData.effectiveDate,
      interestCalcMethod: formData.interestCalcMethod || '',
      interestBaseCode: formData.interestBaseCode || 'CSTL01',
      interestDateMethod: formData.interestDateMethod || '',
      isPartialWithdraw: formData.isPartialWithdraw ? 1 : 0,
      isEarlySettlement: formData.isEarlySettlement ? 1 : 0,
      interestStartMethod: formData.interestStartMethod || '',
      maturityDateRule: formData.maturityDateRule || '',
      description: formData.description || '',
      interestCalcMethodName: this.getCommonName(formData.interestCalcMethod, this.interestCalcMethodList),
      interestDateMethodName: this.getCommonName(formData.interestDateMethod, this.interestDateMethodList),
      interestBaseCodeName: this.getBaseIntName(formData.interestBaseCode),
    };

    this.toastService.showSuccess('Thêm mới sản phẩm chi tiết thành công!');
    this.closeModal({ success: true, data: newData });
  }

  private updateReport(formData: any): void {
    // Cập nhật object từ form data
    const updatedData: DepProductDtlModel = {
      ...this.data,
      effectiveDate: formData.effectiveDate,
      interestCalcMethod: formData.interestCalcMethod || '',
      interestBaseCode: formData.interestBaseCode || 'CSTL01',
      interestDateMethod: formData.interestDateMethod || '',
      isPartialWithdraw: formData.isPartialWithdraw ? 1 : 0,
      isEarlySettlement: formData.isEarlySettlement ? 1 : 0,
      interestStartMethod: formData.interestStartMethod || '',
      maturityDateRule: formData.maturityDateRule || '',
      description: formData.description || '',
      interestCalcMethodName: this.getCommonName(formData.interestCalcMethod, this.interestCalcMethodList),
      interestDateMethodName: this.getCommonName(formData.interestDateMethod, this.interestDateMethodList),
      interestBaseCodeName: this.getBaseIntName(formData.interestBaseCode),
    };

    this.toastService.showSuccess('Cập nhật thông tin sản phẩm chi tiết thành công!', 'Thành công');
    this.closeModal({ success: true, data: updatedData });
  }

  private getCommonName(code: string, list: Common[]): string {
    const item = list.find(x => x.commonCode === code);
    return item?.commonName || '';
  }

  private getBaseIntName(code: string): string {
    const item = this.baseIntCodeList.find(x => x.baseIntCode === code);
    return item ? `${item.intNumr} / ${item.intDnmr}` : '';
  }

  getAllCommon(commonCode: string, targetKey: keyof this) {
    this.commonService.getAllByTypeCode(commonCode).subscribe({
      next: (res: any) => {
        this[targetKey] = res;
      }
    });
  }

  getAllBaseInt() {
    this.baseIntService.getAllBaseInt().subscribe({
      next: (res: any) => {
        this.baseIntCodeList = res;
      }
    });
  }

  closeModal(result?: any): void {
    this.dialogRef.close(result);
  }

  getControl(controlName: string): FormControl {
    return this.formDepProductDtl.get(controlName) as FormControl;
  }

  ngOnDestroy(): void {
    this.destroyed$.next(true);
    this.destroyed$.complete();
  }
}
