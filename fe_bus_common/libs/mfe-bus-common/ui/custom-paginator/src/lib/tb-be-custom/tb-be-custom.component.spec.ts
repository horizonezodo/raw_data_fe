import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TbBeCustomComponent } from './tb-be-custom.component';
describe('TbBeComponent', () => {
  let component: TbBeCustomComponent;
  let fixture: ComponentFixture<TbBeCustomComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TbBeCustomComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(TbBeCustomComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
