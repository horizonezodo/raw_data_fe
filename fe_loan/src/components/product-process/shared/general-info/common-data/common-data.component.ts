import { CtgInfCurrencyTypeService } from '@/services/ctg-inf-currency-type.service';
import { CtgInfCurrencyTypeModel } from '@/interfaces/ctg-inf-currency-type.model';
import { ComInfOrganizationModel } from '@/interfaces/com-inf-organization.interface';
import { ChangeDetectorRef, Component, inject, Input, OnInit } from '@angular/core';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  ValidatorFn,
} from '@angular/forms';
import { FormFieldComponent, ToastService, MODAL_SIZE } from '@epas/core';
import { Common } from '@/interfaces/common.interface';
import { Observable, map, catchError, of, Subscription } from 'rxjs';
import { CommonService } from '@/services/common.service';
import { OrganizationService } from '@/services/organization.service';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatIconModule } from '@angular/material/icon';
import { CommonModule } from '@angular/common';
import { MatDialog } from '@angular/material/dialog';
import { SelectInterestRateComponent, InterestRateOption } from '../../dialogs/select-interest-rate/select-interest-rate.component';
import { SelectClassificationComponent, ClassificationOption } from '../../dialogs/select-classification/select-classification.component';
import { SelectAccountStructureComponent, AccountStructureOption } from '../../dialogs/select-account-structure/select-account-structure.component';
import { FormAuditService } from '@/services/audit-service.service';
import { InterestProcessService } from '@/services/interest-process.service';
import { ProductProcessService } from '@/services/product-process.service';

@Component({
  selector: 'app-common-data',
  imports: [
    FormFieldComponent,
    ReactiveFormsModule,
    MatCheckboxModule,
    MatIconModule,
    CommonModule
  ],
  templateUrl: './common-data.component.html',
  styleUrls: ['./common-data.component.scss'],
})
export class CommonDataComponent implements OnInit {
  @Input() formBasicInfo!: FormGroup;
  @Input() isAuditMode: boolean = false;
  @Input() isView: boolean = false;
  listOrg: ComInfOrganizationModel[] = [];
  listCurrency: CtgInfCurrencyTypeModel[] = [];
  listLoanTermTypeCode: Common[] = [];
  listLnmProductTypeCode: Common[] = [];

  private readonly commonService = inject(CommonService);
  private readonly organizationService = inject(OrganizationService);
  private readonly currencyTypeService = inject(CtgInfCurrencyTypeService);
  private readonly ts = inject(ToastService)
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly dialog = inject(MatDialog);
  public formStateService = inject(FormAuditService);
  private readonly interestProcessService = inject(InterestProcessService);
  private readonly productProcessService = inject(ProductProcessService);

  private readonly subs = new Subscription();

  ngOnInit(): void {
    this.attachLoanTermValidator();
    this.loadOrganizations();
    this.getCurrencyTypes();
    this.loadCommonByParentCode('CM120').subscribe((res) => {
      this.listLoanTermTypeCode = res;
    });
    this.loadCommonByParentCode('CM129').subscribe((res) => {
      this.listLnmProductTypeCode = res;
    });

    this.setupDisplayNameResolvers();
  }
  private setupDisplayNameResolvers(): void {
    this.tryResolveInterestRateName();
    this.tryResolveAccClassName();
    this.tryResolveAccStructureName();

    const interestRateCodeCtrl = this.formBasicInfo.get('interestRateCode');
    if (interestRateCodeCtrl) {
      this.subs.add(interestRateCodeCtrl.valueChanges.subscribe(() => this.tryResolveInterestRateName()));
    }

    const accClassCodeCtrl = this.formBasicInfo.get('accClassCode');
    if (accClassCodeCtrl) {
      this.subs.add(accClassCodeCtrl.valueChanges.subscribe(() => this.tryResolveAccClassName()));
    }

    const accStructureCodeCtrl = this.formBasicInfo.get('accStructureCode');
    if (accStructureCodeCtrl) {
      this.subs.add(accStructureCodeCtrl.valueChanges.subscribe(() => this.tryResolveAccStructureName()));
    }
  }

  private tryResolveInterestRateName(): void {
    const code = this.formBasicInfo.get('interestRateCode')?.value;
    const nameCtrl = this.formBasicInfo.get('interestRateName');
    if (!code || !nameCtrl || nameCtrl.value) return;

    this.subs.add(
      this.interestProcessService.getInterestRateList().subscribe({
        next: (res) => {
          const found = (res?.data || []).find((x) => x.interestRateCode === code);
          if (found?.interestRateName) {
            nameCtrl.setValue(found.interestRateName);
          }
        },
      }),
    );
  }

  private tryResolveAccClassName(): void {
    const code = this.formBasicInfo.get('accClassCode')?.value;
    const nameCtrl = this.formBasicInfo.get('accClassName');
    if (!code || !nameCtrl || nameCtrl.value) return;

    this.subs.add(
      this.productProcessService.getClassificationList(code, { page: 0, size: 200 }).subscribe({
        next: (res) => {
          const rows = res?.data?.content || [];
          const found = rows.find((x: any) => x.accClassCode === code);
          if (found?.accClassName) {
            nameCtrl.setValue(found.accClassName);
          }
        },
      }),
    );
  }

  private tryResolveAccStructureName(): void {
    const code = this.formBasicInfo.get('accStructureCode')?.value;
    const nameCtrl = this.formBasicInfo.get('accStructureName');
    if (!code || !nameCtrl || nameCtrl.value) return;

    this.subs.add(
      this.productProcessService.getAccountStructureList({ page: 0, size: 1000 }).subscribe({
        next: (res) => {
          const rows = res?.data?.content || [];
          const found = rows.find((x: any) => x.accStructureCode === code);
          if (found?.accStructureName) {
            nameCtrl.setValue(found.accStructureName);
          }
        },
      }),
    );
  }

  onApplyAllOrgChange(checked: boolean) {
    this.formBasicInfo.get('applyAllOrg')?.setValue(checked);
  }

  onBlur(controlName: string, label: string): void {
    if (!this.isAuditMode) return;
    const control = this.formBasicInfo.get(controlName);
    if (!control?.dirty) return;

    this.formStateService.auditChange(
      controlName,
      label,
      control.value,
      'Chỉnh sửa thông tin'
    );
  }

  getControl(controlName: string): FormControl {
    return this.formBasicInfo.get(controlName) as FormControl;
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

  loadOrganizations(): void {
    this.organizationService.getAll().subscribe((res) => {
      this.listOrg = res.data || [];
    });
  }

  getCurrencyTypes() {
    this.currencyTypeService
      .getAll()
      .subscribe({
        next: (res: any) => {
          this.listCurrency = res.data;
        },
        error: () => {
          this.ts.showError('Lỗi tải dữ liệu', 'Errors');
          this.cdr.detectChanges();
        },
      });
  }

  openSelectInterestRate() {
    if (this.isView) return;
    const dialogRef = this.dialog.open(SelectInterestRateComponent, {
      ...MODAL_SIZE.LARGE,
      data: {}
    });

    dialogRef.afterClosed().subscribe((result: InterestRateOption) => {
      if (result) {
        const interestRateCodeControl = this.formBasicInfo.get('interestRateCode');
        const interestRateNameControl = this.formBasicInfo.get('interestRateName');
        if (interestRateCodeControl && interestRateNameControl) {
          if (this.isAuditMode && interestRateCodeControl.value !== result.interestRateCode) {
            this.formStateService.auditChange(
              'interestRateCode',
              'Mã lãi suất',
              result.interestRateCode,
              'Chỉnh sửa thông tin'
            );
          }
          interestRateCodeControl.setValue(result.interestRateCode);
          interestRateNameControl.setValue(result.interestRateName);
        }
      }
    });
  }

  openSelectClassification() {
    if (this.isView) return;
    const dialogRef = this.dialog.open(SelectClassificationComponent, {
      ...MODAL_SIZE.LARGE,
      data: {}
    });

    dialogRef.afterClosed().subscribe((result: ClassificationOption) => {
      if (result) {
        const accClassCodeControl = this.formBasicInfo.get('accClassCode');
        const accClassNameControl = this.formBasicInfo.get('accClassName');
        if (accClassCodeControl && accClassNameControl) {
          if (this.isAuditMode && accClassCodeControl.value !== result.accClassCode) {
            this.formStateService.auditChange(
              'accClassCode',
              'Mã phân loại',
              result.accClassCode,
              'Chỉnh sửa thông tin'
            );
          }
          accClassCodeControl.setValue(result.accClassCode);
          accClassNameControl.setValue(result.accClassName);
        }
      }
    });
  }

  openSelectAccountStructure() {
    if (this.isView) return;
    const dialogRef = this.dialog.open(SelectAccountStructureComponent, {
      ...MODAL_SIZE.LARGE,
      data: {}
    });

    dialogRef.afterClosed().subscribe((result: AccountStructureOption) => {
      if (result) {
        const accStructureCodeControl = this.formBasicInfo.get('accStructureCode');
        const accStructureNameControl = this.formBasicInfo.get('accStructureName');
        if (accStructureCodeControl && accStructureNameControl) {
          if (this.isAuditMode && accStructureCodeControl.value !== result.accStructureCode) {
            this.formStateService.auditChange(
              'accStructureCode',
              'Mã cấu trúc TK',
              result.accStructureCode,
              'Chỉnh sửa thông tin'
            );
          }
          accStructureCodeControl.setValue(result.accStructureCode);
          accStructureNameControl.setValue(result.accStructureName);
        }
      }
    });
  }

  private attachLoanTermValidator() {
    if (!this.formBasicInfo) return;

    const validators: ValidatorFn[] = [];

    if (this.formBasicInfo.validator) {
      validators.push(this.formBasicInfo.validator);
    }

    validators.push(this.loanTermRangeValidator);

    this.formBasicInfo.setValidators(validators);
    this.formBasicInfo.updateValueAndValidity({ emitEvent: false });
  }

  validateLoanTerm() {
    const from = this.formBasicInfo.get('loanTermFrom')?.value;
    const to = this.formBasicInfo.get('loanTermTo')?.value;
    if (from !== null && to !== null && to < from) {
      this.ts.showError('Thời gian đến phải lớn hơn hoặc bằng thời gian từ');
      this.formBasicInfo.get('loanTermTo')?.setErrors({ invalid: true });
    }
  }


  loanTermRangeValidator: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
    const group = control as FormGroup;

    const fromCtrl = group.get('loanTermFrom');
    const toCtrl = group.get('loanTermTo');

    if (!fromCtrl || !toCtrl) return null;

    if (!fromCtrl.touched || !toCtrl.touched) return null;

    const from = fromCtrl.value;
    const to = toCtrl.value;

    if (from == null || to == null) return null;

    return to >= from ? null : { loanTermInvalid: true };
  };

  validateExpiryDate() {
    const effectiveDate = this.formBasicInfo.get('effectiveDate')?.value;
    const expiryDate = this.formBasicInfo.get('expiryDate')?.value;
    if (effectiveDate && expiryDate && new Date(expiryDate) < new Date(effectiveDate)) {
      this.ts.showError('Ngày hết hiệu lực phải lớn hơn hoặc bằng ngày hiệu lực');
      this.formBasicInfo.get('expiryDate')?.setErrors({ invalid: true });
    }
  }
}
