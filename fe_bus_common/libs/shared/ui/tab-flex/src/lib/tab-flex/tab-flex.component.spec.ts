import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TabFlexComponent } from './tab-flex.component';

describe('TabFlexComponent', () => {
  let component: TabFlexComponent;
  let fixture: ComponentFixture<TabFlexComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TabFlexComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(TabFlexComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
