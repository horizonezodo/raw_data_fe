import {ChangeDetectorRef, Component, OnInit, ViewChild} from '@angular/core';
import {MatAccordion} from "@angular/material/expansion";
import {Client, ClientsService} from "admin/data-access";
import {Columns, OptionTable, ToastService} from "@mfe/service-common";
import {Router} from "@angular/router";
import {MatDialog} from "@angular/material/dialog";
import {MODAL_SIZE} from "regex";
import {ConfirmDialogComponent} from "confirm-dialog";
import {FormClientComponent} from "../client-management/form-client/form-client.component";

@Component({
  selector: 'lib-list-client',
  templateUrl: './list-client.component.html',
  styleUrls: ['./list-client.component.scss'],
})
export class ListClientComponent implements OnInit{
  @ViewChild(MatAccordion) accordion: MatAccordion;

  isLoading = true;
  clientData: Client[] = [];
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
          icon: 'delete',
          color: 'warn',
          onClick: (row: Client) => this.openConfirmDelete(row)
        }
      ]
    };

  columns: Columns[] =

    [
      { name: 'clientId', label: 'client ID', type: 'link', onClick: (row: Client) => this.clientView(row) },
      { name: 'name', label: 'Name' },
      { name: 'protocol', label: 'Type'},
      { name: 'description', label: 'Description'}
    ];


  constructor(
    private clientService: ClientsService,
    private router: Router,
    private toastService: ToastService,
    private cdr: ChangeDetectorRef,
    private dialog: MatDialog) {
  }

  ngOnInit(): void {
    this.getData();
  }

  getData() {
    this.clientService.findAll().subscribe({
      next: (res) => {
        this.clientData = res.data;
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

  async clientView(row: Client) {
    const currentUrl = this.router.url;
    const route = `${currentUrl}/${row.id}`;
    await this.router.navigate([route]);
  }

  onAdd() {
    const sizeModal = MODAL_SIZE.MEDIUM;
    const dialogRef = this.dialog.open(FormClientComponent, {
      width: sizeModal.width,
      height: sizeModal.height,
      minWidth: sizeModal.minWidth
    });
    dialogRef.afterClosed().subscribe({
      next: (res) => {
        if (res) {
          this.getData();
        }
      }
    });
  }

  openConfirmDelete(row: Client) {
    const sizeModal = MODAL_SIZE.XS;
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: sizeModal.width,
      height: sizeModal.height
    });
    dialogRef.afterClosed().subscribe({
      next: (res: any) => {
        if (res) {
          this.deleteData(row);
        }
      }
    });
  };


  deleteData(row: Client) {
    if (row.id) {
      this.clientService.delete(row.id)
        .subscribe({
          next: () => {
            this.getData();
            this.toastService.showSuccess('Xóa role thành công', 'Success');
          },
          error: () => {
            this.toastService.showError('Xóa role thất bại', 'Errors');
          }
        });
    }
  }
}
