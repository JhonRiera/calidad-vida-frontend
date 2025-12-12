import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MapaRegionesComponent } from './mapa-regiones.component';

describe('MapaRegionesComponent', () => {
  let component: MapaRegionesComponent;
  let fixture: ComponentFixture<MapaRegionesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [MapaRegionesComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(MapaRegionesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
