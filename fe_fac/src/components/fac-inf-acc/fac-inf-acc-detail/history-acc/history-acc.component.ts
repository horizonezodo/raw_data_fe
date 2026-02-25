import { FacInfAccBalService } from '@/services/fac_inf_acc_bal.service';
import {
  ChangeDetectorRef,
  Component,
  DestroyRef,
  inject,
  Input,
  OnInit,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { ColumnsTbfeConfig, TbFeComponent, TbfeConfig, ToastService } from '@epas/core';
import { finalize } from 'rxjs';

@Component({
  selector: 'app-history-acc',
  imports: [TbFeComponent, FormsModule],
  templateUrl: './history-acc.component.html',
  styleUrl: './history-acc.component.scss',
})
export class HistoryAccComponent implements OnInit {
  @Input() accNo!: string;
  private readonly toastService = inject(ToastService);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly balService = inject(FacInfAccBalService);
  private readonly destroyRef = inject(DestroyRef);

  isLoading = signal(false);
  data = signal([]);
  totalElements = signal(0);
  pageSize = signal(10);
  pageNumber = signal(0);
  fromDate = signal('');
  toDate = signal('');

  tbConfig: TbfeConfig = {
    select: false,
    sort: true,
    paginator: true,
    downloadExcel: false,
    viewColumn: false,
    search: false,
    stt: true,
    emitOnSortChange: false,
    selectedOne: false,
    showHeader: true,
  };

  columns: ColumnsTbfeConfig[] = [
    { key: 'dataDate', label: 'Ngày dữ liệu', type: 'date', format: 'dd/MM/yyyy' },
    { key: 'accName', label: 'Dư đầu', type: 'number' },
    { key: 'totalDrAmt', label: 'PSN', type: 'number' },
    { key: 'totalCrAmt', label: 'PCN', type: 'number' },
    { key: 'closingBal', label: 'Dư cuối', type: 'number' },
  ];

  ngOnInit() {
    this.getHistory();
  }

  getHistory(): void {
    if (!this.accNo) return;

    const rawFrom = this.fromDate();
    const rawTo = this.toDate();
    if (rawFrom && rawTo) {
      if (rawFrom > rawTo) {
        this.toastService.showWarning('Từ ngày không được lớn hơn Đến ngày');
        return;
      }
    }

    const params = {
      accNo: this.accNo,
      fromDate: this.fromDate(),
      toDate: this.toDate(),
    };
    this.isLoading.set(true);
    this.balService
      .getHistory(params)
      .pipe(
        finalize(() => {
          this.isLoading.set(false);
          this.cdr.detectChanges();
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (res) => {
          const formattedData = (res || []).map((item: any) => ({
            ...item,
            accName: item.accName ?? 0,
            totalDrAmt: item.totalDrAmt ?? 0,
            totalCrAmt: item.totalCrAmt ?? 0,
            closingBal: item.closingBal ?? 0,
          }));
          this.data.set(formattedData);
        },
      });
  }

  private formatDate(date: Date): string {
    const year = date.getFullYear();
    const month = ('0' + (date.getMonth() + 1)).slice(-2);
    const day = ('0' + date.getDate()).slice(-2);
    return `${year}-${month}-${day}`;
  }
}
