import { ChangeDetectorRef, Component, OnInit, ViewChild } from '@angular/core';
import { MatAccordion } from '@angular/material/expansion';
import { ExportExcelRequest, TemplateFileSearch, Users, UserService } from 'admin/data-access';
import { Action,Columns, OptionTable, SearchFilter, ToastService } from '@mfe/service-common';
import { Router } from '@angular/router';
import { MODAL_SIZE } from 'regex';
import { ConfirmDialogComponent } from 'confirm-dialog';
import { MatDialog } from '@angular/material/dialog';
import { FormUserComponent } from '../user-management/form-user/form-user.component';
import { MatPaginator } from '@angular/material/paginator';

@Component({
  selector: 'lib-list-user',
  templateUrl: './list-user.component.html',
  styleUrls: ['./list-user.component.scss'],
})
export class ListUserComponent implements OnInit{
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatAccordion) accordion: MatAccordion;
  isLoading = true;
  userData: Users[] = [];
  totalItems = 0;
  currentPage = 0;
  pageSize = 10;
  pageSizes = [5, 10, 20, 50];
  keySearch:string;
  searchFilter = new SearchFilter();
  options: OptionTable =
    {
      sort: true,
      paginator: true,
      selectAll: false,
      selectOne: false,
      add: true,
      download: true,
      deleteAll: false,
      search: true,
      action: [
        {
          icon: 'remove_red_eye',
          color: 'primary',
          onClick: (row: Users) => this.viewUser(row,Action.VIEW)
        },
        {
          icon: 'edit',
          color: 'primary',
          onClick: (row: Users) => this.viewUser(row,Action.ADD)
        },
        {
          icon: 'delete',
          color: 'warn',
          onClick: (row: Users) => this.openConfirmDelete(row)
        }
      ]
    };

  columns: Columns[] =

    [
      { name: 'username', label: 'Mã người dùng', type: 'link', onClick: (row: Users) => this.viewUser(row,Action.VIEW) },
      { name: 'lastName', label: 'Tên người dùng' },
      { name: 'email', label: 'Email' },
      { name: 'enabled', label: 'Trạng thái' },
     
    ];

    exportExcelRequest: ExportExcelRequest;


  constructor(
    private userService: UserService,
    private router: Router,
    private toastService: ToastService,
    private cdr: ChangeDetectorRef,
    private dialog: MatDialog) {
  }

  ngOnInit(): void {
    this.getData();
  }

  getData() {
    this.searchFilter.filter = "";
    this.searchFilter.pageable = {
      page: this.currentPage,
      size: this.pageSize
    };
    this.userService.search(this.searchFilter).subscribe({
      next: (res) => {
        this.userData = res.content;
        this.totalItems = res.totalElements;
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

  onSearchAll(filter:string){
    this.currentPage = 0;
    this.keySearch = filter;
    this.searchFilter.filter = filter;
        this.searchFilter.pageable = {
          page: this.currentPage,
          size: this.pageSize
        };
    this.userService.search(this.searchFilter).subscribe({
          next: (res) => {
            this.userData = res.content;
            this.isLoading = false;
            this.totalItems = res.totalElements;
            this.cdr.detectChanges();
          },
          error: () => {
            this.isLoading = false;
            this.cdr.detectChanges();
            this.toastService.showError('Lỗi lấy dữ liệu', 'Error');
          }
        });    
  }

  downloadExcel(event: boolean) {
    if (event) {
      console.log('Download Excel');
      const exportRequest: ExportExcelRequest = {
        labels: this.columns.map(col => ({
          key: col.name,
          value: col.label
        }))
      };
      

      const fileName = 'danh-sach-user';
      this.userService.downloadExcel(exportRequest, fileName).subscribe({
        next: (res: any) => {
          const blob = res.body as Blob;
          this.saveFile(blob, fileName.concat('.xlsx'));
        },
        error: (e: any) => {
          console.error(e);
          this.toastService.showError('Lỗi tải file', 'Errors');
        }
      });
    }
  }

  private saveFile(blob: Blob, fileName: string) {
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  }


  onPageChange(event: any) {
    this.currentPage = event.pageIndex;
    this.pageSize = event.pageSize;
    if(this.keySearch==='' || this.keySearch===undefined){
      this.getData();
    }else{
      this.onSearchAll(this.keySearch);
    }
  }

  async viewUser(row: Users, action?: string) {
    const currentUrl = this.router.url;
    const route = `${currentUrl}/${row.id}/${action}`;
    await this.router.navigate([route]);
  }

  onAdd() {
    const sizeModal = MODAL_SIZE.LARGE;
    const dialogRef = this.dialog.open(FormUserComponent, {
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

  openConfirmDelete(row: Users) {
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


  deleteData(row: Users) {
    if (row.id) {
      this.userService.delete(row.id)
        .subscribe({
          next: () => {
            this.getData();
            this.toastService.showSuccess('Xóa user thành công', 'Success');
          },
          error: () => {
            this.toastService.showError('Xóa user thất bại', 'Errors');
          }
        });
    }
  }

}
