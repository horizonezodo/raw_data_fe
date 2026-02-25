import { DefinitionJob } from '@/interfaces/definition-job.interface';
import { SquartzJobService } from '@/services/schedule.service';
import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, DestroyRef, inject, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { Action, BtnComponent, DataDialog, FormFieldComponent, ToastService } from '@epas/core';
import { finalize } from 'rxjs';

@Component({
  selector: 'app-schedule-job-detail',
  imports: [ReactiveFormsModule, CommonModule, FormFieldComponent, BtnComponent],
  templateUrl: './schedule-job-detail.component.html',
  styleUrl: './schedule-job-detail.component.scss',
})
export class ScheduleJobDetailComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly squartzJobService = inject(SquartzJobService);
  private readonly toast = inject(ToastService);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly dialogRef = inject(MatDialogRef<ScheduleJobDetailComponent>);
  private readonly destroyRef = inject(DestroyRef);
  private readonly dataDialog = inject(MAT_DIALOG_DATA) as DataDialog<DefinitionJob>;

  formGroup!: FormGroup;
  action: Action = this.dataDialog.action;
  isLoading = false;

  get title(): string {
    if (this.isEdit) return 'Cập nhật Job';
    if (this.isView) return 'Xem Job';
    return 'Thêm mới Job';
  }

  get isView(): boolean {
    return this.action === Action.VIEW;
  }

  get isEdit(): boolean {
    return this.action === Action.EDIT;
  }

  get isAdd(): boolean {
    return this.action === Action.ADD;
  }

  getControl(controlName: string): FormControl {
    return this.formGroup.get(controlName) as FormControl;
  }

  ngOnInit() {
    this.initForm();
  }

  private initForm(): void {
    this.formGroup = this.fb.group({
      jobName: ['', [Validators.required, Validators.minLength(3), Validators.pattern('^[A-Z0-9_]+$')]],
      cronExpression: ['', [Validators.required]],
      topic: [''], 
    });

    if (this.dataDialog?.data) {
      this.formGroup.patchValue({
        jobName: this.dataDialog.data.name,
        cronExpression: this.dataDialog.data.cronExpression,
        topic: this.dataDialog.data.topic,
      });
    }

    if (this.isEdit) {
      this.formGroup.get('jobName')?.disable();
    }

    if (this.isView) {
      this.formGroup.disable();
    }
  }

  onSubmit() {
    for (const key of Object.keys(this.formGroup.controls)) {
      const control = this.formGroup.get(key);
    }

    if (this.formGroup.invalid) {
      this.formGroup.markAllAsTouched();
      return;
    }


    if (this.isEdit) {
      this.onUpdate();
    }

    if (this.isAdd) {
      this.onAdd();
    }
  }

  onUpdate(): void {
  const id = this.dataDialog.data?.id;
  if (!id) return;
  const { jobName: name, cronExpression, topic } = this.formGroup.getRawValue();
  const updateData: DefinitionJob = { ...this.dataDialog.data, name, cronExpression, topic};

  this.isLoading = true;
  this.squartzJobService.update(id, updateData)
    .pipe(
      takeUntilDestroyed(this.destroyRef),
      finalize(() => {
        this.isLoading = false;
        this.cdr.markForCheck();
      })
    )
    .subscribe({
      next: () => {
        this.toast.showSuccess('Cập nhật thành công', 'Thành công');
        this.closeModal(true);
      }
    });
}

  onAdd(): void {
    const { jobName, cronExpression, topic } = this.formGroup.getRawValue();

    this.isLoading = true;
    this.squartzJobService
      .create(jobName, cronExpression, topic)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => {
          this.isLoading = false;
          this.cdr.markForCheck();
        }),
      )
      .subscribe({
        next: () => {
          this.toast.showSuccess('Thêm thành công', 'Thành công');
          this.closeModal(true);
        },
      });
  }

  closeModal(ok: boolean): void {
    this.dialogRef.close(ok);
  }
}
