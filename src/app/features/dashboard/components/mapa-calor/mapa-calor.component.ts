import { Component, Input, OnInit, OnDestroy } from '@angular/core';
import * as Highcharts from 'highcharts';

@Component({
  selector: 'app-mapa-calor',
  template: `
    <highcharts-chart
      [Highcharts]="Highcharts"
      [options]="chartOptions"
      style="width: 100%; height: 400px;"
    >
    </highcharts-chart>
  `,
})
export class MapaCalorComponent implements OnInit, OnDestroy {
  @Input() data: any;
  Highcharts: typeof Highcharts = Highcharts;
  chartOptions: Highcharts.Options = {};

  ngOnInit() {
    this.updateChart();
  }

  ngOnDestroy() {}

  private updateChart(): void {
    if (!this.data) return;

    this.chartOptions = {
      chart: {
        type: 'column',
        backgroundColor: 'transparent',
      },
      title: {
        text: 'Calidad de Vida por CCAA',
        style: {
          color: '#fff',
          fontSize: '16px',
          fontWeight: '500',
        },
      },
      xAxis: {
        categories: this.data.categories || [],
        labels: {
          style: {
            color: 'rgba(255, 255, 255, 0.8)',
            fontSize: '11px',
          },
          rotation: -45,
        },
      },
      yAxis: {
        title: {
          text: 'Puntuación (0-100)',
          style: {
            color: 'rgba(255, 255, 255, 0.8)',
          },
        },
        max: 100,
        labels: {
          style: {
            color: 'rgba(255, 255, 255, 0.7)',
          },
        },
      },
      colors: ['#3498db'],
      series: [
        {
          type: 'column',
          name: 'Calidad de Vida',
          data: this.data.series || [],
          dataLabels: {
            enabled: true,
            format: '{y}',
            color: '#fff',
            style: {
              textOutline: 'none',
              fontSize: '11px',
              fontWeight: '500',
            },
          },
          borderColor: 'rgba(255, 255, 255, 0.1)',
          borderWidth: 1,
          borderRadius: 4,
        },
      ],
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        borderColor: 'rgba(255, 255, 255, 0.2)',
        style: {
          color: '#fff',
        },
      },
      plotOptions: {
        column: {
          pointPadding: 0.1,
          groupPadding: 0.1,
        },
      },
      credits: {
        enabled: false,
      },
    };
  }
}
