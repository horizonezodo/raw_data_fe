import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EconomicTypeDetailComponent } from './economic-type-detail.component';

describe('EconomicTypeDetailComponent', () => {
  let component: EconomicTypeDetailComponent;
  let fixture: ComponentFixture<EconomicTypeDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [EconomicTypeDetailComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(EconomicTypeDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
