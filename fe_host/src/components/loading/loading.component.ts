import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { Subscription, timer } from 'rxjs';

import { LoaderService } from '../../services';

@Component({
  selector: 'app-loading',
  templateUrl: './loading.component.html',
  styleUrl: './loading.component.scss',
})
export class LoadingComponent implements OnInit, OnDestroy {
  readonly LOADING_START_DELAY = 250; // delay 250ms mới bắt đầu loading

  countLoading = 0;
  loading = false;

  lstSubscription = new Subscription();
  private showTimerSub?: Subscription;

  loaderService = inject(LoaderService);

  ngOnInit() {
    this.lstSubscription.add(
      this.loaderService.countLoading.subscribe((value) => {
        this.countLoading = Math.max(0, this.countLoading + value);

        if (this.countLoading > 0) {
          this.showTimerSub ??= timer(this.LOADING_START_DELAY).subscribe(() => {
            if (this.countLoading > 0) {
              this.loading = true;
            }
          });
          return;
        }

        this.showTimerSub?.unsubscribe();
        this.showTimerSub = undefined;
        this.loading = false;
      }),
    );
  }

  ngOnDestroy(): void {
    this.lstSubscription.unsubscribe();
    this.showTimerSub?.unsubscribe();
  }
}
