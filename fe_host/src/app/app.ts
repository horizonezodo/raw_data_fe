// app.component.ts (App)
import { Component, inject, OnInit } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import { URL_WEBSOCKET } from '../constants';
import { SocketMessage } from '../models/socket.interface';
import { AuthService, ErrorsCustomService } from '../services';
import { WebsocketService } from '../services/websocket.service';
import { Subscription } from 'rxjs';
import { getLocalWithTTL } from '../utils';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  templateUrl: './app.html',
})
export class App implements OnInit {
  private readonly authService = inject(AuthService);
  private readonly wsService = inject(WebsocketService);
  private readonly router = inject(Router);
  private readonly ecs = inject(ErrorsCustomService);

  private wsSub?: Subscription;

  ngOnInit(): void {
    // Nếu F5 mà vẫn còn token ⇒ coi như đã login
    const token = this.authService.getAccessToken();
    if (token) {
      this.authService.isLoggedInSubject.next(true);
    }

    // Theo dõi trạng thái login
    this.authService.isLoggedInSubject.subscribe((loggedIn) => {
      if (loggedIn) {
        // Kiểm tra session setting từ localStorage
        const CACHE_KEY = 'layout_settings';
        const cachedData = getLocalWithTTL<Record<string, string>>(CACHE_KEY);
        const isSessionEnabled = cachedData?.['session'] === '1';

        if (isSessionEnabled) {
          this.startWsListener();
        } else {
          this.stopWsListener();
        }
      } else {
        this.stopWsListener();
      }
    });
  }

  private startWsListener() {
    // tránh nhân đôi
    this.stopWsListener();

    this.wsSub = this.wsService.connect(URL_WEBSOCKET).subscribe({
      next: (msg: SocketMessage) => {
        if (msg.type === 'LOGOUT') {
          this.ecs.openDialog({
            title: 'Thông báo',
            content: 'Tài khoản của bạn đã đăng nhập ở nơi khác. Phiên hiện tại đã bị đăng xuất.',
          });

          this.authService.clearTemporaryTokens();
          this.authService.isLoggedInSubject.next(false);
          this.router.navigate(['/auth/login']);

          this.wsService.close();
        }
      },
      error: (err) => console.error('[WS GLOBAL] error', err),
    });
  }

  private stopWsListener() {
    if (this.wsSub) {
      this.wsSub.unsubscribe();
      this.wsSub = undefined;
    }
    // Không bắt buộc close ở đây, nhưng thường khi loggedOut thì đóng WS luôn
    this.wsService.close();
  }
}
