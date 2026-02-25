import { ChangeDetectorRef, Component, inject, OnDestroy, OnInit } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { ReplaySubject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

import { CommonModule } from '@angular/common';
import { UserInfoComponent } from './user-info/user-info.component';
import { GroupsComponent } from './groups/groups.component';
import { RoleMappingComponent } from './role-mapping/role-mapping.component';
import { GrantResourceRoleComponent } from './grant-resource-role/grant-resource-role.component';
import { UserMenuComponent } from './user-menu/user-menu.component';
import { Action, BtnComponent, TabFlexComponent, TabItem, ToastService } from '@epas/core';
import { UserService } from '@/services/user.service';
import { MenuSidebarService } from '@/services/menu-sidebar.service';
import { ResourceService } from '@/services/resource.service';
import { User } from '@/interfaces/user.interface';
import { Role } from '@/interfaces/role.interface';
import { Group } from '@/interfaces/group.interface';
import { ComCfgMenuDTO } from '@/interfaces/menu-sidebar.model';
import { Resource, ResourceDto } from '@/interfaces/resource.interface';
import { GrantResourceRoleStore } from '@/stores/grant-resource-role.store';

@Component({
  selector: 'app-users-details',
  imports: [
    TabFlexComponent,
    ReactiveFormsModule,
    BtnComponent,
    CommonModule,
    UserInfoComponent,
    GroupsComponent,
    RoleMappingComponent,
    GrantResourceRoleComponent,
    UserMenuComponent,
  ],
  templateUrl: './users-details.component.html',
  styleUrl: './users-details.component.scss',
})
export class UsersDetailsComponent implements OnInit, OnDestroy {
  private readonly fb = inject(FormBuilder);
  private readonly userService = inject(UserService);
  private readonly toastService = inject(ToastService);
  private readonly menuSidebarService = inject(MenuSidebarService);
  private readonly resourceService = inject(ResourceService);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly dialogRef = inject(MatDialogRef<UsersDetailsComponent>);
  private readonly grantResourceRoleStore = inject(GrantResourceRoleStore);
  public props = inject(MAT_DIALOG_DATA) as {
    action?: string;
    data?: { id?: string };
  };

  isView = false;
  isAdd = false;
  isEdit = false;
  userId = '';
  action = '';

  selectedTab = 0;

  UserDetailForm!: FormGroup;
  MenuForm!: FormGroup;
  userFromArray = new FormArray<FormGroup>([]);
  roleFormArray = new FormArray<FormGroup>([]);
  GroupFormArray = new FormArray<FormGroup>([]);
  resourceArray = new FormArray<FormGroup>([]);
  resourceMap: Map<string, Resource[]> = new Map();
  userData!: User;
  roleData: Role[] = [];
  addRoleData: Role[] = [];
  groupData: Group[] = [];
  addGroupData: Group[] = [];
  comCfgMenuDTO: ComCfgMenuDTO[] = [];
  isUpdateInfoComplete = false;
  isJoinGroupComplete = false;
  isAddRoleToUserComplete = false;
  emailRegex = String.raw`^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$`;
  passwordRegex = '^[a-zA-Z0-9]+$';
  private readonly destroyed$ = new ReplaySubject<boolean>(1);
  tabs: TabItem[] = [
    { id: 0, label: 'Thông tin người dùng' },
    { id: 1, label: 'Nhóm người dùng' },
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
      this.userId = data.id;
    }
  }

  ngOnDestroy(): void {
    this.grantResourceRoleStore.reset();
    this.destroyed$.complete();
    this.destroyed$.unsubscribe();
  }

  initForm() {
    this.UserDetailForm = this.fb.group({
      username: ['', Validators.required],
      password: [
        '',
        [Validators.required, Validators.pattern(this.passwordRegex), Validators.minLength(4)],
      ],
      email: ['', Validators.pattern(this.emailRegex)],
      firstName: ['', [Validators.minLength(2)]],
      lastName: ['', [Validators.minLength(2)]],
      enabled: [true, [Validators.minLength(2)]],
    });

    this.MenuForm = this.fb.group({
      userId: [this.userId],
      menuIds: [[]],
    });
  }

  ngOnInit(): void {
    this.initForm();
    if (this.userId) {
      this.getUserData();
      this.getUserGroupData();
      this.getUserRoleData();
      this.loadMenuData();
    }
  }

  get headerTitle(): string {
    if (this.isAdd) return 'Thêm thông tin người dùng';
    if (this.isView) return 'Xem thông tin người dùng';
    if (this.isEdit) return 'Sửa thông tin người dùng';
    return '';
  }

  handleTabChange(tabId: number) {
    this.selectedTab = tabId;
  }

  getUserData() {
    if (this.userId) {
      this.userService
        .findOne(this.userId)
        .pipe(takeUntil(this.destroyed$))
        .subscribe({
          next: (res: { data: User }) => {
            this.userData = res.data;
            this.UserDetailForm.patchValue({
              username: this.userData.username,
              password: '',
              firstName: this.userData.firstName,
              lastName: this.userData.lastName,
              email: this.userData.email,
              enabled: this.userData.enabled ? 'true' : 'false',
            });
          },
          error: () => {
            this.toastService.showError('Lỗi lấy dữ liệu người dùng', 'Lỗi');
          },
        });
    }
  }

  getUserRoleData() {
    if (this.userId) {
      this.userService.listRolesByUser(this.userId).subscribe({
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

  getUserGroupData() {
    this.userService.listGroupsByUser(this.userId).subscribe({
      next: (res: { data: Group[] }) => {
        this.groupData = res.data;
        for (const dto of this.groupData) {
          this.GroupFormArray.push(this.fb.group(dto));
        }
        this.cdr.detectChanges();
      },
      error: () => {
        this.cdr.detectChanges();
        this.toastService.showError('Lỗi lấy dữ liệu nhóm người dùng', 'Lỗi');
      },
    });
  }

  loadMenuData() {
    this.menuSidebarService.getMenuByUserChecked(this.userId).subscribe({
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

  updateUserData() {
    this.userService
      .update(this.userId, this.UserDetailForm.getRawValue())
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: () => {
          this.isUpdateInfoComplete = true;
          this.navigateToGroupList();
        },
        error: () => {
          this.toastService.showError('Cập nhật thông tin người dùng thất bại', 'Lỗi');
        },
      });
  }

  createUser() {
    this.userService
      .create(this.UserDetailForm.getRawValue())
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: () => {
          this.isUpdateInfoComplete = true;
          this.toastService.showSuccess('Khởi tạo user thành công', 'Thành công');
          this.closeModal(true);
        },
        error: () => {
          this.toastService.showError('Khởi tạo người dùng thất bại', 'Lỗi');
        },
      });
  }

  addRoleToUser() {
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

    if (rolesToAdd.length > 0) {
      this.userService.assignRealmRoles(this.userId, rolesToAdd).subscribe({
        next: () => {
          this.isAddRoleToUserComplete = true;
          this.navigateToGroupList();
        },
        error: () => {
          this.toastService.showError('Thêm quyền truy cập thất bại', 'Lỗi');
        },
      });
    }
    if (rolesToRemove.length > 0) {
      this.userService.unAssignRoles(this.userId, rolesToRemove).subscribe({
        next: () => {
          this.isAddRoleToUserComplete = true;
          this.navigateToGroupList();
        },
        error: () => {
          this.toastService.showError('Bỏ quyền truy cập thất bại', 'Lỗi');
        },
      });
    }
    if (rolesToAddFiltered.length === 0 && rolesToRemoveFiltered.length === 0) {
      this.isAddRoleToUserComplete = true;
      this.navigateToGroupList();
    }
  }

  JoinGroup() {
    this.addGroupData = this.GroupFormArray.value;
    const currentGroupNames = this.groupData.map((group) => group.id);
    const newGroupNames = this.addGroupData.map((group) => group.id);
    const groupsToAdd = newGroupNames.filter((id) => !currentGroupNames.includes(id));
    const groupsToRemove = currentGroupNames.filter((id) => !newGroupNames.includes(id));
    const groupsToAddFilter: string[] = groupsToAdd.filter(
      (id): id is string => typeof id === 'string',
    );
    const groupsToLeaveFilter: string[] = groupsToRemove.filter(
      (id): id is string => typeof id === 'string',
    );
    if (groupsToAddFilter.length > 0) {
      this.userService.joinGroup(this.userId, groupsToAddFilter).subscribe({
        next: () => {
          this.isJoinGroupComplete = true;
          this.navigateToGroupList();
        },
        error: () => {
          this.toastService.showError('Thêm vào nhóm thất bại', 'Lỗi');
        },
      });
    }
    if (groupsToLeaveFilter.length > 0) {
      this.userService.leaveGroup(this.userId, groupsToLeaveFilter).subscribe({
        next: () => {
          this.isJoinGroupComplete = true;
          this.navigateToGroupList();
        },
        error: () => {
          this.toastService.showError('Rời nhóm thất bại', 'Lỗi');
        },
      });
    }
    if (groupsToAddFilter.length === 0 && groupsToLeaveFilter.length === 0) {
      this.isJoinGroupComplete = true;
      this.navigateToGroupList();
    }
  }

  grantMenuToGroup() {
    const selectedMenuIds = this.MenuForm.get('menuIds')?.value;
    this.menuSidebarService.grantMenuByUser(selectedMenuIds, this.userId).subscribe({
      next: () => {
        this.cdr.detectChanges();
      },
      error: () => {
        this.toastService.showError('Cấp quyền menu thất bại', 'Lỗi');
      },
    });
  }

  navigateToGroupList() {
    if (this.isUpdateInfoComplete && this.isJoinGroupComplete && this.isAddRoleToUserComplete) {
      this.toastService.showSuccess('Cập nhật thông tin user thành công', 'Thành công');
      this.closeModal(true);
    }
  }

  saveData() {
    if (this.userId) {
      this.updateUserData();
      this.JoinGroup();
      this.addRoleToUser();
      this.grantMenuToGroup();
      this.grantResourceToUser();
    } else {
      this.createUser();
    }
  }

  closeModal(ok: boolean) {
    this.grantResourceRoleStore.reset();
    this.dialogRef.close(ok);
  }

  private getTodayStr(): string {
    const d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  grantResourceToUser() {
    this.resourceMap.clear();
    const resourceDto: ResourceDto[] = [];
    for (const item of this.resourceArray.controls) {
      const value = item.value;
      const resource: Resource = value.value;
      const effectiveDate = resource.effectiveDate || this.getTodayStr();
      const expiryDate = resource.expiryDate != null && String(resource.expiryDate).trim() !== '' ? resource.expiryDate : undefined;
      const normalized: Resource = {
        ...resource,
        effectiveDate,
        ...(expiryDate !== undefined && { expiryDate }),
      };
      if (!this.resourceMap.has(value.key)) {
        this.resourceMap.set(value.key, []);
      }
      const resourceList = this.resourceMap.get(value.key);
      if (resourceList) {
        resourceList.push(normalized);
      }
    }

    for (const [resourceTypeCode, lstResourceMapping] of this.resourceMap) {
      resourceDto.push({
        resourceTypeCode,
        lstResourceMapping,
      });
    }
    this.resourceService
      .createResourceMapping(resourceDto, this.userId)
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
