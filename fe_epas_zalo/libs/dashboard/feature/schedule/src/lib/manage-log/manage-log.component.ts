import {ChangeDetectorRef, Component, OnInit, ViewChild} from '@angular/core';
import {MatAccordion} from "@angular/material/expansion";
import {DefinitionJob} from "../../../../../data-access/src/lib/models/schedule/definition-job.model";
import {Action, Columns, OptionTable, ToastService} from "@mfe/service-common";
import {SquartzJobService} from "admin/data-access";
import {MatDialog} from "@angular/material/dialog";
import {ScheduleLog} from "../../../../../data-access/src/lib/models/schedule/schedule-log.model";

@Component({
  selector: 'lib-manage-log',
  templateUrl: './manage-log.component.html',
  styleUrls: ['./manage-log.component.scss'],
})
export class ManageLogComponent implements OnInit{
  @ViewChild(MatAccordion) accordion: MatAccordion;
  isLoading = true;
  scheduleLogs: ScheduleLog[] = [];
  options: OptionTable =
    {
      sort: true,
      paginator: true,
      selectAll: false,
      selectOne: false,
      add: true,
      download: false,
      deleteAll: false,
      search: true
    };

  columns: Columns[] =
    [
      {name: 'jobName', label: 'Job Name'},
      {name: 'cronExpression', label: 'cronExpression'},
      {name: 'status', label: 'status'},
      {name: 'resultMessage', label: 'resultMessage'},
      {name: 'startedAt', label: 'startedAt', format: 'yyyy-MM-dd HH-mm-ss'},
      {name: 'finishedAt', label: 'finishedAt'},
    ];

  constructor(
    private squartzJobService: SquartzJobService,
    private toastService: ToastService,
    private cdr: ChangeDetectorRef,
    private dialog: MatDialog) {
  }

  ngOnInit(): void {
    this.getData();
  }

  getData() {
    this.squartzJobService.jobLog().subscribe({
      next: (res) => {
        this.scheduleLogs = res;
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.isLoading = false;
        this.cdr.detectChanges();
        this.toastService.showError('Lỗi lấy dữ liệu', 'Error');
      }
    });
  }
}
