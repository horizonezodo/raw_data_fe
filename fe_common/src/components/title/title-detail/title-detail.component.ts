import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { NgClass } from '@angular/common';
import {
  AbstractControl,
  FormBuilder,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { Observable, ReplaySubject, map, switchMap, timer } from 'rxjs';
import {
  Action,
  BtnComponent,
  DataDialog,
  FormFieldComponent,
  ToastService,
  TextareaComponent,
} from '@epas/core';
import { TitleService } from '@/services/title.service';
import { OrganizationService } from '@/services/organization.service';
import { PositionService } from '@/services/position.service';
import { CommonService } from '@/services/common.service';
import { TitleModel } from '@/interfaces/title.interface';
import { Organization } from '@/interfaces/organization.interface';
import { Common } from '@/interfaces/common.interface';
import { PositionModel } from '@/interfaces/position.interface';

@Component({
  selector: 'app-title-detail',
  imports: [BtnComponent, ReactiveFormsModule, FormFieldComponent, NgClass, TextareaComponent],
  templateUrl: './title-detail.component.html',
  styleUrls: ['./title-detail.component.scss'],
  standalone: true,
})
export class TitleDetailComponent implements OnInit, OnDestroy {
  private readonly toastService = inject(ToastService);
  private readonly hrmInfTitleService = inject(TitleService);
  private readonly fb = inject(FormBuilder);
  private readonly organizationService = inject(OrganizationService);
  private readonly hrmInfPositionService = inject(PositionService);
  private readonly commonService = inject(CommonService);
  private readonly dialogRef = inject(MatDialogRef<TitleDetailComponent>);

  formTitle!: FormGroup;
  data!: TitleModel;
  title = '';
  isAdd = false;
  isView = false;
  isEdit = false;
  lstOrganization: Organization[] = [];
  lstCommon2: Common[] = [];
  lstPosition: PositionModel[] = [];
  lstCommon: Common[] = [];
  action = '';
  private readonly destroyed$: ReplaySubject<boolean> = new ReplaySubject(1);
  public country = inject(MAT_DIALOG_DATA) as DataDialog<any>;

  constructor() {
    const { action } = this.country;
    this.isEdit = action === Action.EDIT;
    this.isView = action === Action.VIEW;
    this.isAdd = action === Action.ADD;
    this.data = this.country.data;
  }

  initForm() {
    this.formTitle = this.fb.group({
      titleCode: ['', [Validators.required]],
      titleName: ['', Validators.required],
      description: [''],
      isDelete: [1],
      positionCode: ['', Validators.required],
      investorRole: [''],
      educaionLevel: [''],
      functionTask: [''],
      orgCode: ['', Validators.required],
    });
  }

  ngOnInit(): void {
    this.initForm();
    this.getAllOrganization();
    this.getAllPosition();
    this.getAllCommon('CM003');
    this.getAllCommon2('CM051');

    this.formTitle.patchValue(this.data);
    if (this.isEdit) {
      this.title = 'Sửa thông tin chức danh';
      this.formTitle.get('titleCode')?.disable();
    } else if (this.isView) {
      this.title = 'Xem thông tin chức danh';
      this.formTitle.disable();
    } else {
      this.title = 'Thêm mới chức danh';
    }
  }

  getAllOrganization() {
    this.organizationService.getAllOrganization().subscribe({
      next: (res: any) => {
        this.lstOrganization = res;
      },
      error: () => {
        this.toastService.showError('Lấy danh sách tổ chức thất bại!');
      },
    });
  }

  getAllPosition() {
    this.hrmInfPositionService.list().subscribe({
      next: (res: any) => {
        this.lstPosition = res.data;
      },
      error: () => {
        this.toastService.showError('Lấy danh sách vị trị thất bại!');
      },
    });
  }

  getAllCommon(commonCode: string) {
    this.commonService.getAllByTypeCode(commonCode).subscribe({
      next: (res: any) => {
        this.lstCommon = res;
      },
      error: () => {
        this.toastService.showError('Thất bại');
      },
    });
  }

  getAllCommon2(commonCode: string) {
    this.commonService.getAllByTypeCode(commonCode).subscribe({
      next: (res: any) => {
        this.lstCommon2 = res;
      },
      error: () => {
        this.toastService.showError('Thất bại');
      },
    });
  }

  onSubmit(): void {
    if (this.formTitle.invalid) {
      this.toastService.showWarning(
        'Vui lòng kiểm tra và nhập đầy đủ thông tin bắt buộc!',
        'Cảnh báo',
      );
      this.formTitle.markAllAsTouched();
      return;
    }

    if (this.isEdit) {
      const formUpdate = this.formTitle.getRawValue();
      this.updateReport(formUpdate);
    } else if (!this.isView) {
      const formCreate = this.formTitle.getRawValue();
      this.createReport(formCreate);
    }
  }

  private createReport(formData: any): void {
    this.hrmInfTitleService.create(formData).subscribe({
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
    this.hrmInfTitleService.update(formData, this.data.titleCode).subscribe({
      next: () => {
        this.toastService.showSuccess('Cập nhật thông tin chức vụ thành công!', 'Thành công');
        this.closeModal(true);
      },
      error: () => {
        this.toastService.showError('Cập nhật thông tin chức vụ thất bại!');
      },
    });
  }

  validateCodeExist(control: AbstractControl): Observable<ValidationErrors | null> {
    return timer(300).pipe(
      switchMap(() =>
        this.hrmInfTitleService.checkExist(control.value).pipe(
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

  closeModal(ok: boolean): void {
    this.dialogRef.close(ok);
  }

  ngOnDestroy(): void {
    this.destroyed$.next(true);
    this.destroyed$.complete();
  }

  protected readonly Action = Action;

  getControl(controlName: string): FormControl {
    return this.formTitle.get(controlName) as FormControl;
  }
}
