import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DefinitionJobComponent } from './definition-job.component';

describe('DefinitionJobComponent', () => {
  let component: DefinitionJobComponent;
  let fixture: ComponentFixture<DefinitionJobComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [DefinitionJobComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(DefinitionJobComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
