import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ZnsImageComponent } from './zns-image.component';

describe('ZnsImageComponent', () => {
  let component: ZnsImageComponent;
  let fixture: ComponentFixture<ZnsImageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ZnsImageComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ZnsImageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
