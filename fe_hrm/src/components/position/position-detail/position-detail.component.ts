import { PositionModel } from '@/interfaces/position.interface';
import { PositionService } from '@/services/position.service';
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
import { TitleService } from '@/services/title.service';
import { TitleModel } from '@/interfaces/title.interface';
import { CommonService } from '@/services/common.service';
import { Common } from '@/interfaces/common.interface';

@Component({
  selector: 'app-position-detail',
  templateUrl: './position-detail.component.html',
  styleUrls: ['./position-detail.component.scss'],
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
export class PositionDetailComponent implements OnInit, OnDestroy {
  private readonly toastService = inject(ToastService);
  private readonly hrmInfPositionService = inject(PositionService);
  private readonly hrmInfTitleService = inject(TitleService);
  private readonly commonService = inject(CommonService);
  private readonly fb = inject(FormBuilder);
  private readonly dialogRef = inject(MatDialogRef<PositionDetailComponent>);
  public country = inject(MAT_DIALOG_DATA) as DataDialog<any>;

  formPosition!: FormGroup;
  data: PositionModel;
  isAdd: boolean;
  isView: boolean;
  isEdit: boolean;
  title = '';
  lstTitle: TitleModel[] = [];
  lstCommon: Common[] = [];

  private readonly destroyed$: ReplaySubject<boolean> = new ReplaySubject(1);

  constructor() {
    const { action } = this.country;
    this.isView = action === Action.VIEW;
    this.isEdit = action === Action.EDIT;
    this.isAdd = action == Action.ADD;
    this.data = this.country.data;
  }

  initForm() {
    this.formPosition = this.fb.group({
      positionCode: ['', [Validators.required]],
      positionName: ['', [Validators.required]],
      titleCode: ['', [Validators.required]],
      orgLevelCode: ['', [Validators.required]],
      orgCode: ['%'],
      isActive: [1, [Validators.required]],
      isManager: [false],
      description: [''],
    });
  }

  ngOnInit(): void {
    this.initForm();
    this.getAllTitle();
    this.getAllCommon('CM064');
    this.formPosition.patchValue(this.data);
    if (this.isEdit) {
      this.title = 'Sửa thông tin chức vụ';
      this.formPosition.get('positionCode')?.disable();
    } else if (this.isView) {
      this.formPosition.disable();
      this.title = 'Xem thông tin chức vụ';
    } else {
      this.title = 'Thêm mới thông tin chức vụ';
    }
  }

  onSubmit(): void {
    if (this.formPosition.invalid) {
      this.toastService.showWarning(
        'Vui lòng kiểm tra và nhập đầy đủ thông tin bắt buộc!',
        'Cảnh báo',
      );
      this.formPosition.markAllAsTouched();
      return;
    }

    if (this.isEdit) {
      const formUpdate = this.formPosition.getRawValue();
      formUpdate.isManager = formUpdate.isManager ? 1 : 0;
      this.updateReport(formUpdate);
    } else if (!this.isView) {
      const formCreate = this.formPosition.getRawValue();
      formCreate.isManager = formCreate.isManager ? 1 : 0;
      this.createReport(formCreate);
    }
  }

  private createReport(formData: any): void {
    this.hrmInfPositionService.create(formData).subscribe({
      next: () => {
        this.toastService.showSuccess('Thêm mới chức vụ thành công!');
        this.closeModal(true);
      },
      error: () => {
        this.toastService.showError('Thêm mới chức vụ thất bại!');
      },
    });
  }

  private updateReport(formData: any): void {
    this.hrmInfPositionService.update(formData, this.data.id).subscribe({
      next: () => {
        this.toastService.showSuccess('Cập nhật thông tin chức vụ thành công!', 'Thành công');
        this.closeModal(true);
      },
      error: () => {
        this.toastService.showError('Cập nhật thông tin chức vụ thất bại!');
      },
    });
  }

  getAllTitle() {
    this.hrmInfTitleService.getAll().subscribe({
      next: (res: any) => {
        this.lstTitle = res;
      },
      error: () => {
        this.toastService.showError('Lấy danh sách chức danh thất bại!');
      },
    });
  }

  getAllCommon(commonCode: string) {
    this.commonService.getAllByTypeCode(commonCode).subscribe({
      next: (res: any) => {
        console.log(res)
        this.lstCommon = res;
      },
      error: () => {
        this.toastService.showError('Lấy danh sách cấp tổ chức thất bại!');
      },
    });
  }

  closeModal(ok: boolean): void {
    this.dialogRef.close(ok);
  }

  getControl(controlName: string): FormControl {
    return this.formPosition.get(controlName) as FormControl;
  }

  ngOnDestroy(): void {
    this.destroyed$.next(true);
    this.destroyed$.complete();
  }
}
