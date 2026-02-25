import { ChangeDetectorRef, Component, Input, OnInit } from '@angular/core';
import { AuthService, UserProfile } from 'admin/data-access';
import { Subscription } from 'rxjs';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Router } from '@angular/router';
import { TranslationService } from '../../../../../modules/i18n';
import { environment } from 'environment';

@Component({
  selector: 'app-navbar',
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.scss'],
})
export class NavbarComponent implements OnInit {
  @Input() appHeaderDefaulMenuDisplay: boolean;
  @Input() isRtl: boolean;

  itemClass: string = 'ms-1 ms-lg-3';
  btnClass: string =
    'btn btn-icon btn-custom btn-icon-muted btn-active-light btn-active-color-primary w-35px h-35px w-md-40px h-md-40px';
  userAvatarClass: string = 'symbol-35px symbol-md-40px';
  btnIconClass: string = 'fs-2 fs-md-1';
  // private authUrl = `${environment.urlKeycloak}/realms/${environment.realm}/protocol/openid-connect`;
  user!: UserProfile;
  constructor(
    private authService: AuthService,
    private router: Router,
    private http: HttpClient,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.getUserProfile();
  }

  logout() {
    this.authService.logout();
  }
  getUserProfile() {
    this.authService.getUserInfo().subscribe({
      next: (res) => {
        this.user = res;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error("Lỗi lấy thông tin user: ", err);
      }
    })

  }
}
