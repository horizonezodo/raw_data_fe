import {Component, Input, OnInit} from '@angular/core';
import {ClientsService} from "admin/data-access";
import {ToastService} from "@mfe/service-common";

@Component({
  selector: 'lib-client-management',
  templateUrl: './client-management.component.html',
  styleUrls: ['./client-management.component.scss'],
})
export class ClientManagementComponent implements OnInit {
  @Input() id: string
  secret: string | null;
  isServiceAccount: boolean;

  constructor(private clientService: ClientsService,
              private toastService: ToastService) {
  }

  ngOnInit(): void {
    this.getClientSecret();
  }

  getClientSecret() {
    this.clientService.currentClientSecret.subscribe({
      next: (res) => {
        if (res) {
          this.secret = res.secret;
          this.isServiceAccount = res.serviceAccountsEnabled
        }
      },
      error: (e) => {
        this.toastService.showError('Lỗi lấy client secret', 'Errors');
        console.error(e);
      }
    })
  }

  // getClient() {
  //   if (this.id) {
  //     this.clientService.findOne(this.id).subscribe({
  //       next: (res) => {
  //         this.secret = res.data.secret;
  //       },
  //       error: (err) => {
  //         this.toastService.showError('Lỗi lấy dữ liệu client', 'Errors');
  //         console.error(err);
  //       }
  //     });
  //   }

}
