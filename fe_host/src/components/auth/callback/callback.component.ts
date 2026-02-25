  import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { AuthService, LoginFlowService } from '../../../services';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastService } from '@epas/core';
import { finalize } from 'rxjs/operators';

@Component({
  selector: 'app-callback',
  imports: [],
  templateUrl: './callback.component.html',
})
export class CallbackComponent implements OnInit {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly authService = inject(AuthService);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly toastService = inject(ToastService);
  private readonly loginFlow = inject(LoginFlowService);

  isLoading = false;

  ngOnInit(): void {
    this.route.queryParams.subscribe((params) => {
      const code = params['code'];
      if (code) {
        this.authService.exchangeCode(code).subscribe({
          next: () => {
            // Lấy username từ token (decode JWT)
            const username = this.authService.getUsernameFromToken();
            if (username) {
              this.handlePostAuth(username);
            }
          },
          error: () =>{this.router.navigate(['/auth/login'])},
        });
      }
    });
  }

  private handlePostAuth(username: string) {
    if (!username) {
      this.router.navigate(['/auth/login']);
      return;
    }
    this.isLoading = true;
    this.loginFlow
      .complete(username)
      .pipe(
        finalize(() => {
          this.isLoading = false;
          this.cdr.detectChanges();
        }),
      )
      .subscribe({
        next: (result) => {
          if (result === 'cancelled') {
            this.router.navigate(['/auth/login']);
          }
        },
        error: () => {
          this.toastService.showError('Không thể hoàn tất đăng nhập', 'Thất bại');
          this.router.navigate(['/auth/login']);
        },
      });
  }
}
