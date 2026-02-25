import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Resource, ResourceDto, ResourceType } from '@/interfaces/resource.interface';
import { ResourceService } from '@/services/resource.service';

type ResourceStateMap = Record<string, Resource[]>;
type LoadingStateMap = Record<string, boolean>;

export type EntityType = 'user' | 'group';

@Injectable({
  providedIn: 'root',
})
export class GrantResourceRoleStore {
  private readonly resourceService = inject(ResourceService);
  private readonly destroyRef = inject(DestroyRef);

  readonly resourceTypes = signal<ResourceType[]>([]);
  readonly resourceTypesLoading = signal(false);
  readonly totalResourceTypes = signal(0);
  readonly pageSize = signal(10);
  readonly currentPage = signal(0);
  readonly selectedResourceType = signal<ResourceType | null>(null);

  readonly resourcesState = signal<ResourceStateMap>({});
  readonly resourcesLoading = signal<LoadingStateMap>({});

  readonly entityType = signal<EntityType | null>(null);
  readonly entityId = signal<string | null>(null);

  readonly selectedResources = computed(() =>
    Object.values(this.resourcesState()).flatMap((list) => list.filter((item) => item.check)),
  );

  readonly payload = computed<ResourceDto[]>(() => {
    const state = this.resourcesState();
    return Object.keys(state)
      .map((resourceTypeCode) => ({
        resourceTypeCode,
        lstResourceMapping: state[resourceTypeCode].filter((item) => item.check),
      }))
      .filter((dto) => dto.lstResourceMapping.length > 0);
  });

  init(entityType: EntityType, entityId: string) {
    this.entityType.set(entityType);
    this.entityId.set(entityId);
  }

  loadResourceTypes(filter = '', page = 0, size = 10) {
    this.resourceTypesLoading.set(true);
    this.currentPage.set(page);
    this.pageSize.set(size);
    this.resourceService
      .getAllResourceTypes(filter, page, size)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (data: { content: ResourceType[]; totalElements: number }) => {
          const content = data?.content || [];
          this.resourceTypes.set(content);
          this.totalResourceTypes.set(data?.totalElements || 0);
          this.resourceTypesLoading.set(false);
        },
        error: () => {
          this.resourceTypesLoading.set(false);
        },
      });
  }

  selectResourceType(resourceType: ResourceType) {
    this.selectedResourceType.set(resourceType);
    const code = resourceType?.resourceTypeCode;
    if (!code) {
      return;
    }
    if (this.resourcesState()[code]) {
      return;
    }
    this.loadResourcesForType(resourceType);
  }

  loadResourcesForType(resourceType: ResourceType) {
    const code = resourceType?.resourceTypeCode;
    if (!code) {
      return;
    }
    const entityId = this.entityId();
    const entityType = this.entityType();
    if (!entityId || !entityType) {
      return;
    }
    this.setLoading(code, true);
    const resourceObservable =
      entityType === 'user'
        ? this.resourceService.getAllResource(resourceType.id, code, entityId)
        : this.resourceService.getAllGroupResource(resourceType.id, code, entityId);
    resourceObservable.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (res: Resource[]) => {
        this.resourcesState.update((state) => ({
          ...state,
          [code]: [...(res || [])],
        }));
        this.setLoading(code, false);
      },
      error: () => {
        this.setLoading(code, false);
      },
    });
  }

  upsertResources(resourceTypeCode: string, resources: Resource[]) {
    if (!resourceTypeCode) {
      return;
    }
    this.resourcesState.update((state) => {
      const current = state[resourceTypeCode] || [];
      if (this.isSameResourceList(current, resources)) {
        return state; // avoid unnecessary signal emission to prevent CD loops
      }
      return {
        ...state,
        [resourceTypeCode]: [...resources],
      };
    });
  }

  getResources(resourceTypeCode: string): Resource[] {
    return this.resourcesState()[resourceTypeCode] || [];
  }

  isResourcesLoading(resourceTypeCode: string): boolean {
    return !!this.resourcesLoading()[resourceTypeCode];
  }

  private setLoading(resourceTypeCode: string, loading: boolean) {
    this.resourcesLoading.update((state) => ({
      ...state,
      [resourceTypeCode]: loading,
    }));
  }

  private isSameResourceList(a: Resource[], b: Resource[]) {
    if (a === b) {
      return true;
    }
    if (a.length !== b.length) {
      return false;
    }
    for (let i = 0; i < a.length; i++) {
      const left = a[i];
      const right = b[i];
      if (
        left.resourceCode !== right.resourceCode ||
        left.check !== right.check ||
        left.resourceTypeCode !== right.resourceTypeCode
      ) {
        return false;
      }
    }
    return true;
  }

  reset() {
    this.resourceTypes.set([]);
    this.resourceTypesLoading.set(false);
    this.totalResourceTypes.set(0);
    this.pageSize.set(10);
    this.currentPage.set(0);
    this.selectedResourceType.set(null);
    this.resourcesState.set({});
    this.resourcesLoading.set({});
    this.entityType.set(null);
    this.entityId.set(null);
  }
}
