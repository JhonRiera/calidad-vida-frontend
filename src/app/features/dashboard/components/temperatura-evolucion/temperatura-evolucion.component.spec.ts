import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TemperaturaEvolucionComponent } from './temperatura-evolucion.component';

describe('TemperaturaEvolucionComponent', () => {
  let component: TemperaturaEvolucionComponent;
  let fixture: ComponentFixture<TemperaturaEvolucionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [TemperaturaEvolucionComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(TemperaturaEvolucionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
