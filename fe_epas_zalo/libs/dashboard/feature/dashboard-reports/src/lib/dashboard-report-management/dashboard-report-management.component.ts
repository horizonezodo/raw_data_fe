import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { DashboardReportService, ReportLeaf } from 'admin/data-access';
import { ToastService } from '@mfe/service-common';

@Component({
  selector: 'lib-dashboard-report-management',
  templateUrl: './dashboard-report-management.component.html',
  styleUrls: ['./dashboard-report-management.component.scss'],
})
export class DashboardReportManagementComponent implements OnInit {
  title = 'Dashboard';
  subtitle = 'Thông tin Dashboard';
  isSidebarOpen = true;

  menuTreeData: any[] = [];
  selectedReport!: ReportLeaf;

  constructor(
    private dashboardReportService: DashboardReportService,
    private cdr: ChangeDetectorRef,
    private toastService: ToastService
  ) {}

  toggleSidebar() {
    this.isSidebarOpen = !this.isSidebarOpen;
  }

  ngOnInit(): void {
    this.initData();
  }

  initData() {
    this.dashboardReportService.findAll().subscribe({
      next: (res) => {
        this.menuTreeData = res.data.map((item: any) => ({
          name: item.reportGroupName, // Tên của node cha
          expanded: false,
          children: item.reports.map((report: any) => ({
            name: report.reportCodeName, // Tên của node con
            reportCode: report.reportCode,
            reportGroupCode: report.reportGroupName,
            reportSource: report.reportSource,
            dataSourceType: report.dataSourceType,
          })),
        }));
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.toastService.showError('Lỗi khi lấy dữ liệu: ', 'Error');
        console.error('Error fetching menu data:', err);
      },
    });
  }

  viewChild(child: any) {
    console.log(child);
    this.selectedReport = child;
  }
}