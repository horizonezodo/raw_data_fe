import { ChangeDetectorRef, Component, EventEmitter, Input, OnChanges, Output, SimpleChanges, ViewChild } from '@angular/core';
import { OptionTable } from '@mfe/service-common';
import { InfUserDto } from 'data-access';
import { ColumnsTbfeConfig, TbfeConfig } from 'tb-fe';

@Component({
  selector: 'lib-user-belong-role',
  templateUrl: './user-belong-role.component.html',
  styleUrls: ['./user-belong-role.component.scss'],
})
export class UserBelongRoleComponent implements OnChanges {
  isLoading = false;
  readonly title = 'Danh sách user thuộc rule';
  pageSize: number = 10;
  totalItems: number = 0;
  currentPage: number = 0;
  pageSizes = [5, 10, 25, 100];
  dataTable: InfUserDto[] = [];
  selectedRows: InfUserDto[] = [];
  originnalData: InfUserDto[] = [];
  isClearSelected = false;
  @Input() isMoveLeft = false;
  @Input() inputUserDto: InfUserDto[] = [];
  @Input() isAssign: boolean = false;
  @Output() assignUsers: EventEmitter<any> = new EventEmitter();
  @Output() moveLeft: EventEmitter<any> = new EventEmitter();

  options: OptionTable = {
    sort: true,
    paginator: true,
    selectAll: true,
    selectOne: true,
    add: false,
    download: false,
    deleteAll: false,
    search: false,
  };
  tbConfig: TbfeConfig = {
    select: true,
    sort: true,
    paginator: true,
    downloadExcel: false,
    viewColumn: true,
    search: true,
    stt: true,
    emitOnSortChange: true,
    add: false,
    selectedOne: true,
    showHeader: false,
    showTotalRecord: false,
    }
  columns: ColumnsTbfeConfig[] = [
    {key: "username", label: "Mã người dùng"},
    {key: "lastName", label: "Tên người dùng"},
  ]

  constructor(private cd: ChangeDetectorRef) {
  }

  ngOnChanges(changes: SimpleChanges): void {
    if(changes['isMoveLeft'] && this.selectedRows.length > 0) {
      const selectedRows = this.selectedRows;
      const lstUserId = selectedRows?.map(item => item.id);
      if (lstUserId && lstUserId.length === 0) return;
      this.dataTable = this.dataTable.filter(user => !lstUserId.includes(user.id));

      this.originnalData = this.dataTable;
      this.selectedRows = [];
      this.isClearSelected = true;
      this.moveLeft.emit(selectedRows);
      this.isClearSelected = false;
      this.cd.detectChanges();
    }

    if (changes['inputUserDto']) {

        this.dataTable = this.dataTable.concat(this.inputUserDto);
        this.originnalData = [...this.dataTable];
        this.cd.detectChanges();

    }

    if (changes['isAssign']) {
      this.isClearSelected = true;
      this.assignUsers.emit(this.selectedRows);
    }
  }



  search(event: any): void {
    let filtered = this.originnalData;


  // 1. Lọc theo từ khóa
  if (event) {
    const keyword = event.target.value.toLowerCase();

    filtered = filtered.filter(item =>
      item.username.toLowerCase().includes(keyword)
      || item.lastName.toString().includes(keyword)
    );

  }

  // 3. Phân trang
  const start = this.currentPage * this.pageSize;
  const end = start + this.pageSize;

  this.dataTable = filtered.slice(start, end);
  this.cd.detectChanges();
  }

  selectedChange(event: InfUserDto[]) {
    this.selectedRows = event;
  }

}
