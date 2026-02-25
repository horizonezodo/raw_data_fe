import { ChangeDetectorRef, Component, inject, OnDestroy, OnInit } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { ReplaySubject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

import { CommonModule } from '@angular/common';
import { GroupInfoComponent } from './group-info/group-info.component';
import { MembersComponent } from './members/members.component';
import { RoleMappingToGroupComponent } from './role-mapping/role-mapping-to-group.component';
import { GroupMenuComponent } from './group-menu/group-menu.component';
import { GroupGrantResourceRoleComponent } from './grant-resource-role/group-grant-resource-role.component';
import { Action, BtnComponent, TabFlexComponent, TabItem, ToastService } from '@epas/core';
import { GroupsService } from '@/services/groups.service';
import { ResourceService } from '@/services/resource.service';
import { MenuSidebarService } from '@/services/menu-sidebar.service';
import { Resource, ResourceDto } from '@/interfaces/resource.interface';
import { Group } from '@/interfaces/group.interface';
import { Role } from '@/interfaces/role.interface';
import { User } from '@/interfaces/user.interface';
import { ComCfgMenuDTO } from '@/interfaces/menu-sidebar.model';
import { GrantResourceRoleStore } from '@/stores/grant-resource-role.store';

@Component({
  selector: 'app-group-details',
  imports: [
    TabFlexComponent,
    ReactiveFormsModule,
    BtnComponent,
    CommonModule,
    GroupInfoComponent,
    MembersComponent,
    RoleMappingToGroupComponent,
    GroupMenuComponent,
    GroupGrantResourceRoleComponent,
  ],
  templateUrl: './group-details.component.html',
  styleUrl: './group-details.component.scss',
})
export class GroupDetailsComponent implements OnInit, OnDestroy {
  private readonly fb = inject(FormBuilder);
  private readonly groupService = inject(GroupsService);
  private readonly toastService = inject(ToastService);
  private readonly menuSidebarService = inject(MenuSidebarService);
  private readonly resourceService = inject(ResourceService);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly dialogRef = inject(MatDialogRef<GroupDetailsComponent>);
  private readonly grantResourceRoleStore = inject(GrantResourceRoleStore);
  public props = inject(MAT_DIALOG_DATA) as {
    action?: string;
    data?: { id?: string };
  };

  isView = false;
  isAdd = false;
  isEdit = false;
  groupId = '';
  groupName = '';
  action = '';

  selectedTab = 0;

  GroupDetailForm!: FormGroup;
  MenuForm!: FormGroup;
  userFormArray = new FormArray<FormGroup>([]);
  roleFormArray = new FormArray<FormGroup>([]);
  resourceArray = new FormArray<FormGroup>([]);
  resourceMap: Map<string, Resource[]> = new Map();
  groupData!: Group;
  roleData: Role[] = [];
  addRoleData: Role[] = [];
  userData: User[] = [];
  addUserData: User[] = [];
  comCfgMenuDTO: ComCfgMenuDTO[] = [];
  isUpdateInfoComplete = false;
  isAddMemberComplete = false;
  isAddRoleToGroupComplete = false;
  private readonly destroyed$ = new ReplaySubject<boolean>(1);
  tabs: TabItem[] = [
    { id: 0, label: 'Thông tin nhóm' },
    { id: 1, label: 'Thành viên' },
    { id: 2, label: 'Quyền truy cập' },
    { id: 3, label: 'Phân quyền menu' },
    { id: 4, label: 'Phân quyền tài nguyên' },
  ];

  constructor() {
    const { action, data } = this.props;
    if (action) {
      this.action = action;
      this.isEdit = action === Action.EDIT;
      this.isView = action === Action.VIEW;
      this.isAdd = action === Action.ADD;
    }
    if (data?.id) {
      this.groupId = data.id;
    }
  }

  ngOnDestroy(): void {
    this.grantResourceRoleStore.reset();
    this.destroyed$.complete();
    this.destroyed$.unsubscribe();
  }

  initForm() {
    this.GroupDetailForm = this.fb.group({
      groupName: ['', [Validators.required, Validators.minLength(3)]],
      parentGroupId: [null],
      userCount: [{ value: 0, disabled: true }],
    });

    this.MenuForm = this.fb.group({
      groupName: [this.groupName],
      menuIds: [[]],
    });
  }

  ngOnInit(): void {
    this.initForm();
    this.userFormArray.valueChanges.pipe(takeUntil(this.destroyed$)).subscribe(() => {
      this.updateUserCount();
    });
    this.updateUserCount();
    if (this.groupId) {
      this.getGroupData();
      this.getGroupMemberData();
      this.getGroupRoleData();
    }
  }

  get headerTitle(): string {
    if (this.isAdd) return 'Thêm thông tin nhóm';
    if (this.isView) return 'Xem thông tin nhóm';
    if (this.isEdit) return 'Sửa thông tin nhóm';
    return '';
  }

  private updateUserCount() {
    this.GroupDetailForm?.get('userCount')?.setValue(this.userFormArray.length, {
      emitEvent: false,
    });
  }

  handleTabChange(tabId: number) {
    this.selectedTab = tabId;
  }

  getGroupData() {
    if (this.groupId) {
      this.groupService
        .findOne(this.groupId)
        .pipe(takeUntil(this.destroyed$))
        .subscribe({
          next: (res: { data: Group }) => {
            this.groupData = res.data;
            this.groupName = res.data.name || '';
            this.GroupDetailForm.patchValue({
              groupName: this.groupData.name,
              parentGroupId: this.groupData.parentId || null,
              userCount: this.groupData.userCount || 0,
            });
            this.MenuForm.patchValue({
              groupName: this.groupName,
            });
            // Load menu data after groupName is set
            this.loadMenuData();
          },
          error: () => {
            this.toastService.showError('Lỗi lấy dữ liệu nhóm', 'Lỗi');
          },
        });
    }
  }

  getGroupRoleData() {
    if (this.groupId) {
      this.groupService.listRolesByGroup(this.groupId).subscribe({
        next: (res: { data: Role[] }) => {
          this.roleData = res.data;
          for (const dto of this.roleData) {
            this.roleFormArray.push(this.fb.group(dto));
          }
          this.cdr.detectChanges();
        },
        error: () => {
          this.cdr.detectChanges();
          this.toastService.showError('Lỗi lấy dữ liệu quyền truy cập', 'Lỗi');
        },
      });
    }
  }

  getGroupMemberData() {
    if (this.groupId) {
      this.groupService.listUserByGroup(this.groupId).subscribe({
        next: (res: { data: User[] }) => {
          this.userData = res.data;
          for (const dto of this.userData) {
            this.userFormArray.push(this.fb.group(dto));
          }
          this.updateUserCount();
          this.cdr.detectChanges();
        },
        error: () => {
          this.cdr.detectChanges();
          this.toastService.showError('Lỗi lấy dữ liệu thành viên', 'Lỗi');
        },
      });
    }
  }

  loadMenuData() {
    if (this.groupName) {
      this.menuSidebarService.getMenuByGroupChecked(this.groupName).subscribe({
        next: (res: { data: ComCfgMenuDTO[] }) => {
          this.comCfgMenuDTO = res.data;
          const checkedMenuIds: string[] = [];

          for (const item of this.comCfgMenuDTO) {
            checkedMenuIds.push(...this.collectCheckedMenuIds(item));
          }
          this.MenuForm.get('menuIds')?.setValue(checkedMenuIds);

          this.cdr.detectChanges();
        },
        error: () => {
          this.toastService.showError('Lỗi lấy dữ liệu menu phân quyền', 'Lỗi');
        },
      });
    }
  }

  collectCheckedMenuIds(node: ComCfgMenuDTO): string[] {
    const result: string[] = [];
    if (node.isChecked) {
      result.push(node.menuId);
    }
    if (node.subMenu && node.subMenu.length > 0) {
      for (const child of node.subMenu) {
        result.push(...this.collectCheckedMenuIds(child));
      }
    }
    return result;
  }

  updateGroupData() {
    this.groupService
      .update(this.groupId, this.GroupDetailForm.get('groupName')?.value)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: () => {
          this.isUpdateInfoComplete = true;
          this.navigateToGroupList();
        },
        error: () => {
          this.toastService.showError('Cập nhật thông tin nhóm thất bại', 'Lỗi');
        },
      });
  }

  addRoleToGroup() {
    this.addRoleData = this.roleFormArray.value;
    const currentRoleNames = this.roleData.map((role) => role.name);
    const newRoleNames = this.addRoleData.map((role) => role.name);
    const rolesToAdd = newRoleNames.filter((name) => !currentRoleNames.includes(name));
    const rolesToRemove = currentRoleNames.filter((name) => !newRoleNames.includes(name));
    const rolesToAddFiltered: string[] = rolesToAdd.filter(
      (name): name is string => typeof name === 'string',
    );
    const rolesToRemoveFiltered: string[] = rolesToRemove.filter(
      (name): name is string => typeof name === 'string',
    );

    if (rolesToAddFiltered.length > 0) {
      this.groupService.addRolesToGroup(this.groupId, rolesToAddFiltered).subscribe({
        next: () => {
          this.isAddRoleToGroupComplete = true;
          this.navigateToGroupList();
        },
        error: () => {
          this.toastService.showError('Thêm quyền truy cập thất bại', 'Lỗi');
        },
      });
    }
    if (rolesToRemoveFiltered.length > 0) {
      this.groupService.removeRolesToGroup(this.groupId, rolesToRemoveFiltered).subscribe({
        next: () => {
          this.isAddRoleToGroupComplete = true;
          this.navigateToGroupList();
        },
        error: () => {
          this.toastService.showError('Bỏ quyền truy cập thất bại', 'Lỗi');
        },
      });
    }
    if (rolesToAddFiltered.length === 0 && rolesToRemoveFiltered.length === 0) {
      this.isAddRoleToGroupComplete = true;
      this.navigateToGroupList();
    }
  }

  addMemberToGroup() {
    this.addUserData = this.userFormArray.value;
    const currentUserIds = this.userData.map((user) => user.id);
    const newUserIds = this.addUserData.map((user) => user.id);
    const usersToAdd = newUserIds.filter((id) => !currentUserIds.includes(id));
    const usersToRemove = currentUserIds.filter((id) => !newUserIds.includes(id));
    const usersToAddFilter: string[] = usersToAdd.filter(
      (id): id is string => typeof id === 'string',
    );
    const usersToRemoveFilter: string[] = usersToRemove.filter(
      (id): id is string => typeof id === 'string',
    );
    if (usersToAddFilter.length > 0) {
      this.groupService.addMembersToGroup(this.groupId, usersToAddFilter).subscribe({
        next: () => {
          this.isAddMemberComplete = true;
          this.navigateToGroupList();
        },
        error: () => {
          this.toastService.showError('Thêm thành viên thất bại', 'Lỗi');
        },
      });
    }
    if (usersToRemoveFilter.length > 0) {
      this.groupService.leaveMembersToGroup(this.groupId, usersToRemoveFilter).subscribe({
        next: () => {
          this.isAddMemberComplete = true;
          this.navigateToGroupList();
        },
        error: () => {
          this.toastService.showError('Xóa thành viên thất bại', 'Lỗi');
        },
      });
    }
    if (usersToAddFilter.length === 0 && usersToRemoveFilter.length === 0) {
      this.isAddMemberComplete = true;
      this.navigateToGroupList();
    }
  }

  grantMenuToGroup() {
    const selectedMenuIds = this.MenuForm.get('menuIds')?.value;
    this.menuSidebarService.grantMenuByGroup(selectedMenuIds, this.groupName).subscribe({
      next: () => {
        this.cdr.detectChanges();
      },
      error: () => {
        this.toastService.showError('Cấp quyền menu thất bại', 'Lỗi');
      },
    });
  }

  navigateToGroupList() {
    if (this.isUpdateInfoComplete && this.isAddMemberComplete && this.isAddRoleToGroupComplete) {
      this.toastService.showSuccess('Cập nhật thông tin nhóm thành công', 'Thành công');
      this.closeModal(true);
    }
  }

  saveData() {
    if (this.groupId) {
      this.updateGroupData();
      this.addMemberToGroup();
      this.addRoleToGroup();
      this.grantMenuToGroup();
      this.grantResourceToGroup();
    }
  }

  closeModal(ok: boolean) {
    this.grantResourceRoleStore.reset();
    this.dialogRef.close(ok);
  }

  grantResourceToGroup() {
    const resourceDto: ResourceDto[] = [];
    for (const item of this.resourceArray.controls) {
      const value = item.value;
      if (!this.resourceMap.has(value.key)) {
        this.resourceMap.set(value.key, []);
      }
      const resourceList = this.resourceMap.get(value.key);
      if (resourceList) {
        resourceList.push(value.value);
      }
    }

    for (const [resourceTypeCode, lstResourceMapping] of this.resourceMap) {
      resourceDto.push({
        resourceTypeCode,
        lstResourceMapping,
      });
    }
    this.resourceService
      .updateGroupResourceMapping(resourceDto, this.groupId)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: () => {
          this.cdr.detectChanges();
        },
        error: () => {
          this.toastService.showError('Lỗi tải dữ liệu', 'Lỗi');
          this.cdr.detectChanges();
        },
      });
  }
}
