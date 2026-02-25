import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { MatDialogRef } from '@angular/material/dialog';
import { BtnComponent, FormFieldComponent, ToastService } from '@epas/core';
import { Group } from '@/interfaces/group.interface';
import { GroupsService } from '@/services/groups.service';

@Component({
  selector: 'app-add-group',
  imports: [CommonModule, ReactiveFormsModule, BtnComponent, FormFieldComponent],
  templateUrl: './add-group.component.html',
  styleUrl: './add-group.component.scss',
})
export class AddGroupComponent implements OnInit {
  form!: FormGroup;
  title = 'Thêm nhóm người dùng';
  parentOptions: Group[] = [];

  private readonly fb = inject(FormBuilder);
  private readonly groupsService = inject(GroupsService);
  private readonly toastService = inject(ToastService);
  private readonly dialogRef = inject(MatDialogRef<AddGroupComponent>);

  ngOnInit() {
    this.initForm();

    // Load parent options
    this.groupsService.findAll().subscribe({
      next: (res: any) => {
        this.parentOptions = res.data || [];
      },
    });
  }

  initForm() {
    this.form = this.fb.group({
      groupName: ['', [Validators.required, Validators.minLength(3)]],
      parentId: [null],
    });
  }

  getControl(controlName: string): FormControl {
    return this.form.get(controlName) as FormControl;
  }

  saveData() {
    if (this.form.invalid) {
      return;
    }

    const name = this.getControl('groupName').value;
    const parentId = this.getControl('parentId').value;

    const request$ = parentId
      ? this.groupsService.createChildGroup(name, parentId)
      : this.groupsService.create(name);

    request$.subscribe({
      next: () => {
        this.toastService.showSuccess('Thêm thành công', 'Thành công');
        this.closeModal();
      },
      error: () => {
        this.toastService.showError('Thêm thất bại', 'Lỗi');
      },
    });
  }

  closeModal() {
    this.dialogRef.close(true);
  }
}
