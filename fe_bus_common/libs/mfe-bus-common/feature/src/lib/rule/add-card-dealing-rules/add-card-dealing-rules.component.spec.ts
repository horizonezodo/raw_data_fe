import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AddCardDealingRulesComponent } from './add-card-dealing-rules.component';

describe('AddCardDealingRulesComponent', () => {
  let component: AddCardDealingRulesComponent;
  let fixture: ComponentFixture<AddCardDealingRulesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AddCardDealingRulesComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(AddCardDealingRulesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
