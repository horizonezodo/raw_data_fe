import { Component, inject, OnInit } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { CommonModule } from '@angular/common';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { BtnComponent, FormFieldComponent, ToastService } from '@epas/core';
import { CommonService } from '@/services/common.service';
import { BaseRateService } from '@/services/base-rate.service';
import { Observable, map, catchError, of } from 'rxjs';
import { Common } from '@/interfaces/common.interface';
import { BaseRateDTO } from '@/interfaces/interest-process.interface';

@Component({
  selector: 'app-product-detail-dialog',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCheckboxModule,
    BtnComponent,
    FormFieldComponent
  ],
  templateUrl: './product-detail-dialog.component.html',
})
export class ProductDetailDialogComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly dialogRef = inject(MatDialogRef<ProductDetailDialogComponent>);
  private readonly commonService = inject(CommonService);
  private readonly baseRateService = inject(BaseRateService);
  private readonly ts = inject(ToastService);
  public data = inject(MAT_DIALOG_DATA);

  form!: FormGroup;
  isView = false;
  get title(): string {
    return this.isView ? 'Xem thông tin sản phẩm chi tiết' : 'Thêm mới thông tin sản phẩm chi tiết';
  }

  // Dropdown data
  listMaturityDateRule: Common[] = []; // CM121
  listInterestPaymentMethod: Common[] = []; // CM122
  listInterestCalcMethod: Common[] = []; // CM123
  listInterestDateMethod: Common[] = []; // CM124
  listInterestStartMethod: Common[] = []; // CM125
  listOverdueCheckCond: Common[] = []; // CM126
  listOverdueInterestType: Common[] = []; // CM127
  listPenaltyInterestType: Common[] = []; // CM128
  listApplyType: Common[] = []; // CM091
  listBaseRate: BaseRateDTO[] = [];

  ngOnInit(): void {
    this.initForm();
    this.loadDropdownData();

    if (this.data?.isView) {
      this.isView = true;
      this.form.disable();
    }
    if (this.data?.data) {
      this.form.patchValue(this.data.data);
    }
  }

  initForm() {
    this.form = this.fb.group({
      effectiveDate: [this.today(), Validators.required],
      principalGraceDay: [0],
      interestGraceDay: [0],
      maturityDateRule: ['', Validators.required],
      interestPaymentMethod: ['', Validators.required],
      isAccruedCalc: [false],
      interestCalcMethod: [''],
      interestBaseCode: [''],
      isInterestDiffMgmt: [false],
      interestDateMethod: [''],
      interestStartMethod: [''],
      overdueCheckCond: [''],
      overdueInterestType: [''],
      overdueInterestValue: [0],
      penaltyInterestType: [''],
      penaltyInterestValue: [0]
    });
  }

  private today(): string {
    const d = new Date();
    d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
    return d.toISOString().split('T')[0];
  }

  loadDropdownData() {
    // Load all common codes
    this.loadCommonByParentCode('CM121').subscribe(res => this.listMaturityDateRule = res);
    this.loadCommonByParentCode('CM122').subscribe(res => this.listInterestPaymentMethod = res);
    this.loadCommonByParentCode('CM123').subscribe(res => this.listInterestCalcMethod = res);
    this.loadCommonByParentCode('CM124').subscribe(res => this.listInterestDateMethod = res);
    this.loadCommonByParentCode('CM125').subscribe(res => this.listInterestStartMethod = res);
    this.loadCommonByParentCode('CM126').subscribe(res => this.listOverdueCheckCond = res);
    this.loadCommonByParentCode('CM127').subscribe(res => this.listOverdueInterestType = res);
    this.loadCommonByParentCode('CM128').subscribe(res => this.listPenaltyInterestType = res);
    this.loadCommonByParentCode('CM091').subscribe(res => this.listApplyType = res);

    // Load base rate
    this.baseRateService.getAll().subscribe({
      next: (res) => {
        this.listBaseRate = res || [];
      },
      error: (err) => {
        this.ts.showError('Lỗi tải dữ liệu cơ sở tính lãi: ' + err.message);
      }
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

  getControl(controlName: string): AbstractControl {
    return this.form.get(controlName) as AbstractControl;
  }

  onSave() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.dialogRef.close(this.form.getRawValue());
  }

  onCancel() {
    this.dialogRef.close();
  }
}
