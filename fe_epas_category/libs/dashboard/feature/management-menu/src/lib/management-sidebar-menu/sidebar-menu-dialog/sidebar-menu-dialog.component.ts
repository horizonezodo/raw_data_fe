import { Component, Inject, OnDestroy, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  Validators,
} from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { ReplaySubject, takeUntil } from 'rxjs';
import {
  SidebarMenuService,
  ToastService,
  Action,
  DataDialog,
  MenuTreeNode,
} from '@mfe/service-common';

@Component({
  selector: 'app-sidebar-menu-dialog',
  templateUrl: './sidebar-menu-dialog.component.html',
  styleUrls: ['./sidebar-menu-dialog.component.scss'],
})
export class SidebarMenuDialogComponent implements OnInit, OnDestroy {
  formGroup: FormGroup;
  isAdd = false;
  isEdit = false;
  data: MenuTreeNode;
  currMenuName: string;
  private destroyed$: ReplaySubject<false> = new ReplaySubject(1);

  constructor(
    private fb: FormBuilder,
    private menuService: SidebarMenuService,
    private toastService: ToastService,
    public dialogRef: MatDialogRef<SidebarMenuDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public mdData: DataDialog<MenuTreeNode>
  ) {
    if (mdData.action === Action.ADD) {
      this.isAdd = true;
    }
    if (mdData.action === Action.EDIT) {
      this.isEdit = true;
    }
    if (mdData.data) {
      this.data = mdData.data;
    }
  }

  ngOnInit(): void {
    this.initForm();
    if (this.isEdit) {
      this.formGroup.patchValue(this.data);
    }
    if (this.isAdd) {
      this.formGroup.patchValue({
        parentId: this.data.menuId,
      });
      this.currMenuName = this.data.menuName;
    } else {
      this.formGroup.get('menuId')?.disable();
    }
  }

  get title(): string {
    if (this.isEdit) return 'Sửa thông tin menu';
    if (this.isAdd) return 'Thêm mới thông tin menu';
    return 'Xem thông tin menu';
  }

  initForm() {
    this.formGroup = this.fb.group({
      menuId: [
        '',
        [
          Validators.required,
          Validators.maxLength(128),
          Validators.pattern(/^[A-Za-z0-9._]+$/),
        ],
      ],
      parentId: [''],
      menuName: ['', [Validators.required, Validators.maxLength(256)]],
      sortNumber: ['', [Validators.min(0)]],
      icon: [''],
      menuUrl: ['', [Validators.required, Validators.maxLength(256)]],
      description: ['', Validators.maxLength(512)],
    });
  }

  onSubmit() {
    if (this.formGroup.invalid) {
      return;
    }
    this.isAdd ? this.onAdd() : this.onUpdate();
  }

  onAdd() {
    const formData = this.formGroup.getRawValue();
    this.menuService
      .createMenuItem(formData)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: () => {
          this.menuService.changeMenuState(true);
          this.toastService.showSuccess('Thêm menu thành công', 'Thành công');
          this.closeModal(true);
        },
        error: () => {
          this.dialogRef.close();
          this.toastService.showError('Thêm menu thất bại', 'Thất bại');
          this.closeModal(false);
        },
      });
  }

  onUpdate() {
    const formData = this.formGroup.getRawValue();
    this.menuService
      .updateMenuItem(formData)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: () => {
          this.menuService.changeMenuState(true);
          this.toastService.showSuccess(
            'Cập nhật menu thành công',
            'Thành công'
          );
          this.closeModal(true);
        },
        error: () => {
          this.dialogRef.close();
          this.toastService.showError('Cập nhật thất bại', 'Thất bại');
          this.closeModal(false);
        },
      });
  }

  closeModal(ok: boolean): void {
    this.dialogRef.close(ok);
  }

  getControl(controlName: string): FormControl {
    return this.formGroup.get(controlName) as FormControl;
  }

  ngOnDestroy() {
    this.destroyed$.complete();
    this.destroyed$.unsubscribe();
  }
}
