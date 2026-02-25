import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CtgCfgCollateralTypeComponent } from './ctg-cfg-collateral-type.component';

describe('CtgCfgCollateralTypeComponent', () => {
  let component: CtgCfgCollateralTypeComponent;
  let fixture: ComponentFixture<CtgCfgCollateralTypeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CtgCfgCollateralTypeComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(CtgCfgCollateralTypeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
