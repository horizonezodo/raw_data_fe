import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ZOAReturnComponent } from './ZOA-return.component';

describe('ZOAReturnComponent', () => {
  let component: ZOAReturnComponent;
  let fixture: ComponentFixture<ZOAReturnComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ZOAReturnComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ZOAReturnComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
