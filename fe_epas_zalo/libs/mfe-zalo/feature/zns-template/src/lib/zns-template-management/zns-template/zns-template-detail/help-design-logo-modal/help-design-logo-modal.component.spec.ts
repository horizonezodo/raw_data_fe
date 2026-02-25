import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HelpDesignLogoModalComponent } from './help-design-logo-modal.component';

describe('HelpDesignLogoModalComponent', () => {
  let component: HelpDesignLogoModalComponent;
  let fixture: ComponentFixture<HelpDesignLogoModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [HelpDesignLogoModalComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(HelpDesignLogoModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
