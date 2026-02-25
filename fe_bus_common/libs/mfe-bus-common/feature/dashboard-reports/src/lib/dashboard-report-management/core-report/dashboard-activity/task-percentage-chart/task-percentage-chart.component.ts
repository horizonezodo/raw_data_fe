import {
  ChangeDetectorRef,
  Component,
  Input,
  OnChanges,
  SimpleChanges,
  ViewChild,
} from '@angular/core';
import { ChartComponent } from 'ng-apexcharts';

import {
  ApexNonAxisChartSeries,
  ApexResponsive,
  ApexChart,
  ApexLegend,
} from 'ng-apexcharts';

export type ChartOptions = {
  series: ApexNonAxisChartSeries;
  chart: ApexChart;
  responsive: ApexResponsive[];
  labels: any;
  colors: string[];
  legend: ApexLegend;
};
import { filterOptionsDefault } from 'constants';
import { DashboardActivityService, TaskSearch } from 'data-access';

@Component({
  selector: 'lib-task-percentage-chart',
  templateUrl: './task-percentage-chart.component.html',
  styleUrls: ['./task-percentage-chart.component.scss'],
})
export class TaskPercentageChartComponent implements OnChanges {
  @Input() orgCode: string;

  title = 'Tỷ lệ phần trăm công việc';
  options = filterOptionsDefault;
  isLoading: boolean = false;
  filterDate: string = filterOptionsDefault[0].value;
  taskPercentData: number[];

  @ViewChild('chart') chart: ChartComponent;
  public chartOptions: ChartOptions; // Không sử dụng Partial để đảm bảo các trường không bị undefined

  constructor(
    private daService: DashboardActivityService,
    private cdr: ChangeDetectorRef
  ) {
    this.initChart();
  }

  initChart() {
    this.chartOptions = {
      series: [0, 0, 0, 0],
      chart: {
        width: 480,
        type: 'pie',
      },
      labels: [
        'Chưa thực hiện (Trong hạn)',
        'Đang thực hiện (Trong hạn)',
        'Hoàn thành',
        'Quá hạn',
      ],
      colors: ['#A9A9A9', '#FFA500', '#228B22', '#8B0000'], // Xám, Vàng đậm, Xanh lá đậm, Đỏ đậm
      legend: {
        position: 'bottom',
      },
      responsive: [
        {
          breakpoint: 480,
          options: {
            chart: {
              width: 200,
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
        this.taskPercentData = [
          data.notStarted,
          data.inProgress,
          data.completed,
          data.overdue,
        ];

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
