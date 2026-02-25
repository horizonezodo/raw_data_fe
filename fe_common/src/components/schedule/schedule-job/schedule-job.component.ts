import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, DestroyRef, inject, OnInit, ViewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatDialog } from '@angular/material/dialog';
import { MatPaginator } from '@angular/material/paginator';
import { finalize } from 'rxjs';
import { ScheduleJobDetailComponent } from './schedule-job-detail/schedule-job-detail.component';
import {
  Action,
  ActionTbbeConfig,
  BtnComponent,
  ColumnsTbfeConfig,
  ConfirmDialogComponent,
  MODAL_SIZE,
  SearchChangedEvent,
  SearchFilter,
  TbFeComponent,
  TbfeConfig,
  TitleFlexComponent,
  ToastService,
} from '@epas/core';
import { SquartzJobService } from '@/services/schedule.service';
import { DefinitionJob } from '@/interfaces/definition-job.interface';

@Component({
  selector: 'app-schedule-job',
  imports: [TitleFlexComponent, CommonModule, BtnComponent, TbFeComponent],
  templateUrl: './schedule-job.component.html',
  styleUrl: './schedule-job.component.scss',
})
export class ScheduleJobComponent implements OnInit {
  @ViewChild(MatPaginator) paginator!: MatPaginator;

  private readonly squartzJobService = inject(SquartzJobService);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly dialog = inject(MatDialog);
  private readonly toastService = inject(ToastService);
  private readonly destroyRef = inject(DestroyRef);

  readonly title = 'Danh sách schedule';
  isLoading = true;
  data: DefinitionJob[] = [];
  pageSizes = [5, 10, 25, 100];
  pageSize = 10;
  totalElements = 0;
  currentPage = 0;
  searchFilter: SearchFilter = {
    filter: '',
    pageable: {
      page: this.currentPage,
      size: this.pageSize,
    },
  };

  tbConfig: TbfeConfig = {
    select: false,
    sort: true,
    paginator: true,
    downloadExcel: true,
    viewColumn: true,
    search: true,
    stt: true,
    emitOnSortChange: false,
    showHeader: true,
  };

  columns: ColumnsTbfeConfig[] = [
    { key: 'name', label: 'Name' },
    { key: 'cronExpression', label: 'Cron Expression' },
    { key: 'topic', label: 'Topic' },
    { key: 'status', label: 'Status' },
  ];

  readonly actions: ActionTbbeConfig[] = [
    {
      type: 'edit',
      onClick: (row: DefinitionJob) => this.openModal(row, Action.EDIT),
    },
    {
      type: 'delete',
      onClick: (row: DefinitionJob) => this.openConfirmDelete(row),
    },
    {
      type: 'custom',
      icon: 'stop',
      colorIcon: 'warn',
      onClick: (row: DefinitionJob) => this.toggleStatus(row),
    },
  ];

  ngOnInit(): void {
    this.getData();
  }

  private getData(): void {
    this.isLoading = true;
    this.squartzJobService
      .getAll(this.searchFilter)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => {
          this.isLoading = false;
          this.cdr.markForCheck();
        }),
      )
      .subscribe({
        next: (res) => {
          this.data = res?.content ?? [];
          this.totalElements = res?.totalElements ?? this.data.length;
        },
      });
  }

  openModal(data?: DefinitionJob, action?: string): void {
    const dialogRef = this.dialog.open(ScheduleJobDetailComponent, {
      data: { data, action },
      ...MODAL_SIZE.MEDIUM,
    });

    dialogRef
      .afterClosed()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((result) => {
        if (result) {
          this.getData();
        }
      });
  }

  openModalAdd(): void {
    this.openModal(undefined, Action.ADD);
  }

  openConfirmDelete(row: DefinitionJob) {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      ...MODAL_SIZE.XS,
    });
    dialogRef.afterClosed().subscribe({
      next: (res: boolean) => {
        if (res && row.id) {
          this.deleteItem(row.id); 
        }
      },
    });
  }

  deleteItem(id: number): void {
    this.squartzJobService.delete(id).subscribe({
      next: () => {
        this.toastService.showSuccess('Xóa thành công', 'Success');
        this.getData();
      },
    });
  }

  toggleStatus(row: DefinitionJob): void {
    if (!row.id) return;

    const nextIsActive = row.status !== 'ACTIVE';

    const call$ = nextIsActive
      ? this.squartzJobService.resumeJob(row.id) 
      : this.squartzJobService.stopJob(row.id);  

    call$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: () => {
        this.toastService.showSuccess(
          `${nextIsActive ? 'Kích hoạt' : 'Tạm dừng'} thành công`,
          'Success',
        );
        this.getData();
      },
    });
  }

  onSearchChanged(dataSearch: SearchChangedEvent): void {
    this.currentPage = dataSearch.paginator.pageIndex;
    this.pageSize = dataSearch.paginator.pageSize;
    this.searchFilter = {
      ...this.searchFilter,
      filter: dataSearch.searchTerm,
      pageable: {
        page: this.currentPage,
        size: this.pageSize,
      },
    };
    this.getData();
  }

  onView(row: DefinitionJob): void {
    this.openModal(row, Action.VIEW);
}
}
