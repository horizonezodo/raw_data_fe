import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CtgInfCreditInstDetailComponent } from './CtgInfCreditInstDetail.component';

describe('CtgInfCreditInstDetailComponent', () => {
  let component: CtgInfCreditInstDetailComponent;
  let fixture: ComponentFixture<CtgInfCreditInstDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CtgInfCreditInstDetailComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(CtgInfCreditInstDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
