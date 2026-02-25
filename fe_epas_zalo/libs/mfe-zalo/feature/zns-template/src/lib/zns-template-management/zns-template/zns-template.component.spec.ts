import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ZnsTemplateComponent } from './zns-template.component';

describe('ZnsTemplateComponent', () => {
  let component: ZnsTemplateComponent;
  let fixture: ComponentFixture<ZnsTemplateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ZnsTemplateComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ZnsTemplateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
