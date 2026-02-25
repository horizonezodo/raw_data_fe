import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ScoringTypeComponent } from './scoring-type.component';

describe('ScoringTypeComponent', () => {
  let component: ScoringTypeComponent;
  let fixture: ComponentFixture<ScoringTypeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ScoringTypeComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ScoringTypeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
