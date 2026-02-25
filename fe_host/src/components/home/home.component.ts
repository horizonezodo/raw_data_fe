import { Component, inject, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { SettingService } from '../../services/setting.service';
import { SETTING_CODE } from '../../constants';

@Component({
  selector: 'app-home',
  imports: [],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss',
})
export class HomeComponent implements OnInit {
  private readonly router = inject(Router);
  private readonly settingService = inject(SettingService);

  ngOnInit(): void {
    this.getLinkRedirect();
  }

  getLinkRedirect() {
    this.settingService.getSetting([SETTING_CODE.EPAS_HOME]).subscribe({
      next: (res) => {
        if (res.length > 0) {
          this.router.navigateByUrl(res[0].settingValue);
        }
      },
    });
  }
}
