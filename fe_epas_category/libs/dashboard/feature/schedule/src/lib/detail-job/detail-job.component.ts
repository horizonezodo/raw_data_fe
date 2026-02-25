import {Component, Inject, OnDestroy, OnInit} from '@angular/core';
import {FormBuilder, FormControl, FormGroup, Validators} from "@angular/forms";
import {ReplaySubject, takeUntil} from "rxjs";
import {SquartzJobService} from "admin/data-access";
import {Action, DataDialog, ToastService} from "@mfe/service-common";
import {MAT_DIALOG_DATA, MatDialogRef} from "@angular/material/dialog";
import {DefinitionJob} from "../../../../../data-access/src/lib/models/schedule/definition-job.model";

@Component({
  selector: 'lib-detail-job',
  templateUrl: './detail-job.component.html',
  styleUrls: ['./detail-job.component.scss'],
})
export class DetailJobComponent implements OnInit, OnDestroy{
  formGroup: FormGroup;
  disable = false;
  isEdit: boolean;
  data: DefinitionJob;
  private destroyed$: ReplaySubject<false> = new ReplaySubject(1);

  constructor(private fb: FormBuilder,
              private squartzJobService: SquartzJobService,
              private toastService: ToastService,
              private dialogRef: MatDialogRef<DetailJobComponent>,
              @Inject(MAT_DIALOG_DATA) public remote: DataDialog<DefinitionJob>
  ) {
    if (remote.action == Action.EDIT) {
      this.isEdit = true;
    }
  }

  ngOnInit() {
    this.initForm();
  }

  initForm() {
    this.formGroup = this.fb.group({
      jobName: ['', [Validators.required, Validators.minLength(3)]],
      cronExpression: ['', [Validators.required]],
      topic: ['', [Validators.required]],
    });
    if (this.remote) {
      this.formGroup.patchValue(this.remote.data);
    }
  }

  getControl(controlName: string): FormControl {
    return this.formGroup.get(controlName) as FormControl;
  }

  onUpdate(data: DefinitionJob) {
    if (this.formGroup.invalid) {
      return;
    }

    this.data = {
      id: this.remote.data.id,
      name: this.formGroup.get('jobName')?.value,
      cronExpression: this.formGroup.get('cronExpression')?.value,
      topic: this.formGroup.get('topic')?.value,
      status: this.remote.data.status,
      createdAt: this.remote.data.createdAt,
      updatedAt: this.remote.data.updatedAt,
    }

      this.squartzJobService.update(this.data)
        .subscribe({
          next: () => {
            this.dialogRef.close(true);
            this.toastService.showSuccess('Cập nhật thành công', 'Success');
          },
          error: () => {
            this.dialogRef.close(true);
            this.toastService.showError('Cập nhật thất bại', 'Error');
          }
        });
  }

  onAdd() {
    if (this.formGroup.invalid) {
      return;
    }
    const jobNameValue = this.formGroup.get('jobName')?.value;
    const cronExpressionValue = this.formGroup.get('cronExpression')?.value;
    const topic = this.formGroup.get('topic')?.value;
    this.squartzJobService.create(jobNameValue, cronExpressionValue, topic).pipe(takeUntil(this.destroyed$)).subscribe({
        next: () => {
          this.dialogRef.close(true);
          this.toastService.showSuccess('Thêm thành công', 'Success');
        },
        error: () => {
          this.dialogRef.close(true);
          this.toastService.showError('Thêm thất bại', 'Error');
        }
      });

  }

  closeModal() {
    this.dialogRef.close(true);
  }

  ngOnDestroy() {
    this.destroyed$.complete();
    this.destroyed$.unsubscribe();
  }
}
