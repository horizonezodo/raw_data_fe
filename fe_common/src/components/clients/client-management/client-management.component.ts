import { Component, inject, Input, OnInit } from '@angular/core';

import { ClientDetailSettingComponent } from './client-detail-setting/client-detail-setting.component';
import { ClientSecretComponent } from './client-secret/client-secret.component';
import { ListRoleClientComponent } from './list-role-client/list-role-client.component';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { TabConfig, TabFlexComponent, TabItem, ToastService } from '@epas/core';
import { ClientsService } from '@/services/clients.service';

@Component({
  selector: 'app-client-management',
  templateUrl: './client-management.component.html',
  styleUrls: ['./client-management.component.scss'],
  imports: [
    TabFlexComponent,
    ClientDetailSettingComponent,
    ClientSecretComponent,
    ListRoleClientComponent,
    CommonModule,
  ],
})
export class ClientManagementComponent implements OnInit {
  @Input() id!: string;
  selectedTab = 0;
  title = 'Thông tin Client';
  secret = '';
  isServiceAccount!: boolean;

  tabs: TabItem[] = [
    { id: 0, label: 'Settings' },
    { id: 1, label: 'Credentials' },
    { id: 2, label: 'Role Mapping' },
  ];

  tabConfig: TabConfig = {};
  private readonly clientService = inject(ClientsService);
  private readonly toastService = inject(ToastService);
  private readonly route = inject(ActivatedRoute);

  ngOnInit(): void {
    if (!this.id) {
      const idFromUrl = this.route.snapshot.paramMap.get('id');
      if (idFromUrl) {
        this.id = idFromUrl;
      }
    }

    this.getClientSecret();
  }

  handleTabChange(tabId: number) {
    this.selectedTab = tabId;
  }

  getClientSecret() {
    this.clientService.currentClientSecret.subscribe({
      next: (res) => {
        if (res) {
          this.secret = res.secret;
          this.isServiceAccount = res.serviceAccountsEnabled;
        }
      },
      error: () => {
        this.toastService.showError('Lỗi lấy client secret', 'Lỗi');
      },
    });
  }

  // getClient() {
  //   if (this.id) {
  //     this.clientService.findOne(this.id).subscribe({
  //       next: (res) => {
  //         this.secret = res.data.secret;
  //       },
  //       error: () => {
  //         this.toastService.showError('Lỗi lấy dữ liệu client', 'Errors');
  //       }
  //     });
  //   }
}
