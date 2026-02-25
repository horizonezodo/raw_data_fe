import { ChangeDetectorRef, Component, Inject, OnDestroy, OnInit, ViewChild } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

import { map, Observable, ReplaySubject, switchMap, takeUntil, timer } from 'rxjs';
import { InterestInfoComponent } from '../interest-info/interest-info.component';
import { Action, DataDialog, ToastService, TitleFlexComponent, BtnComponent, FormFieldComponent } from '@epas/core';
import { CtgCfgInterestRateService } from '@/services/ctg-cfg-interest-rate.service';

import { OrganizationService } from '@/services/organization.service';
import { CommonService } from '@/services/common.service';
import { CtgCfgBusModuleService } from '@/services/ctg-cfg-bus-module.service';
import { CtgInfCurrencyTypeService } from '@/services/ctg-inf-currency-type.service';
import { ComInfOrganizationModel } from '@/interfaces/com-inf-organization.interface';
import { CtgInfCurrencyTypeModel } from '@/interfaces/ctg-inf-currency-type.model';
import { CtgCfgBusModuleModel } from '@/interfaces/ctg-cfg-bus-module.model';
import { Common } from '@/interfaces/common.interface';
import { CtgCfgInterestRateModel } from '@/interfaces/ctg-cfg-interest-rate.interface';
import { MatAccordion, MatExpansionPanel, MatExpansionPanelHeader, MatExpansionPanelTitle } from "@angular/material/expansion";
import { CommonModule } from '@angular/common';
import { MatCheckbox } from "@angular/material/checkbox";

export class StateModel {
  code: number;
  name: string;

  constructor(code: number, name: string) {
    this.code = code;
    this.name = name;
  }
}

@Component({
  selector: 'lib-interest-rate-detail',
  templateUrl: './interest-rate-detail.component.html',
  styleUrls: ['./interest-rate-detail.component.scss'],
  imports: [CommonModule, TitleFlexComponent, MatAccordion, MatExpansionPanel, MatExpansionPanelHeader, MatExpansionPanelTitle, ReactiveFormsModule, InterestInfoComponent, BtnComponent, FormFieldComponent, MatCheckbox],
})
export class InterestRateDetailComponent implements OnInit, OnDestroy {
  interestCode!: string;
  form!: FormGroup;
  title!: string;
  isView: boolean = false;
  isEdit: boolean = false;
  isAdd: boolean = false;
  isLoading: boolean = true;
  organizations!: ComInfOrganizationModel[];
  currencyTypes!: CtgInfCurrencyTypeModel[];
  busModules!: CtgCfgBusModuleModel[];
  commons!: Common[];
  interestRate!: CtgCfgInterestRateModel;
  private readonly destroyed$: ReplaySubject<false> = new ReplaySubject(1);

  constructor(
    private readonly fb: FormBuilder,
    private readonly cdr: ChangeDetectorRef,
    private readonly ts: ToastService,
    private readonly dialogRef: MatDialogRef<InterestRateDetailComponent>,
    private readonly ctgCfgInterestService: CtgCfgInterestRateService,
    private readonly organizationService: OrganizationService,
    private readonly currencyTypeService: CtgInfCurrencyTypeService,
    private readonly commonService: CommonService,
    private readonly busModuleService: CtgCfgBusModuleService,
    @Inject(MAT_DIALOG_DATA)
    public ctgCfgInterestRate: DataDialog<any>,
  ) {
    if (ctgCfgInterestRate.action == Action.VIEW) {
      this.isView = true;
    }
    if (ctgCfgInterestRate.action == Action.EDIT) {
      this.isEdit = true;
    }
    if (ctgCfgInterestRate.action == Action.ADD) {
      this.isAdd = true;
    }
  }

  states: StateModel[] = [
    { name: 'Hiệu lực', code: 1 },
    { name: 'Hết hiệu lực', code: 0 },
  ];

  initForm() {
    this.form = this.fb.group({
      interestCode: ['', [Validators.required], this.validateCodeExist.bind(this)],
      orgCode: ['', [Validators.required]],
      interestName: ['', [Validators.required]],
      moduleCode: ['', [Validators.required]],
      interestType: ['', [Validators.required]],
      isActive: [true, [Validators.required]],
      currencyCode: ['', [Validators.required]],
      isByBalance: [false],
    });
  }

  ngOnInit() {
    this.getOrganizations();
    this.getBusModules();
    this.getInterestTypes('CM057');
    this.getCurrencyTypes();
    this.initForm();
    if (this.isView) {
      this.getInfo(this.ctgCfgInterestRate.data);
      this.onView();
    } else if (this.isEdit) {
      this.getInfo(this.ctgCfgInterestRate.data);
      this.onEdit();
    } else {
      this.onAdd();
    }
  }

  getOrganizations() {
    this.organizationService
      .getAll()
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res: any) => {
          this.organizations = res.data;

          this.cdr.detectChanges();
        },
        error: () => {
          this.ts.showError('Lỗi tải dữ liệu', 'Errors');
          this.isLoading = false;
          this.cdr.detectChanges();
        },
      });
  }

  getCurrencyTypes() {
    this.currencyTypeService
      .getAll()
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res: any) => {
          this.currencyTypes = res.data;

          this.cdr.detectChanges();
        },
        error: () => {
          this.ts.showError('Lỗi tải dữ liệu', 'Errors');
          this.isLoading = false;
          this.cdr.detectChanges();
        },
      });
  }

  getBusModules() {
    this.busModuleService
      .getAll()
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res: any) => {
          this.busModules = res.data;
          this.cdr.detectChanges();
        },
        error: () => {
          this.ts.showError('Lỗi tải dữ liệu', 'Errors');
          this.isLoading = false;
          this.cdr.detectChanges();
        },
      });
  }

  getInterestTypes(commonTypeCode: string) {
    this.commonService
      .getAllByTypeCode(commonTypeCode)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res: any) => {
          this.commons = res;

          this.cdr.detectChanges();
        },
        error: () => {
          this.ts.showError('Lỗi tải dữ liệu', 'Errors');
          this.isLoading = false;
          this.cdr.detectChanges();
        },
      });
  }

  getInfo(data: CtgCfgInterestRateModel) {
    this.ctgCfgInterestService
      .getDetail(data.interestCode)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res: any) => {
          this.interestRate = res.data;
          this.form?.patchValue(res.data);
          this.interestCode = this.form.get('interestCode')?.value;
          this.isByBalance = this.interestRate.isByBalance;
          this.cdr.detectChanges();
        },
        error: () => {
          this.ts.showError('Lỗi tải dữ liệu', 'Errors');
          this.isLoading = false;
          this.cdr.detectChanges();
        },
      });
  }

  onView() {
    this.title = 'Xem chi tiết thông tin lãi suất';

    this.form.disable();
  }

  onEdit() {
    this.title = 'Sửa thông tin lãi suất';
    this.form.get('interestCode')?.disable();
  }
  onAdd() {
    this.title = 'Thêm thông tin lãi suất';
  }

  isSubmitting = false;

  onSubmit() {
    if (this.isSubmitting) return;
    this.isSubmitting = true;
    if (this.form.invalid) {
      this.ts.showWarning('Vui lòng nhập đầy đủ thông tin bắt buộc!', 'Cảnh báo');
      this.form.markAllAsTouched();
      this.isSubmitting = false;
      return;
    }

    this.interestRate = this.getTrimmedValue(this.form);

    this.handleCreateInterestRateDtl();
    this.isSubmitting = false;

    if (this.interestRateInfoComponent.isCheck) {
      this.isEdit ? this.onUpdate(this.interestRate) : this.onCreate(this.interestRate);
    }
  }
  getTrimmedValue(form: FormGroup): any {
    const raw = form.getRawValue();
    const trimmed: any = {};
    for (const key in raw) {
      const val = raw[key];
      trimmed[key] = typeof val === 'string' ? val.trim() : val;
    }
    return trimmed;
  }

  onUpdate(data: CtgCfgInterestRateModel) {
    this.ctgCfgInterestService
      .update(data)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res: any) => {
          this.isLoading = false;
          this.cdr.detectChanges();
          this.ts.showSuccess('Sửa thành công', 'Success');
          this.closeModal(true);
        },
        error: () => {
          this.ts.showError('Lỗi update dữ liệu', 'Errors');
          this.isLoading = false;
          this.cdr.detectChanges();
        },
      });
  }
  onCreate(data: CtgCfgInterestRateModel) {
    this.ctgCfgInterestService
      .create(data)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res: any) => {
          this.ts.showSuccess('Tạo mới thành công', 'Success');

          this.isLoading = false;
          this.cdr.detectChanges();
          this.closeModal(true);
        },
        error: () => {
          this.ts.showError('Lỗi tạo mới dữ liệu', 'Errors');
          this.isLoading = false;
          this.cdr.detectChanges();
        },
      });
  }
  closeModal(ok: boolean): void {
    this.dialogRef.close(ok);
  }

  allowOnlyPositiveIntegers(event: KeyboardEvent) {
    const code = event.key.codePointAt(0);

    if (!code || code < 48 || code > 57) {
      event.preventDefault();
    }
  }
  ngOnDestroy() {
    this.destroyed$.complete();
    this.destroyed$.unsubscribe();
  }

  @ViewChild('interestRateDetail')
  interestRateInfoComponent!: InterestInfoComponent;

  handleCreateInterestRateDtl() {
    this.interestRateInfoComponent.interestRate = this.interestRate;

    if (this.isEdit) {
      this.interestRateInfoComponent.onUpdate();
    } else {
      this.interestRateInfoComponent.createInterestRateDtl();
    }
  }

  validateCodeExist(control: AbstractControl): Observable<ValidationErrors | null> {
    return timer(300).pipe(
      switchMap(() =>
        this.ctgCfgInterestService.checkExist(control.value).pipe(
          map((isValid) => {
            if (isValid) {
              return {
                isExist: true,
              };
            }
            return null;
          }),
        ),
      ),
    );
  }

  isByBalance: boolean = false;
  onByBalanceChange() {
    this.isByBalance = !this.isByBalance;
    this.form.get('isByBalance')?.setValue(this.isByBalance);
  }
}
