import {
  Component,
  Input,
  OnInit,
  AfterViewInit,
  OnDestroy,
  ElementRef,
  ViewChild,
  Inject,
  PLATFORM_ID,
  SimpleChanges,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import e from 'express';

declare var Highcharts: any;

@Component({
  selector: 'app-mapa-regiones',
  template: `
    <div class="map-container">
      <div *ngIf="loading" class="loading">
        <i class="pi pi-spin pi-spinner"></i> Cargando mapa...
      </div>
      <div #mapContainer style="width: 100%; height: 600px;"></div>
    </div>
  `,
  styleUrls: ['./mapa-regiones.component.scss'],
})
export class MapaRegionesComponent implements OnInit, AfterViewInit, OnDestroy {
  @Input() data: { region: string; value: number; color?: string }[] = [];
  @ViewChild('mapContainer', { static: true }) mapContainer!: ElementRef;

  loading: boolean = true;
  chart: any = null;
  isBrowser: boolean;

  constructor(
    @Inject(PLATFORM_ID) platformId: Object,
    private elementRef: ElementRef
  ) {
    this.isBrowser = isPlatformBrowser(platformId);
  }

  ngOnInit(): void {
    if (!this.isBrowser) {
      return;
    }

    if (!this.data || this.data.length === 0) {
      this.data = this.getDefaultData();
    }
  }

  ngAfterViewInit(): void {
    if (!this.isBrowser) {
      return;
    }

    setTimeout(() => {
      this.loadHighcharts();
    }, 100);
  }

  ngOnDestroy(): void {
    if (this.isBrowser && this.chart) {
      this.chart.destroy();
    }
  }

  private getDefaultData(): any[] {
    return [
      { region: 'Andalucía', value: 75, color: '#FF6B6B' },
      { region: 'Aragón', value: 81, color: '#4ECDC4' },
      { region: 'Asturias', value: 78, color: '#FFD166' },
      { region: 'Islas Baleares', value: 79, color: '#06D6A0' },
      { region: 'Canarias', value: 77, color: '#118AB2' },
      { region: 'Cantabria', value: 76, color: '#EF476F' },
      { region: 'Castilla-La Mancha', value: 74, color: '#073B4C' },
      { region: 'Castilla y León', value: 73, color: '#7209B7' },
      { region: 'Cataluña', value: 83, color: '#F3722C' },
      { region: 'Comunidad Valenciana', value: 78, color: '#90BE6D' },
      { region: 'Extremadura', value: 72, color: '#F9C74F' },
      { region: 'Galicia', value: 77, color: '#43AA8B' },
      { region: 'Madrid', value: 92, color: '#577590' },
      { region: 'Murcia', value: 75, color: '#F8961E' },
      { region: 'Navarra', value: 85, color: '#277DA1' },
      { region: 'País Vasco', value: 88, color: '#F94144' },
      { region: 'La Rioja', value: 80, color: '#90BE6D' },
      { region: 'Ceuta', value: 65, color: '#4A4E69' },
      { region: 'Melilla', value: 66, color: '#9A8C98' },
    ];
  }

  private loadHighcharts(): void {
    if (!this.isBrowser) {
      return;
    }

    if (typeof Highcharts !== 'undefined') {
      this.renderMap();
      return;
    }

    this.loading = true;

    if (document.querySelector('script[src*="highcharts.com"]')) {
      setTimeout(() => {
        this.renderMap();
        this.loading = false;
      }, 500);
      return;
    }

    const highchartsScript = document.createElement('script');
    highchartsScript.src = 'https://code.highcharts.com/highcharts.js';
    highchartsScript.onload = () => {
      const mapsScript = document.createElement('script');
      mapsScript.src = 'https://code.highcharts.com/maps/modules/map.js';
      mapsScript.onload = () => {
        // CAMBIA ESTO: Usa el mapa de comunidades autónomas en lugar de provincias
        const spainMapScript = document.createElement('script');
        spainMapScript.src =
          'https://code.highcharts.com/mapdata/countries/es/es-all-all.js';
        // O alternativamente: 'https://code.highcharts.com/mapdata/countries/es/es-all-com-all.js'

        spainMapScript.onload = () => {
          setTimeout(() => {
            this.renderMap();
            this.loading = false;
          }, 500);
        };

        spainMapScript.onerror = () => {
          console.error('Error cargando el mapa de España');
          // Fallback al mapa de provincias
          this.loadProvinceMap();
        };
        document.head.appendChild(spainMapScript);
      };
      mapsScript.onerror = () => {
        console.error('Error cargando módulo de mapas');
        this.loading = false;
        this.showError('Error cargando módulo de mapas');
      };
      document.head.appendChild(mapsScript);
    };
    highchartsScript.onerror = () => {
      console.error('Error cargando Highcharts');
      this.loading = false;
      this.showError('Error cargando Highcharts');
    };
    document.head.appendChild(highchartsScript);
  }

  private loadProvinceMap(): void {
    // Fallback al mapa de provincias
    const provinceMapScript = document.createElement('script');
    provinceMapScript.src =
      'https://code.highcharts.com/mapdata/countries/es/es-all.js';
    provinceMapScript.onload = () => {
      setTimeout(() => {
        this.renderMap();
        this.loading = false;
      }, 500);
    };
    provinceMapScript.onerror = () => {
      this.loading = false;
      this.showError('Error cargando cualquier mapa de España');
    };
    document.head.appendChild(provinceMapScript);
  }

  private renderMap(): void {
    if (
      !this.isBrowser ||
      !this.mapContainer ||
      !this.mapContainer.nativeElement
    ) {
      console.error('Contenedor del mapa no disponible');
      return;
    }

    try {
      const seriesData = this.prepareMapData();

      if (this.chart) {
        this.chart.destroy();
      }

      this.chart = Highcharts.mapChart(this.mapContainer.nativeElement, {
        chart: {
          map: 'countries/es/es-all',
          backgroundColor: '#121212',
          borderWidth: 0,
          style: {
            fontFamily:
              "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
          },
        },
        title: {
          text: 'Indicadores por Región - España',
          align: 'left',
          style: {
            color: '#FFFFFF',
            fontSize: '16px',
            fontWeight: '500',
            marginBottom: '20px',
          },
        },
        subtitle: {
          text: 'Calidad de vida por comunidad autónoma',
          align: 'left',
          style: {
            color: 'rgba(255, 255, 255, 0.7)',
            fontSize: '12px',
          },
        },
        mapNavigation: {
          enabled: true,
          enableDoubleClickZoomTo: true,
          enableMouseWheelZoom: true,
          buttonOptions: {
            verticalAlign: 'bottom',
            align: 'right',
            theme: {
              fill: 'rgba(0, 0, 0, 0.7)',
              stroke: 'rgba(255, 255, 255, 0.2)',
              'stroke-width': 1,
              style: {
                color: '#FFFFFF',
              },
              states: {
                hover: {
                  fill: 'rgba(0, 0, 0, 0.9)',
                  stroke: 'rgba(255, 255, 255, 0.3)',
                },
                select: {
                  fill: 'rgba(100, 149, 237, 0.8)',
                  stroke: 'rgba(255, 255, 255, 0.5)',
                },
              },
            },
          },
        },
        // ⚠️ SOLUCIÓN: Usar colorAxis solo como referencia visual
        colorAxis: {
          enabled: false,
        },
        tooltip: {
          backgroundColor: 'rgba(0, 0, 0, 0.85)',
          borderColor: 'rgba(255, 255, 255, 0.2)',
          borderRadius: 8,
          shadow: true,
          style: {
            color: '#FFFFFF',
            fontSize: '12px',
            padding: '12px',
          },
          headerFormat:
            '<span style="font-size: 13px; font-weight: 600">{point.name}</span><br/>',
          pointFormat: `
          <div style="margin-top: 8px;">
            <span style="color:{point.color}">●</span> 
            <b>Puntuación: {point.value}</b><br/>
            <span style="color: rgba(255, 255, 255, 0.8); font-size: 11px;">
              Salario: €{point.salario:,.0f}<br/>
              Coste: €{point.coste:,.0f}<br/>
              Temperatura: {point.temperatura:.1f}°C
            </span>
          </div>
        `,
          useHTML: true,
        },
        series: [
          {
            type: 'map',
            name: 'Calidad de Vida',
            data: seriesData,
            borderColor: 'rgba(255, 255, 255, 0.2)',
            borderWidth: 1,
            // ⚠️ IMPORTANTE: Configurar nullColor para regiones sin datos
            nullColor: 'rgba(255, 255, 255, 0.1)',

            // ⚠️ CLAVE: Esto permite que cada punto tenga su propio color
            colorByPoint: true,

            // ⚠️ CLAVE: Asegurarse de que los colores de los datos se usen
            colors: seriesData.map(
              (d) => d.color || this.getColorByValue(d.value)
            ),
            states: {
              hover: {
                color: '#3498db',
                borderColor: 'rgba(255, 255, 255, 0.5)',
                borderWidth: 2,
                brightness: 1.2, // Aumenta brillo al hover
              },
              select: {
                color: '#e74c3c',
              },
            },
            dataLabels: {
              enabled: true,
              format: '{point.name}',
              style: {
                color: 'rgba(255, 255, 255, 0.9)',
                fontWeight: 'normal',
                textOutline: '1px rgba(0, 0, 0, 0.8)',
                fontSize: '10px',
                fontFamily:
                  "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
              },
            },
            cursor: 'pointer',
            events: {
              click: (event: any) => this.onRegionClick(event.point),
            },
          },
        ],
        legend: {
          enabled: true,
          title: {
            text: 'Puntuación',
            style: {
              color: 'rgba(255, 255, 255, 0.8)',
              fontSize: '12px',
              fontWeight: '500',
            },
          },
          align: 'right',
          verticalAlign: 'middle',
          layout: 'vertical',
          floating: false,
          borderWidth: 0,
          backgroundColor: 'transparent',
          itemStyle: {
            color: 'rgba(255, 255, 255, 0.8)',
            fontSize: '12px',
          },
          itemHoverStyle: {
            color: '#FFFFFF',
          },
          itemHiddenStyle: {
            color: 'rgba(255, 255, 255, 0.3)',
          },
          symbolRadius: 4,
          symbolPadding: 8,
        },
        credits: {
          enabled: false,
        },
        exporting: {
          enabled: false,
        },
        plotOptions: {
          series: {
            animation: {
              duration: 1000,
            },
          },
        },
        responsive: {
          rules: [
            {
              condition: {
                maxWidth: 500,
              },
              chartOptions: {
                legend: {
                  layout: 'horizontal',
                  align: 'center',
                  verticalAlign: 'bottom',
                },
              },
            },
          ],
        },
      });
    } catch (error) {
      console.error('❌ Error al renderizar el mapa:', error);
      this.loading = false;
      this.showError();
    }
  }

  private prepareMapData(): any[] {
    if (this.data && this.data.length > 0) {
      const result: any[] = [];

      // Mapa de comunidades a provincias
      const comunidadToProvinces: { [key: string]: string[] } = {
        Andalucía: [
          'es-an',
          'es-al',
          'es-ca',
          'es-co',
          'es-gr',
          'es-h',
          'es-j',
          'es-ma',
          'es-se',
        ],
        Aragón: ['es-hu', 'es-te', 'es-z'],
        Asturias: ['es-o'],
        'Islas Baleares': ['es-pm'],
        Canarias: ['es-gc', 'es-tf'],
        Cantabria: ['es-s'],
        'Castilla-La Mancha': ['es-ab', 'es-cr', 'es-cu', 'es-gu', 'es-to'],
        'Castilla y León': [
          'es-av',
          'es-bu',
          'es-le',
          'es-p',
          'es-sa',
          'es-sg',
          'es-so',
          'es-va',
          'es-za',
        ],
        Cataluña: ['es-b', 'es-ge', 'es-l', 'es-t'],
        Ceuta: ['es-ce'],
        'Comunidad Valenciana': ['es-a', 'es-cs', 'es-v'],
        Extremadura: ['es-ba', 'es-cc'],
        Galicia: ['es-c', 'es-lu', 'es-or', 'es-po'],
        Madrid: ['es-m'],
        Melilla: ['es-ml'],
        Murcia: ['es-mu'],
        Navarra: ['es-na'],
        'País Vasco': ['es-bi', 'es-ss', 'es-vi'],
        'La Rioja': ['es-lo'],
      };

      this.data.forEach((item) => {
        const regionName = item.region;
        const provinces = comunidadToProvinces[regionName];
        const color = item.color || this.getColorByValue(item.value || 50);

        if (provinces && provinces.length > 0) {
          // Agregar todas las provincias de esta comunidad con el mismo color
          provinces.forEach((provinceCode) => {
            result.push({
              'hc-key': provinceCode,
              name: this.getProvinceNameByCode(provinceCode),
              value: item.value || 50,
              color: color,
              comunidad: regionName, // Guardar referencia a la comunidad
              ...(item as any),
            });
          });
        } else {
          // Fallback: usar el código directo
          const regionCode = this.getRegionCodeByName(regionName);
          result.push({
            'hc-key': regionCode,
            name: regionName,
            value: item.value || 50,
            color: color,
            ...(item as any),
          });
        }
      });

      return result;
    }

    return this.getDefaultHighchartsData();
  }

  private getProvinceNameByCode(code: string): string {
    const codeToName: { [key: string]: string } = {
      'es-an': 'Almería',
      'es-al': 'Almería',
      'es-ca': 'Cádiz',
      'es-co': 'Córdoba',
      'es-gr': 'Granada',
      'es-h': 'Huelva',
      'es-j': 'Jaén',
      'es-ma': 'Málaga',
      'es-se': 'Sevilla',
      'es-hu': 'Huesca',
      'es-te': 'Teruel',
      'es-z': 'Zaragoza',
      'es-o': 'Asturias',
      'es-pm': 'Baleares',
      'es-gc': 'Gran Canaria',
      'es-tf': 'Tenerife',
      'es-s': 'Cantabria',
      'es-ab': 'Albacete',
      'es-cr': 'Ciudad Real',
      'es-cu': 'Cuenca',
      'es-gu': 'Guadalajara',
      'es-to': 'Toledo',
      'es-av': 'Ávila',
      'es-bu': 'Burgos',
      'es-le': 'León',
      'es-p': 'Palencia',
      'es-sa': 'Salamanca',
      'es-sg': 'Segovia',
      'es-so': 'Soria',
      'es-va': 'Valladolid',
      'es-za': 'Zamora',
      'es-b': 'Barcelona',
      'es-ge': 'Gerona',
      'es-l': 'Lérida',
      'es-t': 'Tarragona',
      'es-ce': 'Ceuta',
      'es-a': 'Alicante',
      'es-cs': 'Castellón',
      'es-v': 'Valencia',
      'es-ba': 'Badajoz',
      'es-cc': 'Cáceres',
      'es-c': 'La Coruña',
      'es-lu': 'Lugo',
      'es-or': 'Orense',
      'es-po': 'Pontevedra',
      'es-m': 'Madrid',
      'es-ml': 'Melilla',
      'es-mu': 'Murcia',
      'es-na': 'Navarra',
      'es-bi': 'Vizcaya',
      'es-ss': 'Guipúzcoa',
      'es-vi': 'Álava',
      'es-lo': 'La Rioja',
    };

    return codeToName[code] || code;
  }

  private getRegionCodeByName(regionName: string): string {
    // Mapa de comunidades autónomas a sus provincias (hc-key)
    const comunidadToProvinces: { [key: string]: string[] } = {
      Andalucía: [
        'es-an',
        'es-al',
        'es-ca',
        'es-co',
        'es-gr',
        'es-h',
        'es-j',
        'es-ma',
        'es-se',
      ],
      Aragón: ['es-hu', 'es-te', 'es-z'],
      Asturias: ['es-o'],
      'Islas Baleares': ['es-pm'],
      Canarias: ['es-gc', 'es-tf'],
      Cantabria: ['es-s'],
      'Castilla-La Mancha': ['es-ab', 'es-cr', 'es-cu', 'es-gu', 'es-to'],
      'Castilla y León': [
        'es-av',
        'es-bu',
        'es-le',
        'es-p',
        'es-sa',
        'es-sg',
        'es-so',
        'es-va',
        'es-za',
      ],
      Cataluña: ['es-b', 'es-ge', 'es-l', 'es-t'],
      Ceuta: ['es-ce'],
      'Comunidad Valenciana': ['es-a', 'es-cs', 'es-v'],
      Extremadura: ['es-ba', 'es-cc'],
      Galicia: ['es-c', 'es-lu', 'es-or', 'es-po'],
      Madrid: ['es-m'],
      Melilla: ['es-ml'],
      Murcia: ['es-mu'],
      Navarra: ['es-na'],
      'País Vasco': ['es-bi', 'es-ss', 'es-vi'],
      'La Rioja': ['es-lo'],
    };

    // Para simplificar, tomamos la primera provincia como representativa
    // En una solución más avanzada, necesitarías colorear todas las provincias de la comunidad
    const provinces = comunidadToProvinces[regionName];

    if (provinces && provinces.length > 0) {
      return provinces[0]; // Devuelve la primera provincia como representante
    }

    // Fallback para nombres en mayúsculas
    const normalizedName =
      regionName.charAt(0).toUpperCase() + regionName.slice(1).toLowerCase();
    const normalizedProvinces = comunidadToProvinces[normalizedName];

    if (normalizedProvinces && normalizedProvinces.length > 0) {
      return normalizedProvinces[0];
    }

    // Si no se encuentra, intenta mapear directamente
    const directMapping: { [key: string]: string } = {
      Andalucía: 'es-an',
      Aragón: 'es-hu',
      Asturias: 'es-o',
      'Islas Baleares': 'es-pm',
      Canarias: 'es-gc',
      Cantabria: 'es-s',
      'Castilla-La Mancha': 'es-ab',
      'Castilla y León': 'es-av',
      Cataluña: 'es-b',
      Ceuta: 'es-ce',
      'Comunidad Valenciana': 'es-v',
      Extremadura: 'es-ba',
      Galicia: 'es-c',
      Madrid: 'es-m',
      Melilla: 'es-ml',
      Murcia: 'es-mu',
      Navarra: 'es-na',
      'País Vasco': 'es-vi',
      'La Rioja': 'es-lo',
    };

    return (
      directMapping[regionName] || regionName.toLowerCase().replace(/\s+/g, '-')
    );
  }

  private getColorByValue(value: number): string {
    // Escala de colores según el valor (0-100)
    if (value >= 90) return '#00ff88'; // Verde neón para valores altos
    if (value >= 80) return '#00f3ff'; // Cian
    if (value >= 70) return '#9d4edd'; // Púrpura
    if (value >= 60) return '#ff006e'; // Rosa neón
    if (value >= 50) return '#f3722c'; // Naranja
    if (value >= 40) return '#ffd166'; // Amarillo
    if (value >= 30) return '#ef476f'; // Rojo claro
    return '#ff4757'; // Rojo para valores bajos
  }

  private getDefaultHighchartsData(): any[] {
    return [
      { 'hc-key': 'es-an', name: 'Andalucía', value: 50, color: '#2c3e50' },
      { 'hc-key': 'es-ar', name: 'Aragón', value: 50, color: '#2c3e50' },
      { 'hc-key': 'es-as', name: 'Asturias', value: 50, color: '#2c3e50' },
      {
        'hc-key': 'es-ib',
        name: 'Islas Baleares',
        value: 50,
        color: '#2c3e50',
      },
      { 'hc-key': 'es-cn', name: 'Canarias', value: 50, color: '#2c3e50' },
      { 'hc-key': 'es-cb', name: 'Cantabria', value: 50, color: '#2c3e50' },
      {
        'hc-key': 'es-cm',
        name: 'Castilla-La Mancha',
        value: 50,
        color: '#2c3e50',
      },
      {
        'hc-key': 'es-cl',
        name: 'Castilla y León',
        value: 50,
        color: '#2c3e50',
      },
      { 'hc-key': 'es-ct', name: 'Cataluña', value: 50, color: '#2c3e50' },
      {
        'hc-key': 'es-vc',
        name: 'Comunidad Valenciana',
        value: 50,
        color: '#2c3e50',
      },
      { 'hc-key': 'es-ex', name: 'Extremadura', value: 50, color: '#2c3e50' },
      { 'hc-key': 'es-ga', name: 'Galicia', value: 50, color: '#2c3e50' },
      { 'hc-key': 'es-md', name: 'Madrid', value: 50, color: '#2c3e50' },
      { 'hc-key': 'es-mc', name: 'Murcia', value: 50, color: '#2c3e50' },
      { 'hc-key': 'es-na', name: 'Navarra', value: 50, color: '#2c3e50' },
      { 'hc-key': 'es-pv', name: 'País Vasco', value: 50, color: '#2c3e50' },
      { 'hc-key': 'es-ri', name: 'La Rioja', value: 50, color: '#2c3e50' },
      { 'hc-key': 'es-ce', name: 'Ceuta', value: 50, color: '#2c3e50' },
      { 'hc-key': 'es-ml', name: 'Melilla', value: 50, color: '#2c3e50' },
    ];
  }

  private getRegionNameByCode(code: string): string {
    const codeToName: { [key: string]: string } = {
      'es-an': 'Andalucía',
      'es-ar': 'Aragón',
      'es-as': 'Asturias',
      'es-ib': 'Islas Baleares',
      'es-cn': 'Canarias',
      'es-cb': 'Cantabria',
      'es-cm': 'Castilla-La Mancha',
      'es-cl': 'Castilla y León',
      'es-ct': 'Cataluña',
      'es-vc': 'Comunidad Valenciana',
      'es-ex': 'Extremadura',
      'es-ga': 'Galicia',
      'es-md': 'Madrid',
      'es-mc': 'Murcia',
      'es-na': 'Navarra',
      'es-pv': 'País Vasco',
      'es-ri': 'La Rioja',
      'es-ce': 'Ceuta',
      'es-ml': 'Melilla',
    };

    return codeToName[code] || code;
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['data'] && !changes['data'].firstChange) {
      if (this.isBrowser && this.chart) {
        this.updateMapWithNewData();
      } else if (this.isBrowser && !this.chart) {
        // Si no hay chart pero hay datos, renderizar de nuevo
        setTimeout(() => this.renderMap(), 100);
      }
    }
  }

  private updateMapWithNewData(): void {
    if (!this.chart || !this.isBrowser) return;

    const newData = this.prepareMapData();

    // Actualizar los datos de la serie
    this.chart.series[0].setData(newData, true, true, false);

    // También actualizar colores
    this.chart.series[0].update(
      {
        colors: newData.map((d) => d.color || this.getColorByValue(d.value)),
      },
      false
    );

    // Forzar redibujado completo
    this.chart.redraw();
  }
  private onRegionClick(point: any): void {
    if (!this.isBrowser) return;
    alert(`Región: ${point.name}\nPuntuación: ${point.value}`);
  }

  private showError(message?: string): void {
    if (!this.isBrowser || !this.mapContainer) return;

    const container = this.mapContainer.nativeElement;
    container.innerHTML = `
      <div style="
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        height: 100%;
        color: #ff6b6b;
        text-align: center;
        padding: 20px;
        background: #1a1a1a;
        border-radius: 8px;
        border: 1px solid rgba(255, 255, 255, 0.1);
      ">
        <i class="pi pi-exclamation-triangle" style="font-size: 48px; margin-bottom: 20px;"></i>
        <h3 style="color: #FFFFFF; margin-bottom: 10px;">
          Error al cargar el mapa
        </h3>
        <p style="color: rgba(255, 255, 255, 0.7); margin-bottom: 20px;">
          ${message || 'No se pudo cargar el mapa de regiones.'}
        </p>
        <button onclick="location.reload()" style="
          padding: 10px 20px;
          border-radius: 6px;
          border: none;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.3s ease;
        ">
          <i class="pi pi-refresh" style="margin-right: 8px;"></i>
          Recargar Página
        </button>
      </div>
    `;
  }
}
