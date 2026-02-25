import { ComInfLogActivity } from '@/interfaces/com-inf-log-activity.interface';
import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { FormFieldComponent, BtnComponent, DataDialog } from '@epas/core';

@Component({
  selector: 'app-usage-log-detail',
  imports: [FormFieldComponent, ReactiveFormsModule, CommonModule, BtnComponent],
  templateUrl: './usage-log-detail.component.html',
  styleUrl: './usage-log-detail.component.scss',
})
export class UsageLogDetailComponent implements OnInit {
  title = 'Chi tiết nhật ký sử dụng';
  form!: FormGroup;
  usageLog!: ComInfLogActivity;

  private readonly dialogRef = inject(MatDialogRef<UsageLogDetailComponent>, { optional: true });
  private readonly fb = inject(FormBuilder);
  public data = inject(MAT_DIALOG_DATA) as DataDialog<any>;

  constructor() {
    this.usageLog = this.data.data;
    this.usageLog.eventTimeString = this.parseTime(this.usageLog.eventTime);
    this.usageLog.requestPayload = JSON.stringify(
      JSON.parse(this.usageLog.requestPayload),
      null,
      2,
    );
  }

  ngOnInit(): void {
    this.initForm();
    this.form.disable();
    this.form.patchValue(this.usageLog);
  }

  initForm() {
    this.form = this.fb.group({
      username: [''],
      clientIp: [''],
      browserInfo: [''],
      statusCode: [''],
      functionCode: [''],
      eventTime: [''],
      durationTime: [''],
      eventTimeString: [''],
      requestPayload: [''],
    });
  }

  parseTime(data: any): string {
    const d = data instanceof Date ? data : new Date(data);

    const pad = (n: number) => String(n).padStart(2, '0');

    const year = d.getFullYear();
    const month = pad(d.getMonth() + 1);
    const day = pad(d.getDate());

    const hours = pad(d.getHours());
    const minutes = pad(d.getMinutes());
    const seconds = pad(d.getSeconds());

    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
  }

  closeModal() {
    this.dialogRef?.close(true);
  }
}
