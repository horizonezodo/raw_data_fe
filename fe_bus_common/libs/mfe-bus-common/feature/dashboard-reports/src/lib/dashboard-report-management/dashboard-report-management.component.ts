import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { DashboardReport, DashboardReportService } from 'data-access';
import { ResponseData } from '@mfe/service-common';
import { ToastService } from '@mfe/service-common';

@Component({
  selector: 'lib-dashboard-report-management',
  templateUrl: './dashboard-report-management.component.html',
  styleUrls: ['./dashboard-report-management.component.scss'],
})
export class DashboardReportManagementComponent implements OnInit {
  isSidebarOpen = true;
  title: string = 'Dashboard';
  subtitle: string = 'Thông tin dashboard';
  displayType: 'arrow' | 'checkbox' = 'arrow';

  menuTreeData: any[] = [];
  selectedReport!: DashboardReport;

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
        const menu = res.data.map((item: any) => ({
          name: item.reportGroupName,
          expanded: false,
          children: item.reports.map((report: any) => ({
            name: report.reportCodeName,
            reportCode: report.reportCode,
            reportGroupCode: report.reportGroupName,
            reportSource: report.reportSource,
            dataSourceType: report.dataSourceType,
          })),
        }));

        this.menuTreeData = menu;

        this.cdr.detectChanges();
      },
      error: (err) => {
        this.toastService.showError('Lỗi khi lấy dữ liệu: ', 'Error');
        console.error('Error fetching menu data:', err);
      },
    });
  }

  viewChild(child: any) {
    this.loadReport(child.reportCode);
  }

  loadReport(reportCode: string) {
    this.dashboardReportService.getByReportCode(reportCode).subscribe({
      next: (res: ResponseData<DashboardReport>) => {
        if (res.status === 200) {
          this.selectedReport = res.data;
          // this.subtitle = res.data.reportGroupName;
          this.cdr.detectChanges();
        }
      },
      error: (err) => {
        console.log(err);
      },
    });
  }

  // Tree methods
  handleNodeClick(node: any) {
    if (
      this.displayType === 'arrow' &&
      node.children &&
      node.children.length > 0
    ) {
      node.expanded = !node.expanded;
    }
  }

  hasChildren(node: any): boolean {
    return Array.isArray(node.children) && node.children.length > 0;
  }

  toggleChildSelection(child: any, parent: any) {
    child.selected = !child.selected;
    // Cập nhật trạng thái selected của node cha dựa trên các node con
    const allSelected =
      parent.children?.every((child: any) => child.selected) || false;
    parent.selected = allSelected;
  }

  // Kiểm tra parent có active child không
  hasActiveChild(parent: any): boolean {
    return (
      parent.children?.some(
        (child: any) => this.selectedReport?.reportCode === child.reportCode
      ) || false
    );
  }
}
