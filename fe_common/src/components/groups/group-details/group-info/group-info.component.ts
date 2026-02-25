import { GroupsService } from '@/services/groups.service';
import { CommonModule } from '@angular/common';
import {
  ChangeDetectorRef,
  Component,
  inject,
  Input,
  OnChanges,
  OnDestroy,
  OnInit,
  SimpleChanges,
} from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatDialogRef } from '@angular/material/dialog';
import { FormFieldComponent, ToastService } from '@epas/core';
import { ReplaySubject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { GroupDetailsComponent } from '../group-details.component';
import { Group } from '@/interfaces/group.interface';

@Component({
  selector: 'app-group-info',
  imports: [ReactiveFormsModule, CommonModule, FormFieldComponent],
  templateUrl: './group-info.component.html',
  styleUrls: ['./group-info.component.scss'],
})
export class GroupInfoComponent implements OnInit, OnChanges, OnDestroy {
  private readonly groupService = inject(GroupsService);
  private readonly toastService = inject(ToastService);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly dialogRef = inject(MatDialogRef<GroupDetailsComponent>);

  @Input() groupId!: string;
  @Input() isView!: boolean;
  @Input() isEdit!: boolean;
  @Input() isAdd!: boolean;
  @Input() detailFormGroup!: FormGroup;
  groupData!: Group;
  parentGroups: Group[] = [];
  disable = false;
  private readonly destroyed$ = new ReplaySubject<boolean>(1);

  ngOnInit() {
    this.updateFormControlsState();
    this.getParentGroups();
    if (this.groupId) {
      this.getGroupData();
    }
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['isView'] && this.detailFormGroup) {
      this.updateFormControlsState();
    }
  }

  private updateFormControlsState() {
    if (!this.detailFormGroup) {
      return;
    }

    if (this.isView) {
      // Disable tất cả các controls
      for (const key of Object.keys(this.detailFormGroup.controls)) {
        this.detailFormGroup.get(key)?.disable();
      }
      this.disable = true;
    } else {
      // Enable tất cả các controls, nhưng giữ groupName disabled nếu đang edit
      for (const key of Object.keys(this.detailFormGroup.controls)) {
        if (key === 'groupName' && this.isEdit) {
          this.detailFormGroup.get(key)?.disable();
        } else if (key === 'userCount') {
          this.detailFormGroup.get(key)?.disable();
        } else {
          this.detailFormGroup.get(key)?.enable();
        }
      }
      this.disable = false;
    }
  }

  getGroupData() {
    if (this.groupId) {
      this.groupService
        .findOne(this.groupId)
        .pipe(takeUntil(this.destroyed$))
        .subscribe({
          next: (res: { data: Group }) => {
            this.groupData = res.data;
            this.detailFormGroup.patchValue({
              groupName: this.groupData.name,
              parentGroupId: this.groupData.parentId || null,
            });
            // Đảm bảo form controls vẫn bị disable nếu isView = true
            this.updateFormControlsState();
          },
          error: () => {
            this.toastService.showError('Lỗi lấy dữ liệu nhóm', 'Lỗi');
          },
        });
    }
  }

  getParentGroups() {
    this.groupService
      .findAll()
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res: any) => {
          this.parentGroups = res.data || [];
          this.cdr.detectChanges();
        },
        error: () => {
          this.toastService.showError('Lỗi lấy dữ liệu nhóm cha', 'Lỗi');
        },
      });
  }

  getControl(controlName: string): FormControl {
    return this.detailFormGroup.get(controlName) as FormControl;
  }

  ngOnDestroy() {
    this.destroyed$.complete();
    this.destroyed$.unsubscribe();
  }
}
