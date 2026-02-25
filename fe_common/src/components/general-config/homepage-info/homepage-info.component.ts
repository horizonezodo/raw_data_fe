import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  ColumnsTbbeConfig,
  SearchChangedEvent,
  TbBeComponent,
  TbbeConfig,
  ToastService,
} from '@epas/core';
import { ItemReportHomeDashboard, Setting } from '@/interfaces/setting.interface';
import { CommonItem } from '@/interfaces/common.interface';
import { CommonService } from '@/services/common.service';
import { SettingService } from '@/services/setting.service';
import { SETTING_CODE } from '@/constants/setting.constant';

@Component({
  selector: 'app-homepage-info',
  imports: [CommonModule, FormsModule, TbBeComponent],
  templateUrl: './homepage-info.component.html',
  styleUrls: ['./homepage-info.component.scss'],
})
export class HomepageInfoComponent implements OnInit {
  isSubmitting = false;
  dataTable: ItemReportHomeDashboard[] = [];
  isLoading = false;
  preSelectedField = 'active';
  pageIndex = 0;
  pageSize = 10;
  searchTerm = '';
  totalElements = 0;
  epasHomepageOptions: CommonItem[] = [];
  selectedOption!: CommonItem;
  isDashboard = false;
  rowSelected!: ItemReportHomeDashboard | null;

  tbConfig: TbbeConfig = {
    select: true,
    sort: true,
    paginator: true,
    downloadExcel: false,
    viewColumn: false,
    search: false,
    stt: false,
    emitOnSortChange: false,
    selectedOne: true,
    showHeader: false,
  };

  columns: ColumnsTbbeConfig[] = [
    { key: 'reportCode', label: 'Mã dashboard/URL', width: '300px' },
    { key: 'reportCodeName', label: 'Tên dashboard' },
    // { key: 'type', label: 'type' },
  ];

  private readonly commonService = inject(CommonService);
  private readonly settingService = inject(SettingService);
  private readonly toastService = inject(ToastService);
  private readonly cdr = inject(ChangeDetectorRef);

  ngOnInit(): void {
    this.loadDataEpasHomepageOptions();
    this.loadDataGrid();
  }

  loadDataEpasHomepageOptions() {
    this.commonService.getCommon('CM055').subscribe({
      next: (res: any) => {
        if (res.status === 200) {
          this.epasHomepageOptions = res.data;
          if (this.epasHomepageOptions.length > 0) {
            this.selectedOption = this.epasHomepageOptions[0];
            this.isDashboard = this.selectedOption.commonCode === 'CM055.001';
            this.tbConfig = {
              ...this.tbConfig,
              select: this.isDashboard,
            };
          }
          this.cdr.detectChanges();
        }
      },
      error: () => {
        this.toastService.showError('Không thể tải dữ liệu!', 'Thất bại');
      },
    });
  }

  loadDataGrid() {
    this.isLoading = true;
    const params = {
      page: this.pageIndex,
      size: this.pageSize,
    };
    this.settingService.getDashboardList(params).subscribe({
      next: (data) => {
        this.dataTable = data.content;
        this.totalElements = data.totalElements;
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.isLoading = false;
      },
    });
  }

  onSearchChanged(dataSearch: SearchChangedEvent): void {
    this.pageIndex = dataSearch.paginator.pageIndex;
    this.pageSize = dataSearch.paginator.pageSize;
    this.loadDataGrid();
  }

  clickSelect(row: ItemReportHomeDashboard[]) {
    this.rowSelected = row[0];
  }

  onChangeHomepage(option: CommonItem) {
    this.selectedOption = option;
    this.isDashboard = this.selectedOption.commonCode === 'CM055.001';
    this.tbConfig = {
      ...this.tbConfig,
      select: this.isDashboard,
    };
  }

  onSave(): void {
    if (!this.rowSelected && this.isDashboard) {
      this.toastService.showWarning(
        'Hãy tích chọn 1 dòng trong bảng dashboard mặc định',
        'Cảnh báo!',
      );
      return;
    }
    const data: Setting[] = [
      {
        settingCode: SETTING_CODE.EPAS_HOME,
        settingValue: this.selectedOption.commonValue! + '?reportCode=' + this.rowSelected?.reportCode,
        referenceCode: this.selectedOption.commonCode,
      },
      ...(this.rowSelected
        ? [
            {
              settingCode: SETTING_CODE.DASH_DEFAULT,
              settingValue: this.rowSelected.reportCode,
              ...(this.rowSelected.dataSourceType.slice(0, 4) === 'CM056'
                ? { referenceCode: this.selectedOption.commonCode }
                : {}),
            },
          ]
        : []),
    ];
    this.settingService.createOrUpdateSetting(data).subscribe({
      next: () => {
        console.log('data', data);
        this.cdr.detectChanges();
      },
      error: () => {
        this.toastService.showError('Cập nhật thất bại!', 'Thất bại');
      },
    });
  }
}
