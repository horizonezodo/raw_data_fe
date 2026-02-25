import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ZnsTemplateDetailComponent } from './zns-template-detail.component';

describe('ZnsTemplateDetailComponent', () => {
  let component: ZnsTemplateDetailComponent;
  let fixture: ComponentFixture<ZnsTemplateDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ZnsTemplateDetailComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ZnsTemplateDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
