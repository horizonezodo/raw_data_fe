import { filterOptionsDefault } from '@/constants/filter-option-default.constant';
import { TaskSearch } from '@/interfaces/dashboard-activity.interface';
import { DashboardActivityService } from '@/services/dashboard-activity.service';
import { CommonModule } from '@angular/common';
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
import { TitleFilterDateComponent } from '@epas/core';
import {
  ApexChart,
  ApexAxisChartSeries,
  ChartComponent,
  ApexDataLabels,
  ApexPlotOptions,
  ApexYAxis,
  ApexLegend,
  ApexGrid,
} from 'ng-apexcharts';

type ApexXAxis = {
  type?: 'category' | 'datetime' | 'numeric';
  categories?: any;
  labels?: {
    style?: {
      colors?: string | string[];
      fontSize?: string;
    };
  };
};

export type ChartOptions = {
  series: ApexAxisChartSeries;
  chart: ApexChart;
  dataLabels: ApexDataLabels;
  plotOptions: ApexPlotOptions;
  yaxis: ApexYAxis;
  xaxis: ApexXAxis;
  grid: ApexGrid;
  colors: string[];
  legend: ApexLegend;
};

@Component({
  selector: 'lib-task-state-chart',
  imports: [CommonModule, TitleFilterDateComponent, ChartComponent],
  templateUrl: './task-state-chart.component.html',
})
export class TaskStateChartComponent implements OnInit, OnChanges {
  @Input() orgCode!: string;

  title = 'So sánh số lượng công việc theo trạng thái';
  options = filterOptionsDefault;
  isLoading: boolean = false;
  filterDate: string = filterOptionsDefault[0].value;
  taskStatusData: number[] = [];

  @ViewChild('chart') chart!: ChartComponent;
  public chartOptions!: ChartOptions; // Đảm bảo chartOptions được khởi tạo đầy đủ

  private readonly daService = inject(DashboardActivityService);
  private readonly cdr = inject(ChangeDetectorRef);

  ngOnInit(): void {
    this.initChart();
  }

  initChart() {
    this.chartOptions = {
      series: [
        {
          name: 'Số lượng công việc',
          data: [0, 0, 0, 0],
        },
      ],
      chart: {
        height: 300,
        type: 'bar',
        events: {
          click: function (chart: any, w: any, e: any) {
            console.log(chart, w, e); // Xử lý sự kiện click
          },
        },
      },
      colors: ['#A9A9A9', '#FFA500', '#228B22', '#8B0000'], // Xám, Vàng đậm, Xanh lá đậm, Đỏ đậm
      plotOptions: {
        bar: {
          columnWidth: '45%',
          distributed: true,
        },
      },
      dataLabels: {
        enabled: false,
      },
      legend: {
        show: false,
      },
      grid: {
        show: false,
      },
      xaxis: {
        categories: ['Chưa thực hiện', 'Đang thực hiện', 'Hoàn thành', 'Quá hạn'],
        labels: {
          // style: {
          //   fontSize: '12px',
          // },
        },
      },
      yaxis: {
        title: {
          // text: "Số lượng",
        },
      },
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

    this.daService.getTaskStatus(params).subscribe({
      next: (data: any) => {
        this.isLoading = false;

        // Cập nhật dữ liệu
        this.taskStatusData = [data.notStarted, data.inProgress, data.completed, data.overdue];

        // Cập nhật series của biểu đồ
        this.chartOptions.series = [
          {
            data: this.taskStatusData,
          },
        ];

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
