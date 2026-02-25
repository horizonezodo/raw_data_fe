import { Component, Input } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ServicePackageService } from 'mfe-zalo/data-access';

@Component({
  selector: 'lib-service-package-info',
  templateUrl: './service-package-info.component.html',
  styleUrls: ['./service-package-info.component.scss'],
})
export class ServicePackageInfoComponent {
  @Input() formData: FormGroup;
  @Input() listTThai: { name: string, value: string }[] = [];

  constructor(
    private servicePackageService: ServicePackageService,
  ) { }

  isComposing: boolean = false;

  onCompositionEnd(event: any) {
    this.isComposing = false;
    const control = this.formData.get('maGoiDvu');
    if (control) {
      const newValue = event.target.value.replace(/[^a-zA-Z0-9._-]/g, '');
      if (newValue !== event.target.value) {
        control.setValue(newValue, { emitEvent: false });
      }
    }
  }


}
