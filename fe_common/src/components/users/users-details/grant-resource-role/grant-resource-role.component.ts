import {
  ChangeDetectorRef,
  Component,
  Input,
  OnChanges,
  OnDestroy,
  OnInit,
  SimpleChanges,
  computed,
  inject,
} from '@angular/core';
import { FormArray } from '@angular/forms';
import { MatDialogRef } from '@angular/material/dialog';
import { ReplaySubject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { UsersDetailsComponent } from '../users-details.component';
import { ResourceTypeComponent } from './resource-type/resource-type.component';
import { ResourceListComponent } from './resource-list/resource-list.component';
import { ToastService } from '@epas/core';
import { ResourceService } from '@/services/resource.service';
import { Resource, ResourceDto, ResourceType } from '@/interfaces/resource.interface';
import { GrantResourceRoleStore } from '@/stores/grant-resource-role.store';

@Component({
  selector: 'app-grant-resource-role',
  imports: [ResourceTypeComponent, ResourceListComponent],
  templateUrl: './grant-resource-role.component.html',
  styleUrls: ['./grant-resource-role.component.scss'],
})
export class GrantResourceRoleComponent implements OnDestroy, OnInit, OnChanges {
  private readonly toastService = inject(ToastService);
  private readonly resourceService = inject(ResourceService);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly dialogRef = inject(MatDialogRef<UsersDetailsComponent>);
  private readonly store = inject(GrantResourceRoleStore);

  @Input() resourceArray!: FormArray;
  @Input() userId!: string;
  @Input() isView = false;
  @Input() isEdit = false;
  @Input() isAdd = false;
  readonly subtitle = 'Thông tin loại tài nguyên';
  readonly pageSizes = [5, 10, 25, 100];
  private readonly destroyed$ = new ReplaySubject<boolean>(1);
  private previousUserId: string | null = null;

  readonly resourceTypes = this.store.resourceTypes;
  readonly resourceTypesLoading = this.store.resourceTypesLoading;
  readonly totalItems = this.store.totalResourceTypes;
  readonly selectedResourceType = this.store.selectedResourceType;
  readonly resourcesForSelectedType = computed(() => {
    const type = this.selectedResourceType();
    if (!type) {
      return [];
    }
    return this.store.getResources(type.resourceTypeCode);
  });
  readonly isResourcesLoading = computed(() => {
    const type = this.selectedResourceType();
    if (!type) {
      return false;
    }
    return this.store.isResourcesLoading(type.resourceTypeCode);
  });

  ngOnDestroy() {
    this.store.reset();
    this.destroyed$.complete();
    this.destroyed$.unsubscribe();
  }

  onChangeResources(resources: Resource[]) {
    const type = this.selectedResourceType();
    if (!type) {
      return;
    }
    this.store.upsertResources(type.resourceTypeCode, resources);
  }

  onRowClick(rowData: ResourceType) {
    this.store.selectResourceType(rowData);
  }

  onSearchResourceType(event: { searchTerm?: string }) {
    const keyword = event.searchTerm || '';
    this.store.loadResourceTypes(keyword);
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['userId'] && !changes['userId'].firstChange) {
      const previousUserId = changes['userId'].previousValue;
      const currentUserId = changes['userId'].currentValue;
      if (previousUserId !== currentUserId) {
        this.store.reset();
        if (currentUserId) {
          this.store.init('user', currentUserId);
        }
      }
    }
  }

  ngOnInit(): void {
    if (!this.resourceArray) {
      console.warn('resourceArray input is required');
    }

    if (this.userId) {
      this.store.init('user', this.userId);
      this.previousUserId = this.userId;
    }
    this.store.loadResourceTypes();
  }

  closeModal(ok: boolean) {
    this.store.reset();
    this.dialogRef.close(ok);
  }

  grantResourceToUser() {
    const resourceDto: ResourceDto[] = [];
    const payload = this.store.payload();
    for (const item of payload) {
      resourceDto.push(item);
    }
    this.resourceService
      .createResourceMapping(resourceDto, this.userId)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: () => {
          this.cdr.detectChanges();
        },
        error: () => {
          this.toastService.showError('Lỗi cấp quyền tài nguyên', 'Lỗi');
          this.cdr.detectChanges();
        },
      });
  }

  saveData() {
    this.grantResourceToUser();
  }
}
