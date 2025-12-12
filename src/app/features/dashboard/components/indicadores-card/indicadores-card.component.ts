import {
  Component,
  Input,
  OnDestroy,
  OnInit,
  OnChanges,
  SimpleChanges,
} from '@angular/core';
import * as Highcharts from 'highcharts';
import HighchartsMap from 'highcharts/modules/map';
import { HttpClient } from '@angular/common/http';
import { catchError, map } from 'rxjs/operators';
import { of } from 'rxjs';

@Component({
  selector: 'app-indicadores-cards',
  template: `
    <div class="map-container">
      <highcharts-chart
        [Highcharts]="Highcharts"
        [options]="chartOptions"
        [callbackFunction]="chartCallback"
        style="width: 100%; height: 600px; display: block;"
      ></highcharts-chart>
    </div>
  `,
  styleUrls: ['./indicadores-card.component.scss'],
})
export class IndicadoresCardsComponent implements OnInit, OnDestroy, OnChanges {
  @Input() data: { region: string; value: number; color?: string }[] = [];

  Highcharts: typeof Highcharts = Highcharts;
  chartOptions: Highcharts.Options = {};
  chartInstance!: Highcharts.Chart;

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.loadMapData();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['data']) {
      this.updateChartData();
    }
  }

  ngOnDestroy(): void {
    if (this.chartInstance) {
      this.chartInstance.destroy();
    }
  }

  private loadMapData(): void {
    const mapUrl =
      'https://code.highcharts.com/mapdata/countries/es/es-all.topo.json';

    this.http
      .get(mapUrl)
      .pipe(
        map((topoData: any) => {
          return this.processMapData(topoData);
        }),
        catchError((error) => {
          console.error('Error loading map data:', error);
          return of(this.createSimpleMap());
        })
      )
      .subscribe((options) => {
        this.chartOptions = options;
      });
  }

  private processMapData(topoData: any): Highcharts.Options {
    const mapData = Highcharts.geojson(topoData);

    const seriesData = mapData.map((feature: any) => {
      const regionName = feature.properties.name;
      const regionCode = feature.properties['hc-key'];
      const dataItem = this.data?.find(
        (d) => d.region === regionName || d.region === regionCode
      );

      return {
        'hc-key': regionCode,
        name: regionName,
        value: dataItem?.value || 0,
        color: dataItem?.color,
      };
    });

    return {
      chart: {
        map: topoData,
        backgroundColor: '#f8f9fa',
      },
      title: {
        text: 'Indicadores por Región - España',
      },
      subtitle: {
        text: 'Puntuación de calidad de vida',
      },
      mapNavigation: {
        enabled: true,
        buttonOptions: {
          verticalAlign: 'bottom',
        },
      },
      colorAxis: {
        min: 0,
        max: 100,
        stops: [
          [0, '#EFEFEF'],
          [0.5, '#F7D6D6'],
          [1, '#FF0000'],
        ],
      },
      tooltip: {
        headerFormat: '',
        pointFormat: '<b>{point.name}</b><br>Puntuación: <b>{point.value}</b>',
      },
      series: [
        {
          type: 'map',
          name: 'Regiones de España',
          data: seriesData,
          dataLabels: {
            enabled: true,
            format: '{point.name}',
          },
          cursor: 'pointer',
          events: {
            click: (event: any) => this.onRegionClick(event.point),
          },
        },
      ] as any, // Usamos 'as any' para evitar el error de tipo
      legend: {
        enabled: true,
        layout: 'vertical',
        align: 'right',
        verticalAlign: 'middle',
      },
      credits: {
        enabled: false,
      },
    };
  }

  private createSimpleMap(): Highcharts.Options {
    return {
      title: {
        text: 'Indicadores por Región - España',
      },
      series: [
        {
          type: 'map',
          mapData: [],
          name: 'Regiones',
          data: this.data.map((item) => ({
            name: item.region,
            value: item.value,
            color: item.color,
          })),
        },
      ],
    } as Highcharts.Options;
  }

  private updateChartData(): void {
    if (this.chartInstance && this.data) {
      const series = this.chartInstance.series[0];
      if (series) {
        series.setData(
          this.data.map((item) => ({
            name: item.region,
            value: item.value,
            color: item.color,
          }))
        );
      }
    }
  }

  private onRegionClick(point: any): void {
    console.log('Región clickeada:', point.name, 'Valor:', point.value);
  }

  chartCallback(chart: Highcharts.Chart): void {
    this.chartInstance = chart;
  }
}
