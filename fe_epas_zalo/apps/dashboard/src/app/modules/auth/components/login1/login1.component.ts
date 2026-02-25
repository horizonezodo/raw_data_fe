import { Component, OnInit } from '@angular/core';
import { KeycloakService } from '@mfe/service-common';


@Component({
  selector: 'app-login',
  templateUrl: './login1.component.html',
  styleUrls: ['./login1.component.scss'],
  standalone: true
})
export class Login1Component implements OnInit {

  constructor(private keycloakService: KeycloakService) {}

  async ngOnInit(): Promise<void> {
    await this.keycloakService.init();
    await this.keycloakService.login();
  }


}
