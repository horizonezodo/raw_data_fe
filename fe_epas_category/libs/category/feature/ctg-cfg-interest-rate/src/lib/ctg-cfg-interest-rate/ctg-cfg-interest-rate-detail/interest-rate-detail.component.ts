import {
  ChangeDetectorRef,
  Component,
  Inject,
  OnDestroy,
  OnInit,
  ViewChild,
} from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, ValidationErrors, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { Action, DataDialog, ToastService } from '@mfe/service-common';
import {
  Common,
  CommonService,
  CtgCfgBusModuleModel,
  CtgCfgBusModuleService,
  CtgCfgInterestRateDtlService,
  CtgCfgInterestRateModel,
  CtgCfgInterestRateService,
  CtgInfCurrencyTypeModel,
  CtgInfCurrencyTypeService,
  Organization,
  OrganizationService,
} from 'category-data-access';
import { map, Observable, ReplaySubject, switchMap, takeUntil, timer } from 'rxjs';
import { InterestInfoComponent } from '../interest-info/interest-info.component';
import { CustomTbBeComponent } from 'custom-tb-be';

export class StateModel {
  code: boolean;
  name: string;

  constructor(code: boolean, name: string) {
    this.code = code;
    this.name = name;
  }
}

@Component({
  selector: 'lib-interest-rate-detail',
  templateUrl: './interest-rate-detail.component.html',
  styleUrls: ['./interest-rate-detail.component.scss'],
})
export class InterestRateDetailComponent implements OnInit, OnDestroy {
  interestCode:string;
  form: FormGroup;
  title: string;
  isView: boolean=false;
  isEdit: boolean=false;
  isAdd: boolean=false;
  isLoading: boolean = true;
  private destroyed$: ReplaySubject<false> = new ReplaySubject(1);

  constructor(
    private fb: FormBuilder,
    private cdr: ChangeDetectorRef,
    private ts: ToastService,
    private dialogRef: MatDialogRef<InterestRateDetailComponent>,
    private ctgCfgInterestService: CtgCfgInterestRateService,
    private ctgCfgInterestDtlService: CtgCfgInterestRateDtlService,
    private organizationService: OrganizationService,
    private currencyTypeService: CtgInfCurrencyTypeService,
    private commonService: CommonService,
    private busModuleService: CtgCfgBusModuleService,

    @Inject(MAT_DIALOG_DATA)
    public ctgCfgInterestRate: DataDialog<any>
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
    { name: 'Hiệu lực', code: true },
    { name: 'Hết hiệu lực', code: false },
  ];

  initForm() {
    this.form = this.fb.group({
      interestCode: ['', [Validators.required],this.validateCodeExist.bind(this)],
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

  organizations: Organization[];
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

  currencyTypes: CtgInfCurrencyTypeModel[];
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

  busModules: CtgCfgBusModuleModel[];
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

  commons: Common[];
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
          this.interestCode=this.form.get('interestCode')?.value;
          this.isByBalance=this.interestRate.isByBalance;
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

  interestRate: CtgCfgInterestRateModel;


isSubmitting = false;

  onSubmit() {
    if (this.isSubmitting) return; 
     this.isSubmitting = true;
    if (this.form.invalid) {
      
      this.ts.showWarning(
        'Vui lòng nhập đầy đủ thông tin bắt buộc!',
        'Cảnh báo'
      );
      this.form.markAllAsTouched();
          this.isSubmitting = false;
      return;
    }

    

   
    this.interestRate = this.getTrimmedValue(this.form);

   
     this.handleCreateInterestRateDtl();
      this.isSubmitting = false;

    
   
   if(this.interestRateInfoComponent.isCheck){
     this.isEdit
      ? this.onUpdate(this.interestRate)
      : this.onCreate(this.interestRate);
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
          return;
        },
        error: () => {
          this.ts.showError('Lỗi update dữ liệu', 'Errors');
          this.isLoading = false;
          this.cdr.detectChanges();
          return;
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
    const charCode = event.key.charCodeAt(0);
    // Chỉ cho phép nhập 0–9
    if (charCode < 48 || charCode > 57) {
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
    
     
    if(this.isEdit){
      this.interestRateInfoComponent.onUpdate();
    }
    else{
      this.interestRateInfoComponent.createInterestRateDtl();
    }
  }


  validateCodeExist(
    control: AbstractControl
  ): Observable<ValidationErrors | null> {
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
          })
        )
      )
    );
  }

  handleInterestData(data: any) {}


  isByBalance:boolean=false;
onByBalanceChange() {
  this.isByBalance = !this.isByBalance;
  this.form.get('isByBalance')?.setValue(this.isByBalance);
}

  

}
