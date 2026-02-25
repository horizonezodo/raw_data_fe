import { ChangeDetectorRef, Component, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { BtnComponent, TbFeComponent, TbfeConfig, TitleFlexComponent } from '@epas/core';
import { finalize } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { SelectTableDialogData } from '@/interfaces/ctg-cfg-acc-class.interface';

@Component({
  selector: 'app-history-acc',
  imports: [BtnComponent, TitleFlexComponent, TbFeComponent],
  templateUrl: './select_tab.component.html',
})
export class SelectTabComponent<T> implements OnInit {
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly destroyRef = inject(DestroyRef);
  private readonly dialogRef = inject(MatDialogRef<SelectTabComponent<T>>);
  private readonly dialogData = inject<SelectTableDialogData<T>>(MAT_DIALOG_DATA);

  title = signal(this.dialogData.title);
  columns = this.dialogData.columns;
  service = this.dialogData.service;

  data = signal<T[]>([]);
  isLoading = false;
  totalElements = signal(0);
  pageSize = signal(10);
  pageNumber = signal(0);

  tbConfig: TbfeConfig = {
    select: false,
    sort: true,
    paginator: true,
    downloadExcel: false,
    viewColumn: true,
    search: true,
    stt: true,
    emitOnSortChange: false,
    selectedOne: false,
    showHeader: true,
  };

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    this.isLoading = true;
    const params = {
      page: this.pageNumber(),
      size: this.pageSize(),
    };

    this.service
      .searchAll(params)
      .pipe(
        finalize(() => {
          this.isLoading = false;
          this.cdr.detectChanges();
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((res) => {
        this.data.set(res.data.content);
        this.totalElements.set(res.data.totalElements);
      });
  }

  onRowClick(row: any): void {
    this.dialogRef.close(row as T);
  }

  closeModal(ok: boolean): void {
    this.dialogRef.close(ok);
  }
}
