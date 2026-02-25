import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import {
  Action,
  BtnComponent,
  FormFieldComponent,
  TextareaComponent,
  ToastService,
} from '@epas/core';
import { RolesService } from '@/services/roles.service';
import { Role } from '@/interfaces/role.interface';

@Component({
  selector: 'app-role-details',
  imports: [CommonModule, ReactiveFormsModule, BtnComponent, FormFieldComponent, TextareaComponent],
  templateUrl: './role-details.component.html',
  styleUrls: ['./role-details.component.scss'],
})
export class RoleDetailsComponent implements OnInit {
  form!: FormGroup;
  title = '';
  isEdit = false;
  isView = false;
  // Expose Action enum to template
  Action = Action;
  private readonly fb = inject(FormBuilder);
  private readonly roleService = inject(RolesService);
  private readonly toastService = inject(ToastService);
  private readonly dialogRef = inject(MatDialogRef<RoleDetailsComponent>);
  // Expose enum and data to template
  public dialogData = inject(MAT_DIALOG_DATA) as {
    data?: Role;
    action?: Action;
  };

  ngOnInit() {
    this.initForm();
    this.isEdit = this.dialogData?.action === Action.EDIT;
    this.isView = this.dialogData?.action === Action.VIEW;
    let title = 'Thêm quyền';
    if (this.isView) {
      title = 'Xem quyền';
    } else if (this.isEdit) {
      title = 'Chỉnh sửa quyền';
    }
    this.title = title;
    if ((this.isEdit || this.isView) && this.dialogData?.data) {
      this.form.patchValue({
        roleName: this.dialogData.data.name,
        description: this.dialogData.data.description ?? '',
      });
    }
    if (this.isView) {
      this.form.disable({ emitEvent: false });
    } else if (this.isEdit) {
      this.getControl('roleName').disable({ emitEvent: false });
    }
  }

  initForm() {
    this.form = this.fb.group({
      roleName: ['', [Validators.required, Validators.minLength(3)]],
      description: [''],
    });
  }

  getControl(controlName: string): FormControl {
    return this.form.get(controlName) as FormControl;
  }

  saveData() {
    if (this.form.invalid) {
      return;
    }
    if (this.isEdit) {
      this.updateRole();
    } else {
      this.createRole();
    }
  }

  createRole() {
    const payload: Role = {
      roleName: this.getControl('roleName').value,
      description: this.getControl('description').value,
    } as Role;

    this.roleService.create(payload).subscribe({
      next: () => {
        this.toastService.showSuccess('Thêm thành công', 'Thành công');
        this.closeModal();
      },
      error: () => {
        this.toastService.showError('Thêm thất bại', 'Lỗi');
      },
    });
  }

  updateRole() {
    if (!this.dialogData?.data?.id) {
      return;
    }
    const payload: Role = {
      id: this.dialogData.data.id,
      roleName: this.getControl('roleName').value,
      description: this.getControl('description').value,
    } as Role;

    this.roleService.update(payload).subscribe({
      next: () => {
        this.toastService.showSuccess('Cập nhật thành công', 'Thành công');
        this.closeModal();
      },
      error: () => {
        this.toastService.showError('Cập nhật thất bại', 'Lỗi');
      },
    });
  }

  closeModal() {
    this.dialogRef.close(true);
  }
}
