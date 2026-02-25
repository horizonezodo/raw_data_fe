import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from '@angular/material/dialog';
import { FormBuilder, FormControl, ReactiveFormsModule, Validators } from '@angular/forms';

import { Action, BtnComponent, FormFieldComponent, MODAL_SIZE, ToastService } from '@epas/core';

import {
  AuthorizedEmployeeModalData,
  AuthorizedInfo,
  EmployeeInfo,
} from '@/interfaces/employee-tabs.interface';
import { EmployeeInfoModalComponent } from './employee-info-modal/employee-info-modal.component';

@Component({
  selector: 'app-authorized-employee-info-modal',
  imports: [CommonModule, BtnComponent, ReactiveFormsModule, FormFieldComponent],
  templateUrl: './authorized-employee-info-modal.component.html',
  styleUrls: ['./authorized-employee-info-modal.component.scss'],
  standalone: true,
})
export class AuthorizedEmployeeInfoModalComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly ts = inject(ToastService);
  private readonly data = inject<AuthorizedEmployeeModalData>(MAT_DIALOG_DATA);
  private readonly dialog = inject(MatDialog);
  private readonly dialogRef = inject(MatDialogRef<AuthorizedEmployeeInfoModalComponent>);

  isView = this.data.action === Action.VIEW;
  isDependentRequired = false;
  selectedEmployee: EmployeeInfo | null = null;

  formGroup = this.fb.nonNullable.group({
    authFromEmployeeCode: ['', Validators.required],
    employeeDetailInfo: [''],
    authDecisionNo: ['', [Validators.required, Validators.maxLength(128)]],
    validFrom: ['', Validators.required],
    validTo: [''],
    authContent: ['', [Validators.required, Validators.maxLength(512)]],
  });

  getControl(controlName: string): FormControl {
    return this.formGroup.get(controlName) as FormControl;
  }

  get title() {
    if (this.data.action === Action.ADD) {
      return 'Thêm thông tin nhân sự nhận ủy quyền';
    } else if (this.data.action === Action.EDIT) {
      return 'Sửa thông tin nhân sự nhận ủy quyền';
    } else if (this.data.action === Action.VIEW) {
      return 'Xem thông tin nhân sự nhận ủy quyền';
    } else {
      return 'Thông tin nhân sự nhận ủy quyền';
    }
  }

  ngOnInit(): void {
    if (this.data.data && this.data.action !== Action.ADD) {
      this.formGroup.patchValue(this.data.data);
      const employee = this.toEmployeeInfo(this.data.data);
      this.selectedEmployee = employee;
      this.getControl('employeeDetailInfo').setValue(this.buildEmployeeDetailInfo(employee), {
        emitEvent: false,
      });
    }

    if (this.isView) {
      this.formGroup.disable({ emitEvent: false });
    }
  }

  openChoseEmployee(): void {
    if (this.isView) {
      return;
    }

    const dialogRef = this.dialog.open(EmployeeInfoModalComponent, {
      data: {
        employees: this.data.employees ?? [],
      },
      ...MODAL_SIZE.LARGE,
      autoFocus: false,
    });

    dialogRef.afterClosed().subscribe((selectedEmployee: EmployeeInfo | null) => {
      if (!selectedEmployee) {
        return;
      }

      this.applyEmployeeSelection(selectedEmployee);
    });
  }

  private applyEmployeeSelection(employee: EmployeeInfo): void {
    this.selectedEmployee = employee;
    this.formGroup.patchValue({
      authFromEmployeeCode: employee.employeeCode,
      employeeDetailInfo: this.buildEmployeeDetailInfo(employee),
    });
  }

  private buildEmployeeDetailInfo(employee: EmployeeInfo): string {
    return [
      `Tên nhân viên: ${employee.employeeName || ''}`,
      `Số di động: ${employee.mobileNumber || ''}`,
      `Số định danh: ${employee.identificationId || ''}`,
      `Phòng ban: ${employee.orgUnitName || ''}`,
      `Chức vụ: ${employee.positionName || ''}`,
    ].join('\n');
  }

  private toEmployeeInfo(data: AuthorizedInfo): EmployeeInfo {
    return {
      employeeCode: data.authFromEmployeeCode || data.employeeCode,
      employeeName: data.employeeName,
      mobileNumber: data.mobileNumber,
      identificationId: data.identificationId,
      positionCode: data.authFromPositionCode || data.positionCode,
      positionName: data.authFromPositionName || data.positionName,
      orgUnitCode: data.orgUnitCode,
      orgUnitName: data.orgUnitName,
    };
  }

  save(): void {
    if (this.isView) {
      this.cancel();
      return;
    }

    if (this.formGroup.invalid) {
      this.ts.showWarning('Vui lòng nhập đầy đủ thông tin');
      this.formGroup.markAllAsTouched();
      return;
    }

    const formValue = this.formGroup.getRawValue();
    const payload: AuthorizedInfo = {
      ...this.data.data,
      ...formValue,
      ...this.toAuthorizedInfo(this.selectedEmployee),
    };

    this.dialogRef.close({
      action: this.data.action,
      data: payload,
    });
  }

  cancel(): void {
    this.dialogRef.close();
  }

  private toAuthorizedInfo(employee: EmployeeInfo | null): Partial<AuthorizedInfo> {
    if (!employee) {
      return {};
    }

    return {
      employeeCode: employee.employeeCode,
      employeeName: employee.employeeName,
      mobileNumber: employee.mobileNumber,
      identificationId: employee.identificationId,
      positionCode: employee.positionCode,
      positionName: employee.positionName,
      orgUnitCode: employee.orgUnitCode,
      orgUnitName: employee.orgUnitName,
      authFromPositionCode: employee.positionCode ?? '',
      authFromPositionName: employee.positionName ?? '',
    };
  }
}
