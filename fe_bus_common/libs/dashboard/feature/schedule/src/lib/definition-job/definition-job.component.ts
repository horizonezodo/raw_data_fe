import {ChangeDetectorRef, Component, OnInit, ViewChild} from '@angular/core';
import {CommonModule} from "@angular/common";
import {CardFlexComponent} from "card-flex";
import {TableFlexComponent} from "table-flex";
import {MatAccordion} from "@angular/material/expansion";
import {SquartzJobService} from "admin/data-access";
import {Action, Columns, OptionTable, ToastService} from "@mfe/service-common";
import {MatDialog} from "@angular/material/dialog";
import {MODAL_SIZE} from "regex";
import {DetailJobComponent} from "../detail-job/detail-job.component";
import {DefinitionJob} from "../../../../../data-access/src/lib/models/schedule/definition-job.model";
import {ConfirmDialogComponent} from "confirm-dialog";

@Component({
  selector: 'lib-definition-job',
  standalone: true,
  imports: [CommonModule, CardFlexComponent, TableFlexComponent],
  templateUrl: './definition-job.component.html',
  styleUrls: ['./definition-job.component.scss'],
})
export class DefinitionJobComponent implements OnInit {
  @ViewChild(MatAccordion) accordion: MatAccordion;
  isLoading = true;
  definitionJobs: DefinitionJob[] = [];
  options: OptionTable =
    {
      sort: true,
      paginator: true,
      selectAll: false,
      selectOne: false,
      add: true,
      download: false,
      deleteAll: false,
      search: true,
      action: [
        {
          icon: 'edit',
          color: 'primary',
          onClick: (row: DefinitionJob) => this.onSave(row, Action.EDIT)
        },
        {
          icon: 'delete',
          color: 'warn',
          onClick: (row: DefinitionJob) => this.openConfirmDelete(row)
        },
        {
          icon: 'stop',
          color: 'warn',
          onClick: (row: DefinitionJob) => this.toggleStatus(row)
        },
      ]
    };

  columns: Columns[] =
    [
      {name: 'name', label: 'Name'},
      {name: 'cronExpression', label: 'cronExpression'},
      {name: 'topic', label: 'topic'},
      {name: 'status', label: 'status'},
      {name: 'createdAt', label: 'createdAt', format: 'yyyy-MM-dd HH:mm:ss'},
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
    this.squartzJobService.getAll().subscribe({
      next: (res) => {
        this.definitionJobs = res;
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

  onSave(data?: DefinitionJob, action?: string) {
    const sizeModal = MODAL_SIZE.MEDIUM;
    const dialogRef = this.dialog.open(DetailJobComponent, {
      data: {data, action: action },
      width: sizeModal.width,
      height: sizeModal.height
    });
    dialogRef.afterClosed().subscribe({
      next: (res) => {
        if (res) {
          this.getData();
        }
      }
    });
  }

  openConfirmDelete(data: DefinitionJob) {
    const sizeModal = MODAL_SIZE.XS;
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: sizeModal.width,
      height: sizeModal.height
    });
    dialogRef.afterClosed().subscribe({
      next: (res: any) => {
        if (res) {
          this.squartzJobService.delete(data.name).subscribe({
            next: () => {
              this.toastService.showSuccess('Xóa thành công', 'Success');
              this.getData();
            },
            error: () => {
              this.toastService.showError('Xóa thất bại', 'Error');
            }
          });
        }
      }
    });
  }

  toggleStatus(row: DefinitionJob) {
    row.status = row.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE' ;
    console.log(row.status);
    if (row.status === 'INACTIVE') {
      this.squartzJobService.stopJob(row.name).subscribe({
        next: () => {
          this.toastService.showSuccess('Stop thành công', 'Success');
          this.getData();
        },
        error: () => {
          this.toastService.showError('Stop thất bại', 'Error');
        }
      });
    } else if (row.status === 'ACTIVE') {
      this.squartzJobService.resumeJob(row.name).subscribe({
        next: () => {
          this.toastService.showSuccess('Resume thành công', 'Success');
          this.getData();
        },
        error: () => {
          this.toastService.showError('Resume thất bại', 'Error');
        }
      });
    }
  }

}
