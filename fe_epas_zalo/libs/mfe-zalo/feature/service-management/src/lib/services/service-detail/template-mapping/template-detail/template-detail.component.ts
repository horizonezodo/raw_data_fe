import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { Component, Inject, OnInit } from '@angular/core';
import { FormArray, FormBuilder, FormGroup } from '@angular/forms';
import { DataDialog, ToastService } from '@mfe/service-common';
import { ServiceService } from 'mfe-zalo/data-access';

interface DonVi {
  maDvi: string;
  tenDvi: string;
}

interface MauBieu {
  maMau: string;
  tenMau: string;
}

interface CTietMauBieu {
  maMau: string;
  tenDvi: string;
  logo: string;
}

@Component({
  selector: 'lib-template-detail',
  templateUrl: './template-detail.component.html',
  styleUrls: ['./template-detail.component.scss'],
})
export class TemplateDetailComponent implements OnInit {
  title = 'Mapping dịch vụ - mẫu biểu';
  formData: FormGroup;
  dataSelected: any;
  listDvi: DonVi[] = [];
  listZoaId: string[] = [];
  listMauBieu: MauBieu[] = [];

  dataCTietMauBieu: CTietMauBieu;
  maDviSelected: string;
  zoaIdSelected: string;
  mauBieuIdSelected: string;
  linkPreviewMau: string;

  constructor(
    private fb: FormBuilder,
    private dialogRef: MatDialogRef<TemplateDetailComponent>,
    private toastService: ToastService,
    private serviceService: ServiceService,
    @Inject(MAT_DIALOG_DATA) public country: DataDialog<any>
  ) {
    if (country.data) {
      this.formData = country.data.formData;
      this.dataSelected = country.data.dataSelected;
    }
  }

  ngOnInit(): void {
    this.loadListDvi();
  }

  loadListDvi() {
    this.serviceService.getListDVi().subscribe({
      next: (res) => {
        this.listDvi = res.data;
      },
      error: (err) => {
        console.log(err);
      },
    });
  }

  onSelectDvi() {
    this.listZoaId = [];
    this.listMauBieu = [];
    if (this.maDviSelected) {
      this.loadListZoaId(this.maDviSelected);
    }
  }

  loadListZoaId(maDvi: string) {
    this.serviceService.getListZoaId(maDvi).subscribe({
      next: (res) => {
        this.listZoaId = res.data;
      },
      error: (err) => {
        console.log(err);
      },
    });
  }

  onSelectZoa() {
    this.listMauBieu = [];
    if (this.zoaIdSelected) {
      this.loadListMauBieu(this.zoaIdSelected);
    }
  }

  loadListMauBieu(zoaId: string) {
    this.serviceService.getListMauBieu(zoaId).subscribe({
      next: (res) => {
        this.listMauBieu = res.data.filter((mauBieu: MauBieu) => {
          return !this.dataSelected.some((item: any) =>
            item.maDvi === this.maDviSelected &&
            item.zoaId === this.zoaIdSelected &&
            item.maMau === mauBieu.maMau
          );
        });
      },
      error: (err) => {
        console.log(err);
      },
    });
  }


  onSelectMau() {
    if (this.mauBieuIdSelected) {
      this.loadPreviewMau(this.mauBieuIdSelected)
    }
  }

  loadPreviewMau(maMau: string) {
    this.serviceService.getPreviewMau(maMau).subscribe({
      next: (res: any) => {
        console.log("res", res);
        if (res.status === 200) {
          this.linkPreviewMau = res.data;
          console.log("link", this.linkPreviewMau);
        }
      },
      error: (err) => {
        console.log(err);
      },
    });
  }

  onSave() {
    const formArray = this.formData.get('tempDtos') as FormArray;
    const data = {
      maDvi: this.maDviSelected,
      tenDvi: this.listDvi.find((dvi) => dvi.maDvi === this.maDviSelected)?.tenDvi,
      zoaId: this.zoaIdSelected,
      maMau: this.mauBieuIdSelected,
      tenMau: this.listMauBieu.find((mau) => mau.maMau === this.mauBieuIdSelected)?.tenMau,
    }
    formArray.push(this.fb.group(data));
    this.onClose();
  }

  openLinkPreview() {
    window.open(this.linkPreviewMau, '_blank');
  }

  onClose() {
    this.dialogRef.close();
  }
}
