import { Tenant } from '@/interfaces/tenant.interface';
import { TenantService } from '@/services/tenant.service';
import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, inject, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import {
  BtnComponent,
  ToastService,
  DataDialog,
  Action,
  FormFieldComponent,
} from '@epas/core';
import { ReplaySubject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-tenant-detail',
  imports: [BtnComponent, ReactiveFormsModule, CommonModule, FormFieldComponent],
  templateUrl: './tenant-detail.component.html',
  styleUrl: './tenant-detail.component.scss', 
})
export class TenantDetailComponent implements OnInit, OnDestroy {
  // Inject dependencies
  private readonly fb = inject(FormBuilder);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly ts = inject(ToastService);
  private readonly dialogRef = inject(MatDialogRef<TenantDetailComponent>);
  private readonly tenantService = inject(TenantService); 
  public tenant = inject(MAT_DIALOG_DATA) as DataDialog<any>;

  form!: FormGroup;
  title = '';
  isView = false;
  isEdit = false;
  isAdd = false;
  isLoading = true; 
  
  dbTypes = [
    { value: 'ORACLE', label: 'ORACLE' },
    { value: 'POSTGRES', label: 'POSTGRES' },
  ];
  private readonly destroyed$: ReplaySubject<boolean> = new ReplaySubject(1);

  constructor() {
    if (this.tenant.action == Action.VIEW) this.isView = true;
    if (this.tenant.action == Action.EDIT) this.isEdit = true;
    if (this.tenant.action == Action.ADD) this.isAdd = true;
  }

  initForm() {
    this.form = this.fb.group({
      tenantId: [''],
      dbType: [''],
      jdbcUrl: [''],
      username: [''],
      password: [''],
      driverClass: [''],
      active: ['Y'],
    });

    this.form.get('dbType')?.valueChanges.pipe(takeUntil(this.destroyed$)).subscribe((val) => {
      this.applyDbTypeDefaults(val);
    });
  }

  ngOnInit() {
    this.initForm();
    if (this.isView || this.isEdit) {
      const id = this.tenant.data?.id;
      if (id) {
        this.getDetailData(id); 
      } else {
        this.closeModal(false);
      }
    } else {
      this.isLoading = false;
      this.onAdd();
    }
  }

  getDetailData(id: number) {
    this.isLoading = true;
    this.tenantService.getDetail(id)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res) => {
          if (res?.data) {
            this.fillFormData(res.data);
            if (this.isView) this.onView();
            else this.onEdit();
          }
          this.isLoading = false;
          this.cdr.detectChanges();
        },
        error: (err) => {
          this.isLoading = false;
        }
      });
  }

  fillFormData(data: Tenant) {
    this.form.patchValue(data);
    this.applyDbTypeDefaults(this.form.get('dbType')?.value, false);
  }

  applyDbTypeDefaults(dbType?: string, overwriteIfEmpty = true) {
    if (!dbType) return;
    const type = (dbType || '').toString().toLowerCase();
    let jdbc = '';
    let driver = '';
    if (type === 'oracle') {
      jdbc = 'jdbc:oracle:thin:@113.190.234.241:31521/ORCLPDB1';
      driver = 'oracle.jdbc.driver.OracleDriver';
      } else if (type === 'postgres' || type === 'postgresql') {
          jdbc = 'jdbc:postgresql://localhost:5432/postgres';
          driver = 'org.postgresql.Driver';
    }

    const jdbcControl = this.form.get('jdbcUrl');
    const driverControl = this.form.get('driverClass');
    if (jdbcControl && (overwriteIfEmpty ? true : !jdbcControl.value)) {
      jdbcControl.setValue(jdbc);
    }
    if (driverControl && (overwriteIfEmpty ? true : !driverControl.value)) {
      driverControl.setValue(driver);
    }
  }

  onActiveToggle(event: Event) {
    const checked = (event.target as HTMLInputElement).checked;
    this.form.get('active')?.setValue(checked ? 'Y' : 'N');
  }

  onView() {
    this.title = 'Xem chi tiết thông tin';
    this.form.disable();
  }

  onEdit() {
    this.title = 'Sửa thông tin';
    this.form.get('tenantId')?.disable(); 
  }

  onAdd() {
    this.title = 'Thêm mới thông tin';
  }

  tenantReq!: Tenant;
  onSubmit() {
    if (this.form.invalid) {
      this.ts.showWarning('Vui lòng nhập đầy đủ thông tin bắt buộc!', 'Cảnh báo');
      this.form.markAllAsTouched();
      return;
    }
    
    this.tenantReq = this.getTrimmedValue(this.form);

    if (this.isEdit) {
      this.onUpdate(this.tenantReq);
    } else {
      this.onCreate(this.tenantReq);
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

  onUpdate(data: Tenant) {
    this.tenantService
      .update(data, this.tenant.data.id)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res: any) => {
          this.ts.showSuccess('Sửa thành công', 'Thành công');
          this.closeModal(true);
        },
      });
  }

  onCreate(data: Tenant) {
    this.tenantService
      .create(data)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res: any) => {
          this.ts.showSuccess('Tạo mới thành công', 'Thành công');
          this.closeModal(true);
        },
      });
  }

  closeModal(ok: boolean): void {
    this.dialogRef.close(ok);
  }

  ngOnDestroy() {
    this.destroyed$.next(true);
    this.destroyed$.complete();
  }
}