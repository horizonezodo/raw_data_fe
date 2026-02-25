import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ScoringIndcGroupComponent } from './scoring-indc-group.component';

describe('ScoringIndcGroupComponent', () => {
  let component: ScoringIndcGroupComponent;
  let fixture: ComponentFixture<ScoringIndcGroupComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ScoringIndcGroupComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ScoringIndcGroupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
