import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ZnsTemplateAvailableComponent } from './zns-template-available.component';

describe('ZnsTemplateAvailableComponent', () => {
  let component: ZnsTemplateAvailableComponent;
  let fixture: ComponentFixture<ZnsTemplateAvailableComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ZnsTemplateAvailableComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ZnsTemplateAvailableComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
