import { ChangeDetectorRef, Component, inject, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import {
  TitleFlexComponent,
  FormFieldComponent,
  BtnComponent,
  TabItem,
  TabFlexComponent,
} from '@epas/core';
import { MatExpansionModule } from '@angular/material/expansion';
import { CommonModule } from '@angular/common';
import { ChangeLogComponent } from './change-log/change-log.component';

import { LogComponent } from './log/log.component';
import { LogSearchRequest } from '@/interfaces/log-search-request.interface';

@Component({
  standalone: true,
  selector: 'app-usage-log',
  imports: [
    TitleFlexComponent,
    MatExpansionModule,
    FormFieldComponent,
    BtnComponent,
    CommonModule,
    ReactiveFormsModule,
    ChangeLogComponent,
    LogComponent,
    TabFlexComponent,
  ],
  templateUrl: './usage-log.component.html',
  styleUrls: ['./usage-log.component.scss'],
})
export class UsageLogComponent implements OnInit {
  @ViewChild('childLog') childLog!: LogComponent;
  @ViewChild('childChangeLog') childChangeLog!: ChangeLogComponent;
  form!: FormGroup;
  title = 'Nhật ký sử dụng';
  subTitle = 'Danh sách nhật ký sử dụng';
  selectedTab = 0;
  logSeachReq: LogSearchRequest = {} as LogSearchRequest;

  tabs: TabItem[] = [
    { id: 0, label: 'Nhật ký người dùng' },
    { id: 1, label: 'Nhật ký thay đổi' },
  ];

  private readonly cdr = inject(ChangeDetectorRef);

  private readonly fb = inject(FormBuilder);

  ngOnInit() {
    this.initForm();
  }

  initForm() {
    this.form = this.fb.group({
      fromDate: [null],
      toDate: [null],
      browserInfo: [''],
      username: [''],
      clientIp: [''],
      tableName: [''],
    });
  }

  selectTab(index: number) {
    this.selectedTab = index;
    this.cdr.detectChanges();
  }

  onSearchAdvance() {
    this.logSeachReq = this.form.value;
    this.childLog.getData(this.logSeachReq);
  }

  onRefresh() {
    this.form.reset();
    this.logSeachReq = this.form.value;
  }

  handleTabChange(tabId: number) {
    this.selectedTab = tabId;
  }
}
