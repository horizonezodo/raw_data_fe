import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ScoringIndcGroupDetailComponent } from './scoring-indc-group-detail.component';

describe('ScoringIndcGroupDetailComponent', () => {
  let component: ScoringIndcGroupDetailComponent;
  let fixture: ComponentFixture<ScoringIndcGroupDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ScoringIndcGroupDetailComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ScoringIndcGroupDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
