import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EconomicTypeComponent } from './economic-type.component';

describe('EconomicTypeComponent', () => {
  let component: EconomicTypeComponent;
  let fixture: ComponentFixture<EconomicTypeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [EconomicTypeComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(EconomicTypeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
