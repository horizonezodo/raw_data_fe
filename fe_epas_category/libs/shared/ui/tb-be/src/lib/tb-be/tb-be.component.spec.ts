import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TbBeComponent } from './tb-be.component';

describe('TbBeComponent', () => {
  let component: TbBeComponent;
  let fixture: ComponentFixture<TbBeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TbBeComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(TbBeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
