import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CtgInfCreditInstComponent } from './CtgInfCreditInst.component';

describe('CtgInfCreditInstComponent', () => {
  let component: CtgInfCreditInstComponent;
  let fixture: ComponentFixture<CtgInfCreditInstComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CtgInfCreditInstComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(CtgInfCreditInstComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
