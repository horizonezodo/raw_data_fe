import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CtgCfgInterestRateComponent } from './ctg-cfg-interest-rate.component';

describe('CtgCfgInterestRateComponent', () => {
  let component: CtgCfgInterestRateComponent;
  let fixture: ComponentFixture<CtgCfgInterestRateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CtgCfgInterestRateComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(CtgCfgInterestRateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
