import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ManageParamBaseComponent } from './manage-param-base.component';

describe('ManageParamBaseComponent', () => {
  let component: ManageParamBaseComponent;
  let fixture: ComponentFixture<ManageParamBaseComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ManageParamBaseComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ManageParamBaseComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
