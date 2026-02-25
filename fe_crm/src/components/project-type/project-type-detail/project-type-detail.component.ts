import { CrmCfgProjectType } from '@/interfaces/crm-cfg-project-type.interface';
import { ComInfOrganizationDto } from '@/interfaces/crm-common.interface';
import { CrmCfgProjectTypeService } from '@/services/crm-cfg-project-type.service';
import { CrmCommonService } from '@/services/crm-common.service';
import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, Inject, inject, OnDestroy, OnInit } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { Action, DataDialog, ToastService, FormFieldComponent } from '@epas/core';
import { map, Observable, ReplaySubject, switchMap, takeUntil, timer } from 'rxjs';

@Component({
  selector: 'app-project-type-detail',
  imports: [FormFieldComponent, FormsModule, ReactiveFormsModule,CommonModule],
  templateUrl: './project-type-detail.component.html',

})
export class ProjectTypeDetailComponent implements OnInit,OnDestroy{
  form!: FormGroup;

  organizations!: ComInfOrganizationDto[];
  action!: string;
  projectType!: CrmCfgProjectType;
  listBranch: { name: string; value: string }[] = [{ name: '--- Chọn chi nhánh ---', value: '' }];

  private readonly destroyed$: ReplaySubject<false> = new ReplaySubject(1);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly toastService = inject(ToastService);
  private readonly projectTypeService = inject(CrmCfgProjectTypeService);
  private readonly fb = inject(FormBuilder);
  private readonly commonService = inject(CrmCommonService);

  constructor(
    private readonly dialogRef: MatDialogRef<ProjectTypeDetailComponent>,
    @Inject(MAT_DIALOG_DATA) public data: DataDialog<any>,
  ) {
    this.action = data.action;
  }
  initForm() {
    this.form = this.fb.group({
      projectTypeCode: ['', Validators.required, this.validateCodeExist.bind(this)],
      projectTypeName: ['', Validators.required],
      orgCode: ['', Validators.required],
      description: [''],
    });
  }

  create(data: CrmCfgProjectType) {
    this.projectTypeService
      .create(data)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: () => {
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
  update(data: CrmCfgProjectType) {
    data.id = this.data.data.id;
    this.projectTypeService
      .update(this.data.data.id, data)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: () => {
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

  getDetail(id: number) {
    this.projectTypeService
      .getDetail(id)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res: any) => {
          this.projectType = res.data;

          this.form.patchValue(this.projectType);
          this.cdr.detectChanges();
        },
        error: () => {
          this.toastService.showError('Lỗi tải dữ liệu', 'Errors');
          this.cdr.detectChanges();
        },
      });
  }

  getListBranch() {
    this.commonService.getOrganizations().subscribe({
      next: (res: any) => {
        this.listBranch = res.data.map((item: any) => ({
          name: item.orgName,
          value: item.orgCode,
        }));
      },
    });
  }
  onView() {
    this.form.disable();
    this.getDetail(this.data.data.id);

    this.form.patchValue(this.projectType);
  }
  onEdit() {
    this.getDetail(this.data.data.id);

    this.form.get('projectTypeCode')?.disable();
  }
  onSave(data: CrmCfgProjectType) {
    if (this.form.invalid) {
      this.toastService.showWarning('Vui lòng nhập đầy đủ thông tin bắt buộc!', 'Cảnh báo');
      this.form.markAllAsTouched();
      return;
    }

    if (this.action === Action.EDIT) {
      this.update(data);
    } else {
      this.create(data);
    }
  }

  closeModal() {
    this.dialogRef.close(true);
  }

  validateCodeExist(control: AbstractControl): Observable<ValidationErrors | null> {
    return timer(300).pipe(
      switchMap(() =>
        this.projectTypeService.checkExist(control.value).pipe(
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

  ngOnInit(): void {
    this.initForm();

    if (this.action === Action.VIEW) {
      this.onView();
    } else if (this.action == Action.EDIT) {
      this.onEdit();
    }
    this.getListBranch();
  }
  ngOnDestroy(): void {
    this.destroyed$.complete();
    this.destroyed$.unsubscribe();
  }
}
