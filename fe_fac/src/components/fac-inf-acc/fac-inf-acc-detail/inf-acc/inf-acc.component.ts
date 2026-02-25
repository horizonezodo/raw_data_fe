import { SelectTabComponent } from '@/components/fac-inf-acc/fac-inf-acc-detail/inf-acc/select_tab/select_tab.component';
import { BusModule } from '@/interfaces/bus-module.interface';
import { ComInfCurrencyTypeDto } from '@/interfaces/com-inf-currency-type.interface';
import { Common } from '@/interfaces/common.interface';
import { CtgCfgAccClass } from '@/interfaces/ctg-cfg-acc-class.interface';
import { FacCfgAccPurposeDto } from '@/interfaces/fac-cfg-acc-purpose.interface';
import { GenerateAccNoDto } from '@/interfaces/fac-inf-acc.interface';
import { Organization } from '@/interfaces/organization.interface';
import { BusModuleService } from '@/services/bus-module.service';
import { ComInfCurrencyTypeService } from '@/services/com-inf-currency-type.service';
import { CommonService } from '@/services/common.service';
import { CtgCfgAccClassService } from '@/services/ctg-cfg-acc-class.service';
import { FacCfgAccStructureService } from '@/services/fac-cfg-structure.service';
import { FacInfAccService } from '@/services/fac-inf-acc.service';
import { FacCfgAccPurposeService } from '@/services/fac_cfg_acc_purpose.service';
import { FacCfgMapValueService } from '@/services/fac_cfg_map_value.service';
import { OrganizationService } from '@/services/organization.service';
import { Component, DestroyRef, inject, Input, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { Action, BtnComponent, FormFieldComponent, MODAL_SIZE, ToastService } from '@epas/core';
import { combineLatest, debounceTime, finalize, forkJoin, startWith } from 'rxjs';

@Component({
  selector: 'app-inf-acc',
  imports: [FormFieldComponent, ReactiveFormsModule, BtnComponent],
  templateUrl: './inf-acc.component.html',
  styleUrl: './inf-acc.component.scss',
})
export class InfAccComponent implements OnInit {
  private readonly toastService = inject(ToastService);
  private readonly mapValueService = inject(FacCfgMapValueService);
  private readonly fb = inject(FormBuilder);
  private readonly destroyRef = inject(DestroyRef);
  private readonly cfgCommonService = inject(CommonService);
  private readonly orgService = inject(OrganizationService);
  private readonly currencyTypeService = inject(ComInfCurrencyTypeService);
  private readonly facInfAccService = inject(FacInfAccService);
  private readonly busModuleService = inject(BusModuleService);
  private readonly accPurposeService = inject(FacCfgAccPurposeService);
  private readonly dialog = inject(MatDialog);
  private readonly accClassService = inject(CtgCfgAccClassService);
  private readonly structureService = inject(FacCfgAccStructureService);

  @Input() action!: Action;

  get isView(): boolean {
    return this.action === Action.VIEW;
  }
  get isEdit(): boolean {
    return this.action === Action.EDIT;
  }
  get isAdd(): boolean {
    return this.action === Action.ADD;
  }

  formGroup!: FormGroup;
  organizations = signal<Organization[]>([]);
  mapValues = signal([{ businessCode: '' }]);
  listCommon = signal<Common[]>([]);
  currencyTypes = signal<ComInfCurrencyTypeDto[]>([]);
  busModules = signal<BusModule[]>([]);
  accStatus = signal<Common[]>([]);
  accPurposes = signal<FacCfgAccPurposeDto[]>([]);
  labelAccPurposeName = signal('');
  labelAccClassName = signal('');
  labelAccNatureName = signal('');
  isDomainRequired = signal(false);

  isLoading = false;

  getControl(name: string): FormControl {
    return this.formGroup.get(name) as FormControl;
  }

  private initForm(): void {
    this.formGroup = this.fb.group({
      orgCode: ['', Validators.required],
      accStructureCode: [{ value: '', disabled: true }, Validators.required],
      accType: [{ value: 'INTERNAL', disabled: true }, Validators.required],
      domainCode: [null],
      accScope: ['', Validators.required],
      currencyCode: ['VND', Validators.required],

      accNo: [{ value: '', disabled: true }, Validators.required],
      objectTypeCode: ['', Validators.required],
      accStatus: ['', Validators.required],
      accName: ['', Validators.required],
      openDate: [null, Validators.required],
      accPurposeCode: ['', Validators.required],
      accClassCode: ['', Validators.required],
      accNature: [{ value: '', disabled: true }, Validators.required],
      isPrimaryAccount: [0],
      bal: ['', [Validators.required, Validators.min(0)]],
    });
  }

  ngOnInit() {
    this.initForm();
    this.loadData();
    if (this.action === Action.ADD) {
      this.setupGenerateAccNo();
    }
    this.watchControlChanges();
  }

  private watchControlChanges(): void {
    this.getControl('accPurposeCode')
      .valueChanges.pipe(takeUntilDestroyed(this.destroyRef), debounceTime(300))
      .subscribe((code) => {
        const control = this.getControl('accPurposeCode');

        if (code) {
          const purposes = this.accPurposes();
          const purpose = Array.isArray(purposes)
            ? purposes.find((p) => p.accPurposeCode === code)
            : null;
          if (purpose) {
            this.labelAccPurposeName.set(purpose.accPurposeName || '');
            this.clearControlError(control, 'invalidCode');
          } else {
            this.labelAccPurposeName.set('');
            control.setErrors({ ...control.errors, invalidCode: true });
          }
        } else {
          this.labelAccPurposeName.set('');
          this.clearControlError(control, 'invalidCode');
        }
      });

    this.getControl('accClassCode')
      .valueChanges.pipe(takeUntilDestroyed(this.destroyRef), debounceTime(300))
      .subscribe((code) => {
        const control = this.getControl('accClassCode');
        if (code) {
          this.accClassService.searchAll({ accClassCode: code }).subscribe((res) => {
            const cls = res.data?.content?.find((c) => c.accClassCode === code);
            if (cls) {
              this.labelAccClassName.set(cls.accClassName);
              this.getAcNatureByCommonValue(cls.accNature || '');
              this.clearControlError(control, 'invalidCode');
            } else {
              this.labelAccClassName.set('');
              control.setErrors({ ...control.errors, invalidCode: true });
            }
          });
        } else {
          this.labelAccClassName.set('');
          this.clearControlError(control, 'invalidCode');
        }
      });
  }

  private clearControlError(control: FormControl, errorKey: string): void {
    if (control.errors) {
      const errors = { ...control.errors };
      delete errors[errorKey];
      control.setErrors(Object.keys(errors).length ? errors : null);
    }
  }

  loadData() {
    this.organizations.set([]);
    forkJoin({
      organizations: this.orgService.getAllOrganization(),
      mapValue: this.mapValueService.getMapValue(),
      common: this.cfgCommonService.getAll('CM141'),
      currencyType: this.currencyTypeService.getAll(),
      busModules: this.busModuleService.getBusModuleCode(),
      accStatus: this.cfgCommonService.getAll('CM068'),
      accPurposes: this.accPurposeService.searchAll(),
      structure: this.structureService.getStructure('ACC_INTERNAL'),
    })
      .pipe(
        finalize(() => (this.isLoading = false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe(
        ({
          organizations,
          mapValue,
          common,
          currencyType,
          busModules,
          accStatus,
          accPurposes,
          structure,
        }) => {
          this.organizations.set(organizations);

          const isRequired = mapValue?.isRequired === 1;
          this.isDomainRequired.set(isRequired);
          this.mapValues.set(mapValue?.domains || []);

          const ctrlDomainCode = this.formGroup.get('domainCode');
          if (isRequired) {
            ctrlDomainCode?.setValidators(Validators.required);
          } else {
            ctrlDomainCode?.clearValidators();
          }
          ctrlDomainCode?.updateValueAndValidity();

          this.listCommon.set(common.data);

          this.currencyTypes.set(currencyType.data);

          this.busModules.set(busModules);

          this.accStatus.set(accStatus.data);
          if (this.action === Action.ADD && accStatus.data?.length > 0) {
            this.formGroup.get('accStatus')?.setValue(accStatus.data[0].commonValue);
          }
          this.formGroup.get('accStructureCode')?.setValue(structure.data.accStructureCode);

          this.accPurposes.set(accPurposes.data?.content || []);
        },
      );
  }

  private setupGenerateAccNo(): void {
    const orgCode$ = this.getControl('orgCode').valueChanges.pipe(
      startWith(this.getControl('orgCode').value),
    );
    const domainCode$ = this.getControl('domainCode').valueChanges.pipe(
      startWith(this.getControl('domainCode').value),
    );
    const accScope$ = this.getControl('accScope').valueChanges.pipe(
      startWith(this.getControl('accScope').value),
    );
    const currencyCode$ = this.getControl('currencyCode').valueChanges.pipe(
      startWith(this.getControl('currencyCode').value),
    );

    combineLatest([orgCode$, domainCode$, accScope$, currencyCode$])
      .pipe(debounceTime(300), takeUntilDestroyed(this.destroyRef))
      .subscribe(([orgCode, domainCode, accScope, currencyCode]) => {
        if (!orgCode || !accScope || !currencyCode) {
          this.clearAccNo();
          return;
        }

        const domainCtrl = this.getControl('domainCode');
        if (domainCtrl.hasValidator(Validators.required) && !domainCode) {
          this.clearAccNo();
          return;
        }

        this.callGenerateAccNo({
          orgCode,
          domainCode,
          accScope,
          currencyCode,
        });
      });
  }

  private callGenerateAccNo(params: GenerateAccNoDto): void {
    this.facInfAccService
      .generateAccNo(params)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (res) => {
          this.formGroup.patchValue({ accNo: res.data }, { emitEvent: false });
        },
        error: () => {
          this.clearAccNo();
          this.toastService.showWarning('Không thể sinh số tài khoản');
        },
      });
  }

  openAccPurpose() {
    const sizeModal = MODAL_SIZE.MEDIUM;
    const dialogRef = this.dialog.open(SelectTabComponent<FacCfgAccPurposeDto>, {
      data: {
        title: 'Chọn mục đích tài khoản',
        columns: [
          { key: 'accPurposeCode', label: 'Mã mục đích' },
          { key: 'accPurposeName', label: 'Tên mục đích' },
        ],
        service: this.accPurposeService,
      },
      ...sizeModal,
      width: sizeModal.width,
      height: sizeModal.height,
      autoFocus: false,
    });

    dialogRef.afterClosed().subscribe({
      next: (res) => {
        if (res) {
          this.formGroup.patchValue({
            accPurposeCode: res.accPurposeCode,
          });
          this.labelAccPurposeName.set(res.accPurposeName);
          this.clearControlError(this.getControl('accPurposeCode'), 'invalidCode');
        }
      },
    });
  }

  openAccClass() {
    const sizeModal = MODAL_SIZE.MEDIUM;
    const dialogRef = this.dialog.open(SelectTabComponent<CtgCfgAccClass>, {
      data: {
        title: 'Chọn phân loại tài khoản',
        columns: [
          { key: 'accClassCode', label: 'Mã phân loại' },
          { key: 'accClassName', label: 'Tên phân loại' },
        ],
        service: this.accClassService,
      },
      ...sizeModal,
      width: sizeModal.width,
      height: sizeModal.height,
      autoFocus: false,
    });

    dialogRef.afterClosed().subscribe({
      next: (res) => {
        if (res) {
          this.formGroup.patchValue({
            accClassCode: res.accClassCode,
          });
          this.labelAccClassName.set(res.accClassName);
          this.getAcNatureByCommonValue(res.accNature);
        }
      },
    });
  }

  getAcNatureByCommonValue(commonValue: string) {
    this.cfgCommonService
      .getCommonName(commonValue)
      .pipe(
        finalize(() => {
          this.isLoading = false;
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (res) => {
          this.getControl('accNature').setValue(res.data.commonValue);
          this.labelAccNatureName.set(res.data.commonName);
        },
      });
  }

  formatBal(value: any): string {
    if (value === 0 || value === '0') return '0';
    if (!value) return '';
    return value.toString().replaceAll(/\B(?=(\d{3})+(?!\d))/g, ',');
  }

  onBalInput(event: any): void {
    const input = event.target as HTMLInputElement;
    const rawValue = input.value.replaceAll(',', '');

    if (rawValue === '') {
      this.getControl('bal').setValue(null, { emitEvent: false });
      return;
    }

    const numberValue = Number(rawValue);
    if (Number.isNaN(numberValue)) {
      input.value = this.formatBal(this.getControl('bal').value);
    } else {
      this.getControl('bal').setValue(numberValue, { emitEvent: false });
      input.value = this.formatBal(numberValue);
    }
  }

  onIsPrimaryAccountChange(event: Event): void {
    const checked = (event?.target as HTMLInputElement).checked;
    this.getControl('isPrimaryAccount').setValue(checked ? 1 : 0);
  }

  private clearAccNo(): void {
    this.formGroup.patchValue({ accNo: '' }, { emitEvent: false });
  }
}
