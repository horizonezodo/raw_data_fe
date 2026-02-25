import { OrgService } from '@/services/Org.service';
import { Common } from '@/interfaces/common.interface';
import { Component, inject, OnInit } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  ValidationErrors,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import { BtnComponent, FormFieldComponent, MODAL_SIZE, ToastService } from '@epas/core';
import { catchError, map, Observable, of, Subject, takeUntil } from 'rxjs';
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from '@angular/material/dialog';
import { OrgModel } from '@/interfaces/Org.interface';
import { CoaVerrsion } from '@/interfaces/coa-version.interface';
import { CoaVersionService } from '@/services/coa-version.service';
import { CoaAccService } from '@/services/coa-acc.service';
import { CoaAcc, CoaAccRes } from '@/interfaces/coa-acc.interface';
import { ChooseParentPopupComponent } from '../choose-parent-popup/choose-parent-popup.component';
import { CommonService } from '@/services/common.service';
import { CommonModule, formatDate } from '@angular/common';

@Component({
  selector: 'app-regulated-account-detail',
  imports: [ReactiveFormsModule, FormFieldComponent, BtnComponent, FormsModule, CommonModule],
  templateUrl: './regulated-account-detail.component.html',
})
export class RegulatedAccountDetailComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly CommonService = inject(CommonService);
  private readonly service = inject(CoaAccService);
  private readonly OrgService = inject(OrgService);
  private readonly VersionService = inject(CoaVersionService);
  public country = inject(MAT_DIALOG_DATA) as {
    data?: CoaAcc;
    action?: string;
    selectedVersionCode?: string;
    listAccType?: Common[];
  };
  public dialogRef = inject(MatDialogRef<RegulatedAccountDetailComponent>);
  private readonly ts = inject(ToastService);
  private readonly dialog = inject(MatDialog);
  private destroyed$ = new Subject<void>();

  listStandardAcc: CoaAccRes[] = [];
  isView: boolean = false;
  accCoaActive: boolean = false;
  listAccType = this.country.listAccType;
  listScope: any[] = [];
  listInternal: Common[] = [];
  listNature: Common[] = [];
  listOrg: OrgModel[] = [];
  listVersion: CoaVerrsion[] = [];
  title: string = 'Thêm tài khoản quy định';
  parentName: string | undefined = '';
  parentNameStand!: string;
  form!: FormGroup;
  coaAcc: CoaAccRes[] | null = null;
  coaAccMap: CoaAccRes[] | null = null;
  isTyping = false;
  private readonly coaAccService = inject(CoaAccService);
  initForm() {
    this.form = this.fb.group(
      {
        orgCode: ['%', Validators.required],
        accCoaCode: ['', Validators.required],
        accCoaName: ['', Validators.required],
        coaScope: ['', Validators.required],
        coaVersionCode: [
          { value: this.country.selectedVersionCode, disabled: true },
          Validators.required,
        ],

        isInternal: [''],
        isAllowPosting: [0],
        parentCode: [''],
        isLeaf: [0],
        accLevel: ['', Validators.required],
        accSubLevel: ['', Validators.required],

        accType: ['', Validators.required],
        accStatus: ['1', Validators.required],
        accNature: ['', Validators.required],
        effectiveDate: [new Date().toISOString().split('T')[0]],
        expiryDate: [''],
        description: [''],
        accScope: ['', Validators.required],
        accCoaMap: [{ value: '', disabled: true }],
      },
      {
        validators: this.dateRangeValidator('effectiveDate', 'expiryDate'),
      },
    );
  }

  dateRangeValidator(startField: string, endField: string): ValidatorFn {
    return (group: AbstractControl): ValidationErrors | null => {
      const start = group.get(startField)?.value;
      const end = group.get(endField)?.value;

      if (!start || !end) {
        return null;
      }

      const startDate = new Date(start);
      const endDate = new Date(end);

      if (endDate < startDate) {
        const control = group.get(endField);
        if (!control) return null;

        const errors = control.errors ?? {};
        control.setErrors({ ...errors, dateRangeInvalid: true });

        return { dateRangeInvalid: true };
      }

      const errors = group.get(endField)?.errors;
      if (errors) {
        delete errors['dateRangeInvalid'];
        if (Object.keys(errors).length === 0) {
          group.get(endField)?.setErrors(null);
        }
      }

      return null;
    };
  }

  ngOnInit(): void {
    this.initForm();
    this.loadOrg();
    this.loadVersion();
    this.loadCommon('CM143').subscribe((data) => (this.listNature = data));
    this.loadCommon('CM155')
      .pipe(takeUntil(this.destroyed$))
      .subscribe((data) => {
        this.listInternal = data;

        if (this.listInternal.length > 0 && this.country.action === 'add') {
          this.form.get('isInternal')?.setValue(this.listInternal[0].commonValue);
        }
      });
    this.loadCommon('CM141')
      .pipe(takeUntil(this.destroyed$))
      .subscribe((data) => {
        this.listScope = data ?? [];

        if (this.listScope.length > 0) {
          this.form.get('accScope')?.setValue(this.listScope[0].commonValue);
        }
      });

    this.loadCommon('CM082').subscribe((data) => (this.listAccType = data));
    this.form.get('coaVersionCode')?.valueChanges.subscribe((code) => {
      this.handleVersionChange(code);
    });
    this.form.get('isLeaf')?.valueChanges.subscribe(() => {
      this.checkAccCoaMapStatus();
    });
    this.form.get('isInternal')?.valueChanges.subscribe(() => {
      this.checkAccCoaMapStatus();
    });
    this.form.get('isInternal')?.valueChanges.subscribe((code) => {
      const accSubLevelCtrl = this.form.get('accSubLevel');
      const coaAccMapCtrl = this.form.get('accCoaMap');
      const isleafCtrl = this.form.get('isleaf');
      if (!accSubLevelCtrl) return;
      if (!coaAccMapCtrl) return;
      if (code === 'Tiêu chuẩn COA') {
        accSubLevelCtrl.clearValidators();
        coaAccMapCtrl.clearValidators();
        accSubLevelCtrl.setValue(0, { emitEvent: false });
        accSubLevelCtrl.disable({ emitEvent: false });
        coaAccMapCtrl.setValue(0, { emitEvent: false });
        coaAccMapCtrl.disable({ emitEvent: false });
      } else if (this.country.action !== 'view') {
        accSubLevelCtrl.enable({ emitEvent: false });
        accSubLevelCtrl.setValidators(Validators.required);
        accSubLevelCtrl.setValue(null, { emitEvent: false });
        if (isleafCtrl?.value === 1) {
          coaAccMapCtrl.enable({ emitEvent: false });
          coaAccMapCtrl.setValidators(Validators.required);
          coaAccMapCtrl.setValue(null, { emitEvent: false });
        }
        accSubLevelCtrl.updateValueAndValidity({ emitEvent: false });
        accSubLevelCtrl.markAsPristine();
        accSubLevelCtrl.markAsUntouched();
      }
    });
    if (this.country.action === 'view' && this.country.data) {
      this.title = 'Xem thông tin Tài khoản quy định';
      this.isView = true;
      this.accCoaActive = false;
      this.form.patchValue(this.country.data);
      this.checkAccCoaMapStatus();
      this.form.patchValue({
        effectiveDate: this.country.data.effectiveDate
          ? formatDate(this.country.data.effectiveDate, 'yyyy-MM-dd', 'en-US')
          : null,
        expiryDate: this.country.data.expiryDate
          ? formatDate(this.country.data.expiryDate, 'yyyy-MM-dd', 'en-US')
          : null,
      });
      this.parentName = this.country.data.parentName;
      this.getByAccCoaCodeAndIsInternal(this.country.data.parentCode, this.country.data.isInternal);
      this.form.disable();
    }
    if (this.country.action === 'edit' && this.country.data) {
      this.title = 'Sửa thông tin Tài khoản quy định';
      this.form.patchValue(this.country.data);
      this.form.patchValue({
        effectiveDate:
          this.country.data.effectiveDate !== null && this.country.data.effectiveDate !== undefined
            ? formatDate(this.country.data.effectiveDate, 'yyyy-MM-dd', 'en-US')
            : null,

        expiryDate:
          this.country.data.expiryDate !== null && this.country.data.expiryDate !== undefined
            ? formatDate(this.country.data.expiryDate, 'yyyy-MM-dd', 'en-US')
            : null,
      });

      this.getByAccCoaCodeAndIsInternal(this.country.data.parentCode, this.country.data.isInternal);

      this.form.get('orgCode')?.disable();
      this.form.get('accCoaCode')?.disable();
      this.checkAccCoaMapStatus();
      this.parentName = this.country.data.parentName;
    }

    this.form.get('coaScope')?.disable();
  }
  checkAccCoaMapStatus() {
    const isInternal = this.form.get('isInternal')?.value;
    const isLeaf = this.form.get('isLeaf')?.value;
    const accCoaMapCtrl = this.form.get('accCoaMap');
    if (isInternal === 'TKNB' && isLeaf === 1) {
      this.loadStandardAccounts();
      accCoaMapCtrl?.enable({ emitEvent: false });
      this.accCoaActive = false;
    } else {
      accCoaMapCtrl?.setValue(null, { emitEvent: false });
      accCoaMapCtrl?.disable({ emitEvent: false });
      this.accCoaActive = true;
    }
  }
  loadStandardAccounts() {
    this.service.getAll().subscribe({
      next: (res) => {
        if (res?.data) {
          this.listStandardAcc = res.data.filter((x) => x.isInternal === 'TKNB');
        }
      },
      error: (err) => {
        console.error(err);
      },
    });
  }
  loadCommon(commTypeCode: string): Observable<any[]> {
    return this.CommonService.getAll(commTypeCode).pipe(
      map((res) => res?.data || []),
      catchError((err) => {
        console.error(err);
        return of([]);
      }),
    );
  }

  loadOrg() {
    this.OrgService.getAll().subscribe({
      next: (res) => {
        this.listOrg = res.data;
      },
      error: (err) => {
        this.ts.showError(err.error.message, 'ERROR');
      },
    });
  }

  loadVersion() {
    this.VersionService.getAll().subscribe({
      next: (res) => {
        this.listVersion = res.data;
        const code = this.form.get('coaVersionCode')?.value;

        this.handleVersionChange(code);
      },
      error: (err) => {
        this.ts.showError(err.error.message, 'ERROR');
      },
    });
  }

  getByAccCoaCodeAndIsInternal(accCoaCode: string, isInternal: string) {
    this.coaAccService.getByAccCoaCodeAndIsInternal(accCoaCode, isInternal).subscribe({
      next: (res) => {
        this.parentName = res.data.accCoaName;
      },
      error: (err) => {
        this.ts.showError(err.error.message, 'ERROR');
      },
    });
  }

  private handleVersionChange(code: string | null) {
    if (!code || !this.listVersion.length) return;

    const version = this.listVersion.find((v) => v.coaVersionCode === code);
    if (version) {
      this.form.patchValue({ coaScope: version.coaScope }, { emitEvent: false });
    }
  }

  closeModal() {
    this.dialogRef.close();
  }

  save() {
    const data: CoaAcc = this.form.getRawValue();
    if (this.form.invalid) {
      this.form.markAllAsTouched();

      return this.ts.showError('Vui lòng nhập đầy đủ thông tin', 'FAILURE');
    }

    if (this.country.action?.trim() === 'add') {
      this.service.create(data).subscribe({
        next: (res) => {
          this.ts.showSuccess('Tạo tài khoản thành công', 'SUCCESS');
          this.dialogRef.close();
        },
        error: () => {
          this.ts.showError('Tạo tài khoản thất bại', 'FAILURE');
        },
      });
    } else if (this.country.action?.trim() === 'edit' && this.country.data) {
      this.service.update(data, this.country.data.id).subscribe({
        next: () => {
          this.ts.showSuccess('Cập nhật tài khoản thành công', 'SUCCESS');
          this.dialogRef.close();
        },
        error: () => {
          this.ts.showError('Cập nhật tài khoản thất bại', 'FAILURE');
        },
      });
    }
  }

  getControl(controlName: string): FormControl {
    return this.form.get(controlName) as FormControl;
  }

  openModel(type: 'PARENT' | 'STANDARD') {
    const sizeModal = MODAL_SIZE.LARGE;

    let dialogData = {
      versionCode: this.form.get('coaVersionCode')?.value,
      isInternal: this.form.get('isInternal')?.value,
      title: '',
      type: type,
    };
    if (type === 'STANDARD') {
      dialogData.title = 'Chọn cấp cha TK tiêu chuẩn';
    } else {
      dialogData.title = 'Chọn tài khoản cấp cha';
    }
    const dialogRef = this.dialog.open(ChooseParentPopupComponent, {
      width: sizeModal.width,
      height: sizeModal.height,
      autoFocus: false,
      data: dialogData,
    });
    dialogRef.afterClosed().subscribe({
      next: (res) => {
        if (res) {
          if (type === 'STANDARD') {
            this.form.patchValue({ accCoaMap: res.accCoaCode });
            this.parentNameStand = res.accCoaName;
          } else {
            this.form.patchValue({ parentCode: res.accCoaCode });
            this.parentName = res.accCoaName;
          }
        }
      },
    });
  }

  changeInput(accCoaCode: string, type: string) {
    this.isTyping = true;
    let isInternal = '';
    if (type === 'PARENT') {
      isInternal = this.form.get('isInternal')?.value;
    } else {
      isInternal = 'TKTC';
    }
    this.coaAccService.getAllByIsInternal(isInternal, accCoaCode).subscribe({
      next: (res) => {
        if (accCoaCode == null) return;
        if (type === 'PARENT') {
          this.coaAcc = res.data;
          this.parentName = this.coaAcc[0]?.accCoaName ?? null;

          return;
        }

        this.coaAccMap = res.data;
        this.parentNameStand = this.coaAccMap[0]?.accCoaName ?? null;
      },
      error: (err) => {
        this.ts.showError(err.error.message, 'ERROR');
      },
    });
  }

  check = false;
  onInternalChange() {
    const value = this.form.get('isInternal')?.value;

    if (value === 'TKTC') {
      this.check = true;
      this.form.get('accSubLevel')?.enable();
    } else {
      this.check = false;
      this.form.get('accSubLevel')?.disable();
    }
  }
}
