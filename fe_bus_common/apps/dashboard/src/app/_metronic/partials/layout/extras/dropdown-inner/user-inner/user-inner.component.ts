import {
  AfterViewInit,
  ChangeDetectorRef,
  Component,
  HostBinding,
  OnDestroy,
  OnInit,
} from '@angular/core';
import { Subscription } from 'rxjs';
import { AuthService, UserProfile } from 'admin/data-access';

@Component({
  selector: 'app-user-inner',
  templateUrl: './user-inner.component.html',
})
export class UserInnerComponent implements OnInit, OnDestroy, AfterViewInit {
  @HostBinding('class')
  class = `menu menu-sub menu-sub-dropdown menu-column menu-rounded menu-gray-600 menu-state-bg menu-state-primary fw-bold py-4 fs-6 w-275px`;
  @HostBinding('attr.data-kt-menu') dataKtMenu = 'true';
  user!: UserProfile;
  private unsubscribe: Subscription[] = [];

  constructor(
    private authService: AuthService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {}

  ngAfterViewInit() {
    this.getUserProfile();
  }

  getUserProfile() {
    this.authService.getUserInfo().subscribe({
      next: (res: UserProfile) => {
        this.user = res;
        this.cdr.detectChanges();
      },
      error: (err: any) => {
        console.error('Lỗi lấy thông tin user: ', err);
      },
    });
  }

  logout() {
    this.authService.logout();
  }

  ngOnDestroy() {
    this.unsubscribe.forEach((sb) => sb.unsubscribe());
  }
}
