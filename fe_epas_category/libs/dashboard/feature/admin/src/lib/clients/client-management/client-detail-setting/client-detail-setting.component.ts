import {Component, Input, OnDestroy, OnInit} from '@angular/core';
import {FormBuilder, FormControl, FormGroup, Validators} from "@angular/forms";
import {ReplaySubject, takeUntil} from "rxjs";
import {Client, ClientsService} from "admin/data-access";
import {ToastService} from "@mfe/service-common";
import {Location} from "@angular/common";


@Component({
  selector: 'lib-client-detail-setting',
  templateUrl: './client-detail-setting.component.html',
  styleUrls: ['./client-detail-setting.component.scss'],
})
export class ClientDetailSettingComponent implements OnInit, OnDestroy {
  @Input() id: string;
  formGroup: FormGroup;
  clientData: Client;
  disable = false;
  private destroyed$: ReplaySubject<false> = new ReplaySubject(1);

  constructor(private fb: FormBuilder,
              private clientService: ClientsService,
              private toastService: ToastService,
              private location: Location
  ) {
  }

  ngOnInit() {
    this.getClient();
    this.initForm();
  }

  initForm() {
    this.formGroup = this.fb.group({
      protocol: ['OpenID Connect'],
      clientId: ['', [Validators.required, Validators.minLength(3)]],
      name: [''],
      description: [''],
      publicClient: [false],
      authorizationServicesEnabled: [false],
      standardFlowEnabled: [true],
      directAccessGrantsEnabled: [true],
      implicitFlowEnabled: [false],
      serviceAccountsEnabled: [false]
    });
    this.formGroup.get('protocol')?.disable();

  }

  get publicClientLabel(): string {
   return this.formGroup.get('publicClient')?.value ? 'Off' : 'On'
  }

  togglePublicClient(isChecked: boolean): void {
    if(!isChecked) {
      this.formGroup.get('serviceAccountsEnabled')?.setValue(false);
      this.formGroup.get('serviceAccountsEnabled')?.disable();
      this.formGroup.get('authorizationServicesEnabled')?.setValue(false);
      this.formGroup.get('authorizationServicesEnabled')?.disable();
    } else {
      this.formGroup.get('serviceAccountsEnabled')?.enable();

      this.formGroup.get('authorizationServicesEnabled')?.enable();
    }
    this.formGroup.get('publicClient')?.setValue(!isChecked);
  }

  get authorizationLabel(): string {
    return this.formGroup.get('authorizationServicesEnabled')?.value ? "On" : "Off";
  }


  toggleAuthorization(isChecked: boolean): void {
    if(!isChecked) {
      this.formGroup.get('serviceAccountsEnabled')?.enable();
    } else {
      this.formGroup.get('serviceAccountsEnabled')?.setValue(true);
      this.formGroup.get('serviceAccountsEnabled')?.disable();
    }
    this.formGroup.get('authorizationServicesEnabled')?.setValue(isChecked);
  }




  getControl(controlName: string): FormControl {
    return this.formGroup.get(controlName) as FormControl;
  }

  getClient() {
    if (this.id) {
      this.clientService.findOne(this.id).pipe(takeUntil(this.destroyed$)).subscribe({
        next: (res) => {
          this.clientData = res.data;
          this.clientService.changeIsClientSecret(res.data);
          this.formGroup.patchValue(this.clientData);
          if(this.clientData.publicClient) {
            this.formGroup.get('serviceAccountsEnabled')?.disable();
          }
        },
        error: (err) => {
          this.toastService.showError('Lỗi lấy dữ liệu client', 'Errors');
          console.error(err);
        }
      });
    }

  }

  onRefresh() {
    if (this.clientData) {
      this.formGroup.patchValue(this.clientData);
    }

  }

  onBack() {
    this.location.back();
  }

  saveData() {
    this.clientService.update(this.id, this.formGroup.getRawValue()).subscribe({
      next: () => {
        this.toastService.showSuccess('Cập nhật thành công', 'Success');
        this.getClient();
      },
      error: (err) => {
        this.toastService.showError('Cập nhật thất bại', 'Errors');
        console.error(err);
      }
    });

  }

  ngOnDestroy() {
    this.destroyed$.complete();
    this.destroyed$.unsubscribe();
  }
}
