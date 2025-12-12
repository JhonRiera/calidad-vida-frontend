// grafico-comparativo.component.ts
import {
  Component,
  Input,
  OnInit,
  OnDestroy,
  OnChanges,
  SimpleChanges,
} from '@angular/core';
import * as Highcharts from 'highcharts';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { ThemeService } from '../../../../core/services/theme.service';

@Component({
  selector: 'app-grafico-comparativo',
  template: `
    <div *ngIf="!data?.categories?.length" class="no-data">
      No hay datos para mostrar
    </div>
    <highcharts-chart
      *ngIf="data?.categories?.length"
      [Highcharts]="Highcharts"
      [options]="chartOptions"
      style="width: 100%; height: 350px;"
    >
    </highcharts-chart>
  `,
  styles: [
    `
      .no-data {
        display: flex;
        align-items: center;
        justify-content: center;
        height: 350px;
        color: rgba(255, 255, 255, 0.5);
        font-size: 16px;
      }
    `,
  ],
})
export class GraficoComparativoComponent
  implements OnInit, OnDestroy, OnChanges
{
  @Input() data: any;
  Highcharts: typeof Highcharts = Highcharts;
  chartOptions: Highcharts.Options = {};

  private destroy$ = new Subject<void>();
  private currentTheme: 'light' | 'dark' = 'light';

  constructor(private themeService: ThemeService) {}

  ngOnInit() {
    this.themeService.currentTheme$
      .pipe(takeUntil(this.destroy$))
      .subscribe((theme) => {
        this.currentTheme = theme as 'light' | 'dark';
        this.updateChart();
      });

    this.updateChart();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['data']) {
      this.updateChart();
    }
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private updateChart(): void {
    if (
      !this.data ||
      !this.data.categories ||
      this.data.categories.length === 0
    ) {
      return;
    }

    const isDarkTheme = this.currentTheme === 'dark';

    this.chartOptions = {
      chart: {
        type: 'column',
        backgroundColor: 'transparent',
      },
      title: {
        text: 'Comparativa Salario vs Coste de Vida',
        style: {
          color: isDarkTheme ? '#fff' : '#2c3e50',
          fontSize: '16px',
          fontWeight: '500',
        },
      },
      xAxis: {
        categories: this.data.categories,
        crosshair: true,
        labels: {
          style: {
            color: isDarkTheme ? 'rgba(255, 255, 255, 0.8)' : '#666',
            fontSize: '11px',
            fontWeight: '500',
          },
          rotation: -45,
        },
      },
      yAxis: {
        title: {
          text: 'Euros (€)',
          style: {
            color: isDarkTheme ? 'rgba(255, 255, 255, 0.7)' : '#666',
          },
        },
        labels: {
          style: {
            color: isDarkTheme ? 'rgba(255, 255, 255, 0.7)' : '#666',
            fontSize: '11px',
          },
          formatter: function () {
            return '€' + Highcharts.numberFormat(this.value as number, 0);
          },
        },
      },
      plotOptions: {
        column: {
          borderRadius: 8,
          grouping: false,
          pointPadding: 0.1,
          groupPadding: 0.1,
          borderWidth: 0,
          dataLabels: {
            enabled: true,
            format: '€{point.y:,.0f}',
            style: {
              color: isDarkTheme ? '#fff' : '#333',
              fontSize: '11px',
              fontWeight: '600',
              textOutline: 'none',
            },
          },
        },
      },
      series: [
        {
          name: 'Salario Medio',
          type: 'column',
          data: this.data.series[0]?.data || [],
          color: isDarkTheme ? '#3498db' : '#667eea',
        },
        {
          name: 'Coste de Vida',
          type: 'column',
          data: this.data.series[1]?.data || [],
          color: isDarkTheme ? '#e74c3c' : '#f093fb',
        },
      ],
      tooltip: {
        backgroundColor: isDarkTheme
          ? 'rgba(0, 0, 0, 0.85)'
          : 'rgba(255, 255, 255, 0.95)',
        style: {
          color: isDarkTheme ? '#fff' : '#333',
        },
      },
      credits: {
        enabled: false,
      },
    };
  }
}
