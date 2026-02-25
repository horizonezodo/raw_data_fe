import {Component, Input, OnDestroy, OnInit} from '@angular/core';
import {FormBuilder, FormControl, FormGroup, Validators} from "@angular/forms";
import {ReplaySubject, takeUntil} from "rxjs";
import {Client, ClientsService} from "admin/data-access";
import {ToastService} from "@mfe/service-common";
import {MatDialogRef} from "@angular/material/dialog";
import {FormClientComponent} from "../form-client.component";

@Component({
  selector: 'lib-general-setting',
  templateUrl: './general-setting.component.html',
  styleUrls: ['./general-setting.component.scss'],
})
export class GeneralSettingComponent implements OnInit, OnDestroy {
  @Input() id: string;
  formGroup: FormGroup;
  clientData: Client;
  disable = false;
  private destroyed$: ReplaySubject<false> = new ReplaySubject(1);

  constructor(private fb: FormBuilder,
              private clientService: ClientsService,
              private toastService: ToastService,
              private dialogRef: MatDialogRef<FormClientComponent>,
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
      description: ['']
    });
    this.formGroup.get('protocol')?.disable();
    if (this.clientData) {
      this.formGroup.patchValue(this.clientData);
    }
  }

  getControl(controlName: string): FormControl {
    return this.formGroup.get(controlName) as FormControl;
  }

  getClient() {
    if (this.id) {
      this.clientService.findOne(this.id).pipe(takeUntil(this.destroyed$)).subscribe({
        next: (res) => {
          this.clientData = res.data;
          this.formGroup.patchValue(this.clientData);
        },
        error: (err) => {
          this.toastService.showError('Lỗi lấy dữ liệu client', 'Errors');
          console.error(err);
        }
      });
    }

  }


  // saveData(data: ClientRq) {
  //   const data1 = this.formGroup.value;
  //   if (this.formGroup.invalid) {
  //     return;
  //   }
  //   this.clientService.create(data).pipe(takeUntil(this.destroyed$)).subscribe({
  //     next: () => {
  //       this.toastService.showSuccess('Thêm thành công', 'Success');
  //       this.closeModal();
  //     },
  //     error: (err) => {
  //       this.toastService.showError("Thêm thất bại", "Errors")
  //       console.error(err);
  //     }
  //   })
  // };

  saveData(): Client {

    return this.formGroup.value;
  }


  closeModal() {
    this.dialogRef.close(true);
  }


  ngOnDestroy() {
    this.destroyed$.complete();
    this.destroyed$.unsubscribe();
  }
}
