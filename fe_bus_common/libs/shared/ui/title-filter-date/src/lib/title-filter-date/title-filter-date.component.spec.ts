import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TitleFilterDateComponent } from './title-filter-date.component';

describe('TitleFilterDateComponent', () => {
  let component: TitleFilterDateComponent;
  let fixture: ComponentFixture<TitleFilterDateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TitleFilterDateComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(TitleFilterDateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
