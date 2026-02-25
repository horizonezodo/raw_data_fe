import { filterOptionsDefault } from '@/constants/filter-option-default.constant';
import { TaskSearch } from '@/interfaces/dashboard-activity.interface';
import { DashboardActivityService } from '@/services/dashboard-activity.service';
import {
  ChangeDetectorRef,
  Component,
  inject,
  Input,
  OnChanges,
  OnInit,
  SimpleChanges,
  ViewChild,
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { TitleFilterDateComponent } from '@epas/core';
import {
  ApexNonAxisChartSeries,
  ApexResponsive,
  ApexChart,
  ApexLegend,
  ChartComponent,
} from 'ng-apexcharts';

export type ChartOptions = {
  series: ApexNonAxisChartSeries;
  chart: ApexChart;
  responsive: ApexResponsive[];
  labels: any;
  colors: string[];
  legend: ApexLegend;
};

@Component({
  selector: 'lib-task-percentage-chart',
  imports: [CommonModule, TitleFilterDateComponent, ChartComponent],
  templateUrl: './task-percentage-chart.component.html',
})
export class TaskPercentageChartComponent implements OnInit, OnChanges {
  @Input() orgCode!: string;

  title = 'Tỷ lệ phần trăm công việc';
  options = filterOptionsDefault;
  isLoading: boolean = false;
  filterDate: string = filterOptionsDefault[0].value;
  taskPercentData: number[] = [];

  @ViewChild('chart') chart!: ChartComponent;
  public chartOptions!: ChartOptions; // Không sử dụng Partial để đảm bảo các trường không bị undefined

  private readonly daService = inject(DashboardActivityService);
  private readonly cdr = inject(ChangeDetectorRef);

  ngOnInit(): void {
    this.initChart();
  }

  initChart() {
    this.chartOptions = {
      series: [0, 0, 0, 0],
      chart: {
        width: 480,
        type: 'pie',
      },
      labels: ['Chưa thực hiện (Trong hạn)', 'Đang thực hiện (Trong hạn)', 'Hoàn thành', 'Quá hạn'],
      colors: ['#A9A9A9', '#FFA500', '#228B22', '#8B0000'], // Xám, Vàng đậm, Xanh lá đậm, Đỏ đậm
      legend: {
        position: 'bottom',
      },
      responsive: [
        {
          breakpoint: 480,
          options: {
            chart: {
              width: 100,
            },
            legend: {
              position: 'bottom',
            },
          },
        },
      ],
    };
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['orgCode'] && !changes['orgCode'].firstChange) {
      this.loadTaskStatus();
    }
  }

  loadTaskStatus() {
    this.isLoading = true;

    const params: TaskSearch = {
      filterDate: this.filterDate,
      orgCode: this.orgCode,
    };

    this.daService.getTaskPercentage(params).subscribe({
      next: (data: any) => {
        this.isLoading = false;

        // Cập nhật dữ liệu
        this.taskPercentData = [data.notStarted, data.inProgress, data.completed, data.overdue];

        // Cập nhật series của biểu đồ
        this.chartOptions.series = this.taskPercentData;

        // Gọi updateOptions để áp dụng thay đổi
        if (this.chart) {
          this.chart.updateOptions(this.chartOptions);
        }

        this.cdr.detectChanges();
      },
      error: () => {
        this.isLoading = false;
      },
    });
  }

  onSelected(value: string) {
    this.filterDate = value;
    this.loadTaskStatus();
  }
}
