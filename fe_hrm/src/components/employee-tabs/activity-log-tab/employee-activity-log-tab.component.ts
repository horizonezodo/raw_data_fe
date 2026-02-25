import { CommonModule } from '@angular/common';
import { MatExpansionModule } from '@angular/material/expansion';
import { Component, Input } from '@angular/core';

import { TbfeConfig, TbFeComponent, ColumnsTbfeConfig } from '@epas/core';

import {
  PositionLog,
  EducationLog,
  CommentLog,
  TaskLog,
  EmployeeMode,
} from '@/interfaces/employee-tabs.interface';

@Component({
  selector: 'app-employee-activity-log-tab',
  imports: [CommonModule, TbFeComponent, MatExpansionModule],
  templateUrl: './employee-activity-log-tab.component.html',
  styleUrl: './employee-activity-log-tab.component.scss',
  standalone: true,
})
export class EmployeeActivityLogTabComponent {
  @Input() viewMode: EmployeeMode = 'view';

  positionLog: PositionLog[] = [];
  educationLog: EducationLog[] = [];
  commentLog: CommentLog[] = [];
  taskLog: TaskLog[] = [];
  keywordSearch = '';
  pageSize = 10;
  currentPage = 0;
  totalItems = 0;
  isLoading = false;
  pageSizes = [5, 10, 25, 100];
  tbConfig: TbfeConfig = {
    sort: false,
    paginator: true,
    selectedOne: false,
    add: false,
    downloadExcel: false,
    search: false,
    viewColumn: false,
    showHeader: false,
  };

  columnsPositionLog: ColumnsTbfeConfig[] = [
    {
      key: 'taskDefineName',
      label: 'Tên tác vụ',
      type: 'text',
    },
    {
      key: 'taskStatus',
      label: 'Trạng thái',
      type: 'text',
    },
    {
      key: 'taskComments',
      label: 'Nội dung',
      type: 'text',
    },
    {
      key: 'modifiedBy',
      label: 'Mã người tạo nội dung',
      type: 'text',
    },
    {
      key: 'userName',
      label: 'Tên người tạo',
      type: 'text',
    },
    {
      key: 'positionName',
      label: 'Chức vụ người tạo',
      type: 'text',
    },
    {
      key: 'modifiedDate',
      label: 'Thời gian tạo',
      type: 'text',
    },
  ];
  columnsEducationLog: ColumnsTbfeConfig[] = [
    {
      key: 'taskDefineName',
      label: 'Tên tác vụ',
      type: 'text',
    },
    {
      key: 'businessStatus',
      label: 'Trạng thái',
      type: 'text',
    },
    {
      key: 'taskStartTime',
      label: 'Thời gian sinh tác vụ',
      type: 'text',
    },
    {
      key: 'acceptedDate',
      label: 'Thời gian tiếp nhận',
      type: 'text',
    },
    {
      key: 'taskUpdateTime',
      label: 'Thời gian hoàn thành',
      type: 'text',
    },
    {
      key: 'acceptedBy',
      label: 'Mã người thực hiện',
      type: 'text',
    },
    {
      key: 'employeeName',
      label: 'Tên người thực hiện',
      type: 'text',
    },
  ];
  columnsCommentLog: ColumnsTbfeConfig[] = [
    {
      key: 'taskDefineName',
      label: 'Tên tác vụ',
      type: 'text',
    },
    {
      key: 'taskStatus',
      label: 'Trạng thái',
      type: 'text',
    },
    {
      key: 'taskComments',
      label: 'Nội dung',
      type: 'text',
    },
    {
      key: 'modifiedBy',
      label: 'Mã người tạo nội dung',
      type: 'text',
    },
    {
      key: 'userName',
      label: 'Tên người tạo',
      type: 'text',
    },
    {
      key: 'positionName',
      label: 'Chức vụ người tạo',
      type: 'text',
    },
    {
      key: 'modifiedDate',
      label: 'Thời gian tạo',
      type: 'text',
    },
  ];
  columnsTaskLog: ColumnsTbfeConfig[] = [
    {
      key: 'taskDefineName',
      label: 'Tên tác vụ',
      type: 'text',
    },
    {
      key: 'businessStatus',
      label: 'Trạng thái',
      type: 'text',
    },
    {
      key: 'taskStartTime',
      label: 'Thời gian sinh tác vụ',
      type: 'text',
    },
    {
      key: 'acceptedDate',
      label: 'Thời gian tiếp nhận',
      type: 'text',
    },
    {
      key: 'taskUpdateTime',
      label: 'Thời gian hoàn thành',
      type: 'text',
    },
    {
      key: 'acceptedBy',
      label: 'Mã người thực hiện',
      type: 'text',
    },
    {
      key: 'employeeName',
      label: 'Tên người thực hiện',
      type: 'text',
    },
  ];
}

