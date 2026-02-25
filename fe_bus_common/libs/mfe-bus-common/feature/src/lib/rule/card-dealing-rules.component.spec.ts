import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CardDealingRulesComponent } from './card-dealing-rules.component';

describe('CardDealingRulesComponent', () => {
  let component: CardDealingRulesComponent;
  let fixture: ComponentFixture<CardDealingRulesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CardDealingRulesComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(CardDealingRulesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
