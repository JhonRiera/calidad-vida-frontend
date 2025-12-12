import {
  Component,
  Input,
  OnInit,
  OnDestroy,
  SimpleChanges,
  OnChanges,
} from '@angular/core';
import * as Highcharts from 'highcharts';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { ThemeService } from '../../../../core/services/theme.service';

@Component({
  selector: 'app-temperatura-evolucion',
  template: `
    <div class="chart-container">
      <highcharts-chart
        [Highcharts]="Highcharts"
        [options]="chartOptions"
        style="width: 100%; height: 320px; display: block;"
      >
      </highcharts-chart>
    </div>
  `,
  styles: [
    `
      .chart-container {
        width: 100%;
        height: 320px;
        position: relative;
      }

      ::ng-deep .highcharts-container {
        width: 100% !important;
        height: 100% !important;
      }

      ::ng-deep .highcharts-root {
        width: 100% !important;
        height: 100% !important;
      }
    `,
  ],
})
export class TemperaturaEvolucionComponent
  implements OnInit, OnDestroy, OnChanges
{
  @Input() data: any;
  Highcharts: typeof Highcharts = Highcharts;
  chartOptions: Highcharts.Options = {};

  private destroy$ = new Subject<void>();
  private currentTheme: 'light' | 'dark' = 'light';

  constructor(private themeService: ThemeService) {}

  ngOnInit() {
    // Suscribirse a cambios de tema
    this.themeService.currentTheme$
      .pipe(takeUntil(this.destroy$))
      .subscribe((theme) => {
        this.currentTheme = theme as 'light' | 'dark';
        this.updateChart();
      });

    // Crear configuración inicial
    this.updateChart();
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['data']) {
      this.updateChart();
    }
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private updateChart(): void {
    const isDarkTheme = this.currentTheme === 'dark';

    // Usar los datos que llegan del input
    const categories = this.data?.categories || [
      'Ene',
      'Feb',
      'Mar',
      'Abr',
      'May',
      'Jun',
      'Jul',
      'Ago',
      'Sep',
      'Oct',
      'Nov',
      'Dic',
    ];

    const seriesData = this.data?.series || [];

    // Colores para las series
    const colors = isDarkTheme
      ? [
          '#3498db',
          '#e74c3c',
          '#2ecc71',
          '#f39c12',
          '#9b59b6',
          '#1abc9c',
          '#e67e22',
          '#34495e',
        ]
      : [
          '#667eea',
          '#f093fb',
          '#4facfe',
          '#f6d365',
          '#a8edea',
          '#d299c2',
          '#ff6b6b',
          '#43e97b',
        ];

    this.chartOptions = {
      chart: {
        type: 'spline',
        backgroundColor: 'transparent',
        style: {
          fontFamily:
            "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
        },
        height: 320,
        spacing: [30, 15, 25, 15], // [top, right, bottom, left] - más espacio arriba para título
        animation: {
          duration: 500,
        },
      },
      title: {
        text:
          seriesData.length > 0
            ? 'Evolución de Temperaturas'
            : 'Sin datos de temperatura',
        align: 'left',
        margin: 20,
        style: {
          color: isDarkTheme ? '#fff' : '#2c3e50',
          fontSize: '16px', // Tamaño aumentado
          fontWeight: '600',
        },
        y: 10, // Posición vertical
      },
      subtitle: {
        text:
          seriesData.length > 0
            ? 'Temperatura media mensual por región'
            : 'Seleccione regiones para ver datos',
        align: 'left',
        style: {
          color: isDarkTheme ? 'rgba(255, 255, 255, 0.7)' : '#666',
          fontSize: '13px', // Tamaño aumentado
        },
        y: 30, // Posición más abajo
      },
      xAxis: {
        categories: categories,
        labels: {
          style: {
            color: isDarkTheme ? 'rgba(255, 255, 255, 0.8)' : '#666',
            fontSize: '12px', // Tamaño aumentado
            fontWeight: '500',
          },
          y: 20, // Bajar etiquetas un poco
          rotation: 0, // Sin rotación para mejor legibilidad
        },
        lineColor: isDarkTheme ? 'rgba(255, 255, 255, 0.15)' : '#ddd',
        tickColor: isDarkTheme ? 'rgba(255, 255, 255, 0.15)' : '#ddd',
        gridLineWidth: 1,
        gridLineColor: isDarkTheme ? 'rgba(255, 255, 255, 0.08)' : '#f0f0f0',
        tickLength: 8,
        tickWidth: 1,
        lineWidth: 1,
      },
      yAxis: {
        title: {
          text: 'Temperatura (°C)',
          style: {
            color: isDarkTheme ? 'rgba(255, 255, 255, 0.8)' : '#666',
            fontSize: '13px', // Tamaño aumentado
            fontWeight: '500',
          },
          margin: 15,
          y: -10,
        },
        labels: {
          style: {
            color: isDarkTheme ? 'rgba(255, 255, 255, 0.8)' : '#666',
            fontSize: '12px', // Tamaño aumentado
          },
          x: -5,
          formatter: function () {
            return this.value + '°';
          },
        },
        gridLineColor: isDarkTheme ? 'rgba(255, 255, 255, 0.08)' : '#f0f0f0',
        lineColor: isDarkTheme ? 'rgba(255, 255, 255, 0.15)' : '#ddd',
        tickLength: 8,
        tickWidth: 1,
        lineWidth: 1,
        min: 0,
        max: 35,
        tickInterval: 5,
      },
      plotOptions: {
        spline: {
          marker: {
            enabled: true,
            radius: 5, // Marcadores más grandes
            symbol: 'circle',
            lineWidth: 2,
            lineColor: '#fff',
            states: {
              hover: {
                enabled: true,
                radius: 7,
                lineWidth: 3,
              },
            },
          },
          lineWidth: 3, // Líneas más gruesas
          states: {
            hover: {
              lineWidth: 4,
              halo: {
                size: 8,
                opacity: 0.25,
              },
            },
          },
        },
        series: {
          cursor: 'pointer',
          point: {
            events: {
              mouseOver: function () {
                const point = this as any;
                point.graphic?.toFront();
              },
            },
          },
        },
      },
      series:
        seriesData.length > 0
          ? seriesData.map((serie: any, index: number) => {
              // Asegurar que haya datos
              const dataPoints =
                serie.data ||
                Array(12)
                  .fill(0)
                  .map(() => Math.random() * 10 + 15);

              return {
                name: serie.name || `Región ${index + 1}`,
                type: 'spline',
                data: dataPoints,
                color: colors[index % colors.length],
                marker: {
                  fillColor: colors[index % colors.length],
                  lineColor: '#fff',
                  symbol: 'circle',
                  radius: 5,
                },
                dashStyle: 'Solid',
                lineWidth: 3,
                states: {
                  hover: {
                    lineWidth: 4,
                  },
                },
              };
            })
          : [
              // Serie de ejemplo cuando no hay datos
              {
                name: 'Ejemplo Madrid',
                type: 'spline',
                data: [8, 10, 14, 16, 20, 25, 29, 28, 24, 18, 12, 9],
                color: isDarkTheme ? '#3498db' : '#667eea',
                marker: {
                  enabled: false,
                },
                dashStyle: 'Dash',
                lineWidth: 2,
                opacity: 0.5,
                showInLegend: false,
              },
              {
                name: 'Ejemplo Andalucía',
                type: 'spline',
                data: [12, 14, 17, 19, 23, 28, 32, 31, 27, 21, 16, 13],
                color: isDarkTheme ? '#e74c3c' : '#f093fb',
                marker: {
                  enabled: false,
                },
                dashStyle: 'Dash',
                lineWidth: 2,
                opacity: 0.5,
                showInLegend: false,
              },
            ],
      legend: {
        enabled: seriesData.length > 0,
        itemStyle: {
          color: isDarkTheme ? 'rgba(255, 255, 255, 0.8)' : '#666',
          fontSize: '12px', // Tamaño aumentado
          fontWeight: '500',
          textOverflow: 'ellipsis',
        },
        itemHoverStyle: {
          color: isDarkTheme ? '#fff' : '#333',
          fontWeight: '600',
        },
        itemHiddenStyle: {
          color: isDarkTheme ? 'rgba(255, 255, 255, 0.3)' : '#999',
        },
        symbolRadius: 5,
        symbolPadding: 8,
        verticalAlign: 'top',
        align: 'left',
        layout: 'horizontal',
        backgroundColor: 'transparent',
        borderWidth: 0,
        margin: 10,
        itemDistance: 20,
        padding: 5,
        y: seriesData.length > 0 ? 10 : -20,
        navigation: {
          activeColor: isDarkTheme ? '#3498db' : '#667eea',
          animation: true,
          arrowSize: 12,
        },
      },
      tooltip: {
        backgroundColor: isDarkTheme
          ? 'rgba(0, 0, 0, 0.9)'
          : 'rgba(255, 255, 255, 0.95)',
        borderColor: isDarkTheme ? 'rgba(255, 255, 255, 0.2)' : '#e0e0e0',
        borderRadius: 8,
        shadow: isDarkTheme,
        style: {
          color: isDarkTheme ? '#fff' : '#333',
          fontSize: '13px', // Tamaño aumentado
          padding: '12px',
          lineHeight: '1.4',
        },
        headerFormat:
          '<span style="font-size: 14px; font-weight: 600; margin-bottom: 5px; display: block;">{point.key}</span>',
        pointFormat:
          '<span style="color:{point.color}">●</span> <span style="font-weight: 500;">{series.name}:</span> <b style="font-size: 14px;">{point.y}°C</b>',
        shared: true,
        useHTML: true,

        hideDelay: 100,
      },
      credits: {
        enabled: false,
      },
      exporting: {
        enabled: false,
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
                itemDistance: 15,
                margin: 15,
              },
              xAxis: {
                labels: {
                  rotation: -45,
                },
              },
              subtitle: {
                text: '',
              },
            },
          },
          {
            condition: {
              maxWidth: 400,
            },
            chartOptions: {
              title: {
                style: {
                  fontSize: '14px',
                },
              },
              legend: {
                enabled: seriesData.length <= 2,
                y: 0,
              },
            },
          },
        ],
      },
      // Añadir un fondo de gradiente si no hay datos
      ...(seriesData.length === 0
        ? {
            plotBackgroundColor: isDarkTheme
              ? 'rgba(255, 255, 255, 0.02)'
              : 'rgba(0, 0, 0, 0.02)',
            plotBackgroundImage: undefined,
          }
        : {}),
    };
  }
}
