import {
  ChangeDetectorRef,
  Component,
  Inject,
  OnDestroy,
  OnInit,
  Optional,
} from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

import { Action, DataDialog, ToastService } from '@mfe/service-common';
import {
  ActiveModel,
  ComInfOrganizationModel,
  CtgComAreaTypeModel,
  CtgComAreaTypeService,
} from 'category-data-access';
import { ReplaySubject, takeUntil } from 'rxjs';

@Component({
  selector: 'lib-area-type-detail',
  templateUrl: './area-type-detail.component.html',
  styleUrls: ['./area-type-detail.component.scss'],
})
export class AreaTypeDetailComponent implements OnInit, OnDestroy {
  form: FormGroup;
  title = 'Thêm loại khu vực';
  mode: string;

  organizations: ComInfOrganizationModel[];

  private destroyed$: ReplaySubject<false> = new ReplaySubject(1);
  isView: boolean = false;
  isEdit: boolean = false;
  isAdd: boolean = false;
  ctgAreaType: CtgComAreaTypeModel;
  constructor(
    private ctgComAreaTypeService: CtgComAreaTypeService,

    private toastService: ToastService,
    private fb: FormBuilder,
    private cdr: ChangeDetectorRef,
    @Optional() private dialogRef: MatDialogRef<AreaTypeDetailComponent>,
    @Inject(MAT_DIALOG_DATA) public areaType: DataDialog<any>
  ) {
    console.log(areaType);
    if (areaType.action == Action.VIEW) {
      this.isView = true;
    }
    if (areaType.action == Action.EDIT) {
      this.isEdit = true;
    }
    if (areaType.action == Action.ADD) {
      this.isAdd = true;
    }
  }
  initForm() {
    this.form = this.fb.group({
      areaTypeCode: ['', Validators.required],
      areaTypeName: ['', Validators.required],
      description: [''],
    });
  }

  ctgComAreaType: CtgComAreaTypeModel = new CtgComAreaTypeModel();
  createAreaType(data: CtgComAreaTypeModel) {
    this.ctgComAreaTypeService
      .create(data)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res: any) => {
          this.cdr.detectChanges();
          this.toastService.showSuccess('tạo mới thành công', 'Success');
          this.closeModal();
        },
        error: () => {
          this.toastService.showError('Lỗi tạo dữ liệu', 'Errors');
          this.cdr.detectChanges();
        },
      });
  }
  updateAreaType(data: CtgComAreaTypeModel) {
    this.ctgComAreaTypeService
      .update(data)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res: any) => {
          this.cdr.detectChanges();
          this.toastService.showSuccess('sửa thành công', 'Success');
          this.closeModal();
        },
        error: () => {
          this.toastService.showError('Lỗi sửa dữ liệu', 'Errors');
          this.cdr.detectChanges();
        },
      });
  }

  getDetail(areaTypeCode: string) {
    this.ctgComAreaTypeService
      .getDetail(areaTypeCode)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res: any) => {
          this.ctgComAreaType = res.data;

          this.form.patchValue(this.ctgComAreaType);
          this.cdr.detectChanges();
        },
        error: () => {
          this.toastService.showError('Lỗi tải dữ liệu', 'Errors');
          this.cdr.detectChanges();
        },
      });
  }
  onView() {
    this.form.disable();
    this.getDetail(this.areaType.data.areaTypeCode);

    this.form.patchValue(this.ctgComAreaType);
    this.form.get('active')?.setValue(!this.ctgComAreaType?.isActive);
  }
  onEdit() {
    this.getDetail(this.areaType.data.areaTypeCode);
    this.form.get('areaTypeCode')?.disable();

    this.form.get('active')?.setValue(!this.ctgComAreaType?.isActive);
  }
  onSubmit() {
    if (this.form.invalid) {
      this.toastService.showWarning(
        'Vui lòng nhập đầy đủ thông tin bắt buộc!',
        'Cảnh báo'
      );
      this.form.markAllAsTouched();
      return;
    }
    this.ctgComAreaType = this.getTrimmedValue(this.form);

    if (this.isEdit) {
      this.updateAreaType(this.ctgComAreaType);
    } else {
      this.createAreaType(this.ctgComAreaType);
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
  closeModal() {
    this.dialogRef.close(true);
  }
  onMode() {
    if (this.isEdit) {
      this.title = 'Sửa thông tin loại khu vực';
      this.onEdit();
    } else if (this.isView) {
      console.log(this.isView);
      this.title = 'Xem chi tiết thông tin loại khu vực';
      this.onView();
    }
  }

  actives: ActiveModel[] = [
    { code: true, name: 'Hiệu lực' },
    { code: false, name: 'Hết hiệu lực' },
  ];

  ngOnInit(): void {
    this.initForm();

    this.onMode();
  }
  ngOnDestroy(): void {
    this.destroyed$.complete();
    this.destroyed$.unsubscribe();
  }
}
