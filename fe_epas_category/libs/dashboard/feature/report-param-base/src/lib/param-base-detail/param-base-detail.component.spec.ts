import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ParamBaseDetailComponent } from './param-base-detail.component';

describe('ParamBaseDetailComponent', () => {
  let component: ParamBaseDetailComponent;
  let fixture: ComponentFixture<ParamBaseDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ParamBaseDetailComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ParamBaseDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
