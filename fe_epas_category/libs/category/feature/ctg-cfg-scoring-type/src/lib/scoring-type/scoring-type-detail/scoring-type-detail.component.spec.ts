import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ScoringTypeDetailComponent } from './scoring-type-detail.component';

describe('ScoringTypeDetailComponent', () => {
  let component: ScoringTypeDetailComponent;
  let fixture: ComponentFixture<ScoringTypeDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ScoringTypeDetailComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ScoringTypeDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
