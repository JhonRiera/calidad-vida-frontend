import {
  Component,
  OnInit,
  OnDestroy,
  Inject,
  PLATFORM_ID,
} from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { Subject, takeUntil, debounceTime } from 'rxjs';
import { MessageService } from 'primeng/api';
import { ThemeService } from '../../../../core/services/theme.service';
import {
  ApiService,
  ComunidadData,
} from '../../../../core/services/api.service';
import { isPlatformBrowser } from '@angular/common';

interface Comunidad {
  label: string;
  value: string;
}

interface ThemeOption {
  label: string;
  value: string;
  icon: string;
}

interface QuickStat {
  title: string;
  value: string;
  subtitle: string;
  iconUrl: string;
  progress?: number;
}

interface RankingItem {
  ccaa: string;
  puntuacion: number;
  salario: number;
  costo: number;
  temperatura: number;
}

@Component({
  selector: 'app-dashboard-page',
  templateUrl: './dashboard-page.component.html',
  styleUrls: ['./dashboard-page.component.scss'],
})
export class DashboardPageComponent implements OnInit, OnDestroy {
  isBrowser: boolean;
  comunidadesData: ComunidadData[] = [];
  filteredData: ComunidadData[] = [];

  comunidades: Comunidad[] = [
    { label: 'ANDALUCÍA', value: 'ANDALUCÍA' },
    { label: 'ARAGÓN', value: 'ARAGÓN' },
    { label: 'ASTURIAS', value: 'ASTURIAS' },
    { label: 'BALEARS', value: 'BALEARS' },
    { label: 'CANARIAS', value: 'CANARIAS' },
    { label: 'CANTABRIA', value: 'CANTABRIA' },
    { label: 'CASTILLA-LA MANCHA', value: 'CASTILLA-LA MANCHA' },
    { label: 'CASTILLA Y LEÓN', value: 'CASTILLA Y LEÓN' },
    { label: 'CATALUÑA', value: 'CATALUÑA' },
    { label: 'COMUNITAT VALENCIANA', value: 'COMUNITAT VALENCIANA' },
    { label: 'EXTREMADURA', value: 'EXTREMADURA' },
    { label: 'GALICIA', value: 'GALICIA' },
    { label: 'MADRID', value: 'MADRID' },
    { label: 'MURCIA', value: 'MURCIA' },
    { label: 'NAVARRA', value: 'NAVARRA' },
    { label: 'PAÍS VASCO', value: 'PAÍS VASCO' },
    { label: 'RIOJA', value: 'RIOJA' },
    { label: 'CEUTA', value: 'CEUTA' },
    { label: 'MELILLA', value: 'MELILLA' },
  ];

  years = [
    { label: '2024', value: 2024 },
    { label: '2023', value: 2023 },
    { label: '2022', value: 2022 },
    { label: '2021', value: 2021 },
    { label: '2020', value: 2020 },
  ];

  themeOptions: ThemeOption[] = [
    { label: 'Claro', value: 'light', icon: 'pi pi-sun' },
    { label: 'Oscuro', value: 'dark', icon: 'pi pi-moon' },
    { label: 'Vibrante', value: 'vibrant', icon: 'pi pi-palette' },
    { label: 'Atardecer', value: 'sunset', icon: 'pi pi-cloud' },
  ];

  mapRegionsData = [
    { region: 'Andalucía', value: 75, color: '#FF6B6B' },
    { region: 'Aragón', value: 81, color: '#4ECDC4' },
    { region: 'Cataluña', value: 83, color: '#F3722C' },
    { region: 'Madrid', value: 92, color: '#577590' },
    { region: 'País Vasco', value: 88, color: '#F94144' },
  ];

  quickStats: QuickStat[] = [
    {
      title: 'Salario Promedio',
      value: '€28.5K',
      subtitle: 'Media nacional',
      iconUrl: 'https://img.icons8.com/color/96/000000/money.png',
      progress: 75,
    },
    {
      title: 'Coste de Vida',
      value: '€21.2K',
      subtitle: 'Gasto anual medio',
      iconUrl: 'https://img.icons8.com/color/96/000000/expensive.png',
      progress: 60,
    },
    {
      title: 'Temperatura Media',
      value: '16.5°C',
      subtitle: 'Anual nacional',
      iconUrl: 'https://img.icons8.com/color/96/000000/thermometer.png',
      progress: 82,
    },
    {
      title: 'Calidad de Vida',
      value: '8.2/10',
      subtitle: 'Puntuación media',
      iconUrl:
        'https://img.icons8.com/?size=100&id=q9vuKXGNoM3C&format=png&color=000000',
      progress: 82,
    },
  ];

  // Datos de ranking
  rankingData: RankingItem[] = [
    {
      ccaa: 'Madrid',
      puntuacion: 92,
      salario: 32000,
      costo: 24000,
      temperatura: 15,
    },
    {
      ccaa: 'País Vasco',
      puntuacion: 88,
      salario: 31000,
      costo: 22000,
      temperatura: 14,
    },
    {
      ccaa: 'Navarra',
      puntuacion: 85,
      salario: 29000,
      costo: 19000,
      temperatura: 13,
    },
    {
      ccaa: 'Cataluña',
      puntuacion: 83,
      salario: 29500,
      costo: 23000,
      temperatura: 16,
    },
    {
      ccaa: 'Aragón',
      puntuacion: 81,
      salario: 28000,
      costo: 18000,
      temperatura: 12,
    },
  ];

  // Datos para gráficos
  mapData = {
    categories: ['Madrid', 'Cataluña', 'Andalucía', 'Valencia', 'País Vasco'],
    series: [92, 83, 75, 78, 88],
  };

  comparisonData = {
    categories: this.comunidades.slice(0, 5).map((c) => c.label),
    series: [
      { name: 'Salario', data: [32000, 29500, 27000, 28000, 31000] },
      { name: 'Coste', data: [24000, 23000, 19000, 20000, 22000] },
    ],
  };

  temperatureData = {
    categories: [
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
    ],
    series: [
      { name: 'Madrid', data: [8, 10, 14, 16, 20, 25, 29, 28, 24, 18, 12, 9] },
      {
        name: 'Andalucía',
        data: [12, 14, 17, 19, 23, 28, 32, 31, 27, 21, 16, 13],
      },
      {
        name: 'País Vasco',
        data: [7, 8, 11, 13, 17, 21, 24, 23, 20, 15, 10, 8],
      },
    ],
  };

  indicadoresData: ComunidadData[] = [];

  selectedComunidades: string[] = [];
  selectedYear = 2024;
  selectedTheme = 'dark';
  salaryRange: number[] = [20000, 35000];
  minSalary = 18000;
  maxSalary = 40000;
  lastUpdate = new Date();
  isLoading = false;

  filterForm: FormGroup;

  private destroy$ = new Subject<void>();

  constructor(
    @Inject(PLATFORM_ID) platformId: Object,
    private fb: FormBuilder,
    private apiService: ApiService,
    private themeService: ThemeService,
    private messageService: MessageService
  ) {
    this.isBrowser = isPlatformBrowser(platformId);
    this.filterForm = this.fb.group({
      search: [''],
      ccaa: [[]],
      minSalary: [null],
      maxSalary: [null],
      minCosts: [null],
      maxCosts: [null],
      year: [2024],
    });
  }

  ngOnInit(): void {
    this.setupFilters();
    this.loadInitialData();
    this.setupTheme();
    this.setupAnimations();
    this.loadHighcharts();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private loadHighcharts() {
    import('highcharts').then((Highcharts) => {});
  }

  private setupFilters(): void {
    this.filterForm.valueChanges
      .pipe(debounceTime(500), takeUntil(this.destroy$))
      .subscribe((filters) => {
        this.applyFilters(filters);
      });
  }

  private loadInitialData(): void {
    this.isLoading = true;

    this.apiService
      .getCCAA({
        year: this.selectedYear,
        limit: 100,
      })
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (data) => {
          this.comunidadesData = data;
          this.filteredData = [...data];

          this.updateDashboardData();
          this.isLoading = false;
        },
        error: (error) => {
          console.error('❌ Error al cargar datos:', error);
          this.isLoading = false;
          this.showError('Error al cargar datos');
        },
      });
  }

  private setupTheme(): void {
    this.themeService.setTheme('dark');

    this.themeService.currentTheme$
      .pipe(takeUntil(this.destroy$))
      .subscribe((theme) => {
        this.selectedTheme = theme;
        this.applyThemeStyles(theme);
      });
  }

  private setupAnimations(): void {
    if (this.isBrowser) {
      this.initializeParticles();
    }
  }

  private initializeParticles(): void {
    //efecto particulas
  }

  private updateDashboardData(): void {
    this.updateQuickStats();
    this.updateRankingData();
    this.updateMapData();
    this.updateComparisonData();
    this.updateIndicadoresData();
    this.loadTemperatureData();
  }

  private updateQuickStats(): void {
    if (this.filteredData.length === 0) {
      this.quickStats = [
        {
          title: 'Salario Promedio',
          value: '€0K',
          subtitle: 'Sin datos filtrados',
          iconUrl: 'https://img.icons8.com/color/96/000000/money.png',
          progress: 0,
        },
        {
          title: 'Coste de Vida',
          value: '€0K',
          subtitle: 'Sin datos filtrados',
          iconUrl: 'https://img.icons8.com/color/96/000000/expensive.png',
          progress: 0,
        },
        {
          title: 'Temperatura Media',
          value: '0°C',
          subtitle: 'Sin datos filtrados',
          iconUrl: 'https://img.icons8.com/color/96/000000/thermometer.png',
          progress: 0,
        },
        {
          title: 'Diferencia Neta',
          value: '€0K',
          subtitle: 'Salario - Coste',
          iconUrl: 'https://img.icons8.com/color/96/000000/profit.png',
          progress: 0,
        },
      ];
      return;
    }

    const avgSalary = this.calculateAverageSalary();
    const avgCosts = this.calculateAverageCosts();
    const avgTemp = this.calculateAverageTemperature();
    const avgNetDifference = this.calculateAverageNetDifference();

    this.quickStats = [
      {
        title: 'Salario Promedio',
        value: `€${(avgSalary / 1000).toFixed(1)}K`,
        subtitle: `Media de ${this.filteredData.length} regiones`,
        iconUrl: 'https://img.icons8.com/color/96/000000/money.png',
        progress: Math.min(100, Math.round((avgSalary / 35000) * 100)),
      },
      {
        title: 'Coste de Vida',
        value: `€${(avgCosts / 1000).toFixed(1)}K`,
        subtitle: `Media de ${this.filteredData.length} regiones`,
        iconUrl: 'https://img.icons8.com/color/96/000000/expensive.png',
        progress: Math.min(100, Math.round((avgCosts / 25000) * 100)),
      },
      {
        title: 'Temperatura Media',
        value: `${avgTemp.toFixed(1)}°C`,
        subtitle: `Media de ${this.filteredData.length} regiones`,
        iconUrl: 'https://img.icons8.com/color/96/000000/thermometer.png',
        progress: Math.min(100, Math.round((avgTemp / 25) * 100)),
      },
      {
        title: 'Diferencia Neta',
        value: `€${(avgNetDifference / 1000).toFixed(1)}K`,
        subtitle: 'Salario - Coste (anual)',
        iconUrl: 'https://img.icons8.com/color/96/000000/profit.png',
        progress: Math.min(
          100,
          Math.max(0, Math.round((avgNetDifference / 15000) * 100))
        ),
      },
    ];
  }

  private calculateAverageSalary(): number {
    if (this.filteredData.length === 0) {
      return 0;
    }

    const sum = this.filteredData.reduce((sum, item) => {
      return sum + item.salary;
    }, 0);

    const average = sum / this.filteredData.length;

    return average;
  }

  private calculateAverageCosts(): number {
    if (this.filteredData.length === 0) return 0;

    const sum = this.filteredData.reduce((sum, item) => sum + item.costs, 0);
    return sum / this.filteredData.length;
  }

  private calculateAverageTemperature(): number {
    if (this.filteredData.length === 0) return 0;

    const sum = this.filteredData.reduce((sum, item) => sum + item.avg_temp, 0);
    return sum / this.filteredData.length;
  }

  private calculateAverageNetDifference(): number {
    if (this.filteredData.length === 0) return 0;

    const totalNet = this.filteredData.reduce((sum, item) => {
      const net = item.salary - item.costs;
      return sum + net;
    }, 0);

    const average = totalNet / this.filteredData.length;

    return average;
  }

  private updateRankingData(): void {
    if (this.filteredData.length === 0) {
      this.rankingData = [];
      return;
    }

    const rankedData = this.filteredData
      .map((item) => ({
        ccaa: item.ccaa,
        puntuacion: this.calculateQualityScore(
          item.salary,
          item.costs,
          item.avg_temp
        ),
        salario: item.salary,
        costo: item.costs,
        temperatura: item.avg_temp,
      }))
      .sort((a, b) => b.puntuacion - a.puntuacion)
      .slice(0, 5); // Top 5

    this.rankingData = rankedData;
  }

  private applyThemeStyles(theme: string): void {
    const body = document.body;
    body.className = '';
    body.classList.add(`theme-${theme}`);
  }

  removeChip(value: string): void {
    this.selectedComunidades = this.selectedComunidades.filter(
      (c) => c !== value
    );

    this.applyFilters();
  }

  private updateMapData(): void {
    if (this.filteredData.length === 0) {
      this.mapData = { categories: [], series: [] };
      this.mapRegionsData = [];
      return;
    }

    this.mapRegionsData = this.filteredData.map((item) => {
      const score = this.calculateQualityScore(
        item.salary,
        item.costs,
        item.avg_temp
      );

      const regionName = this.normalizeRegionName(item.ccaa);

      return {
        region: regionName,
        value: score,
        color: this.getColorByScore(score),
        salario: item.salary,
        coste: item.costs,
        temperatura: item.avg_temp,
        originalName: item.ccaa,
      };
    });
  }

  private normalizeRegionName(regionName: string): string {
    const nameMapping: { [key: string]: string } = {
      ANDALUCÍA: 'Andalucía',
      ARAGÓN: 'Aragón',
      ASTURIAS: 'Asturias',
      BALEARS: 'Islas Baleares',
      CANARIAS: 'Canarias',
      CANTABRIA: 'Cantabria',
      'CASTILLA-LA MANCHA': 'Castilla-La Mancha',
      'CASTILLA Y LEÓN': 'Castilla y León',
      CATALUÑA: 'Cataluña',
      'COMUNITAT VALENCIANA': 'Comunidad Valenciana',
      EXTREMADURA: 'Extremadura',
      GALICIA: 'Galicia',
      MADRID: 'Madrid',
      MURCIA: 'Murcia',
      NAVARRA: 'Navarra',
      'PAÍS VASCO': 'País Vasco',
      RIOJA: 'La Rioja',
      CEUTA: 'Ceuta',
      MELILLA: 'Melilla',
    };

    return nameMapping[regionName] || regionName;
  }

  private getColorByScore(score: number): string {
    // Misma escala de colores que en el componente del mapa
    if (score >= 90) return '#00ff88';
    if (score >= 80) return '#00f3ff';
    if (score >= 70) return '#9d4edd';
    if (score >= 60) return '#ff006e';
    if (score >= 50) return '#f3722c';
    if (score >= 40) return '#ffd166';
    if (score >= 30) return '#ef476f';
    return '#ff4757';
  }

  private updateComparisonData(): void {
    if (this.filteredData.length === 0) {
      this.comparisonData = { categories: [], series: [] };
      return;
    }

    this.comparisonData = {
      categories: this.filteredData.map((item) => item.ccaa),
      series: [
        { name: 'Salario', data: this.filteredData.map((item) => item.salary) },
        { name: 'Coste', data: this.filteredData.map((item) => item.costs) },
      ],
    };
  }

  private updateIndicadoresData(): void {
    this.indicadoresData = this.filteredData;
  }
  private getRegionColor(ccaa: string): string {
    const colors: { [key: string]: string } = {
      MADRID: '#577590',
      CATALUÑA: '#F3722C',
      'PAÍS VASCO': '#F94144',
      ANDALUCÍA: '#FF6B6B',
      'COMUNITAT VALENCIANA': '#90BE6D',
      GALICIA: '#43AA8B',
      'CASTILLA Y LEÓN': '#7209B7',
      ARAGÓN: '#4ECDC4',
      EXTREMADURA: '#F9C74F',
      NAVARRA: '#277DA1',
      ASTURIAS: '#FFD166',
      BALEARS: '#06D6A0',
      CANARIAS: '#118AB2',
      CANTABRIA: '#EF476F',
      'CASTILLA-LA MANCHA': '#073B4C',
      MURCIA: '#F8961E',
      RIOJA: '#90BE6D',
      CEUTA: '#4A4E69',
      MELILLA: '#9A8C98',
    };

    return colors[ccaa] || '#667eea';
  }

  toggleTemperatureView(): void {
    this.showInfo('Modo de vista de temperatura cambiado');
  }

  exportData(format: string): void {
    this.isLoading = true;

    setTimeout(() => {
      this.isLoading = false;
      this.showSuccess(`Datos exportados en formato ${format.toUpperCase()}`);

      if (format === 'pdf') {
        this.downloadPDF();
      } else if (format === 'png') {
        this.downloadPNG();
      }
    }, 1500);
  }

  private downloadPDF(): void {
    const link = document.createElement('a');
    link.href = '#';
    link.download = `quantum-dashboard-${
      new Date().toISOString().split('T')[0]
    }.pdf`;
    link.click();
  }

  private downloadPNG(): void {
    this.showInfo('La funcionalidad de exportación PNG está en desarrollo');
  }

  shareDashboard(): void {
    if (navigator.share) {
      navigator
        .share({
          title: 'Quantum Dashboard',
          text: 'Echa un vistazo a este increíble dashboard de calidad de vida',
          url: window.location.href,
        })
        .then(() => this.showSuccess('Dashboard compartido exitosamente'))
        .catch((error) => this.showError('Error al compartir: ' + error));
    } else {
      navigator.clipboard
        .writeText(window.location.href)
        .then(() => this.showInfo('Enlace copiado al portapapeles'))
        .catch(() => this.showError('No se pudo copiar el enlace'));
    }
  }

  applyFilters(filters?: any): void {
    this.isLoading = true;

    if (filters?.year && filters.year !== this.selectedYear) {
      this.selectedYear = filters.year;
      this.loadDataFromApi(filters);
      return;
    }

    this.filteredData = [...this.comunidadesData];

    if (this.selectedComunidades?.length > 0) {
      this.filteredData = this.filteredData.filter((item) => {
        const isIncluded = this.selectedComunidades.includes(item.ccaa);
        return isIncluded;
      });
    }

    if (
      this.salaryRange[0] !== this.minSalary ||
      this.salaryRange[1] !== this.maxSalary
    ) {
      this.filteredData = this.filteredData.filter(
        (item) =>
          item.salary >= this.salaryRange[0] &&
          item.salary <= this.salaryRange[1]
      );
    }

    this.updateDashboardData();
    this.isLoading = false;
    this.lastUpdate = new Date();

    this.showSuccess(
      `Filtros aplicados: ${this.filteredData.length} región(es)`
    );
  }

  private loadDataFromApi(filters: any): void {
    this.isLoading = true;

    const params: any = {};

    if (filters.year) params.year = filters.year;

    if (this.selectedComunidades?.length > 0) {
      params.ccaa = this.selectedComunidades.join(',');
    }

    this.apiService
      .getCCAA(params)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (data) => {
          this.comunidadesData = data;
          this.filteredData = [...data];
          if (this.selectedComunidades?.length > 0) {
            this.filteredData = this.filteredData.filter((item) => {
              const isIncluded = this.selectedComunidades.includes(item.ccaa);
              if (!isIncluded) {
              }
              return isIncluded;
            });
          }
          if (
            this.salaryRange[0] !== this.minSalary ||
            this.salaryRange[1] !== this.maxSalary
          ) {
            this.filteredData = this.filteredData.filter(
              (item) =>
                item.salary >= this.salaryRange[0] &&
                item.salary <= this.salaryRange[1]
            );
          }
          this.updateDashboardData();

          this.isLoading = false;
          this.lastUpdate = new Date();

          this.showSuccess(
            `Datos de ${filters.year} cargados correctamente (${this.filteredData.length} regiones)`
          );
        },
        error: (error) => {
          6;
          console.error('❌ Error al cargar datos:', error);
          this.isLoading = false;
          this.showError('Error al cargar datos del año seleccionado');
        },
      });
  }

  onApplyFilters(): void {
    this.applyFilters();
  }

  changeTheme(theme: string): void {
    this.themeService.setTheme(theme);
  }

  onYearChange(year: number): void {
    this.selectedYear = year;
    this.filterForm.patchValue({ year }, { emitEvent: false });
    this.applyFilters();
  }

  onSalaryRangeChange(range: number[]): void {
    this.salaryRange = range;
    this.applyFilters();
  }

  refreshData(): void {
    this.isLoading = true;
    const params: any = { year: this.selectedYear };

    if (this.selectedComunidades?.length > 0) {
      params.ccaa = this.selectedComunidades.join(',');
    }

    this.apiService
      .getCCAA(params)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (data) => {
          this.comunidadesData = data;
          this.filteredData = [...data];

          if (this.selectedComunidades?.length > 0) {
            this.filteredData = this.filteredData.filter((item) =>
              this.selectedComunidades.includes(item.ccaa)
            );
          }

          if (
            this.salaryRange[0] !== this.minSalary ||
            this.salaryRange[1] !== this.maxSalary
          ) {
            this.filteredData = this.filteredData.filter(
              (item) =>
                item.salary >= this.salaryRange[0] &&
                item.salary <= this.salaryRange[1]
            );
          }

          this.updateDashboardData();
          this.isLoading = false;
          this.lastUpdate = new Date();
          this.showSuccess('Datos actualizados correctamente');
        },
        error: (error) => {
          this.isLoading = false;
          this.showError('Error al actualizar datos');
        },
      });
  }

  private showSuccess(message: string): void {
    this.messageService.add({
      severity: 'success',
      summary: 'Éxito',
      detail: message,
      life: 3000,
    });
  }

  private showError(message: string): void {
    this.messageService.add({
      severity: 'error',
      summary: 'Error',
      detail: message,
      life: 5000,
    });
  }

  private showInfo(message: string): void {
    this.messageService.add({
      severity: 'info',
      summary: 'Información',
      detail: message,
      life: 3000,
    });
  }

  get selectedComunidadesLabels(): string {
    return this.selectedComunidades?.join(', ') || 'Todas';
  }

  get filteredCount(): number {
    return this.filteredData.length;
  }

  get averageSalary(): number {
    if (this.filteredData.length === 0) return 0;
    const avg =
      this.filteredData.reduce((sum, item) => sum + item.salary, 0) /
      this.filteredData.length;
    return Math.round(avg);
  }

  get averageTemperature(): number {
    if (this.filteredData.length === 0) return 0;
    const avg =
      this.filteredData.reduce((sum, item) => sum + item.avg_temp, 0) /
      this.filteredData.length;
    return parseFloat(avg.toFixed(1));
  }

  onChartClick(event: any): void {
    if (event.seriesName) {
      this.showInfo(`Serie seleccionada: ${event.seriesName}`);
    }
  }

  onMapRegionClick(region: string): void {
    this.selectedComunidades = [region];
    this.applyFilters();
  }

  calculateQualityScore(
    salario: number,
    costo: number,
    temperatura: number
  ): number {
    const salarioScore = (salario / 40000) * 40;
    const costoScore = (1 - costo / 30000) * 30;
    const tempScore = (temperatura / 25) * 30;

    return Math.min(100, Math.round(salarioScore + costoScore + tempScore));
  }

  formatNumber(num: number): string {
    return new Intl.NumberFormat('es-ES').format(num);
  }

  formatCurrency(num: number): string {
    return new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 0,
    }).format(num);
  }

  getScoreColor(score: number): string {
    if (score >= 90) return '#00ff88'; // Verde neón
    if (score >= 80) return '#00f3ff'; // Cian
    if (score >= 70) return '#9d4edd'; // Púrpura
    if (score >= 60) return '#ff006e'; // Rosa neón
    return '#ff4757'; // Rojo
  }

  animateElement(elementId: string, animation: string): void {
    if (this.isBrowser) {
      const element = document.getElementById(elementId);
      if (element) {
        element.classList.add(animation);
        setTimeout(() => {
          element.classList.remove(animation);
        }, 1000);
      }
    }
  }

  loadMoreData(): void {
    this.isLoading = true;
    setTimeout(() => {
      this.isLoading = false;
    }, 1000);
  }

  resetFilters(): void {
    this.selectedComunidades = [];
    this.selectedYear = 2024;
    this.salaryRange = [this.minSalary, this.maxSalary];
    this.filterForm.reset({
      year: 2024,
      ccaa: [],
    });

    this.refreshData();
    this.showInfo('Filtros restablecidos a valores por defecto');
  }
  simulateRealTimeData(): void {
    const interval = setInterval(() => {
      if (!this.isLoading) {
        this.quickStats.forEach((stat) => {
          if (Math.random() > 0.7) {
            const currentValue = parseFloat(stat.value.replace(/[^\d.-]/g, ''));
            const change = (Math.random() - 0.5) * currentValue * 0.05;
            const newValue = currentValue + change;

            if (
              stat.title.includes('Salario') ||
              stat.title.includes('Coste')
            ) {
              stat.value = `€${(newValue / 1000).toFixed(1)}K`;
            } else if (stat.title.includes('Temperatura')) {
              stat.value = `${newValue.toFixed(1)}°C`;
            } else if (stat.title.includes('Calidad')) {
              stat.value = `${(newValue / 10).toFixed(1)}/10`;
            }
            if (stat.progress) {
              stat.progress = Math.min(
                100,
                Math.max(0, stat.progress + (Math.random() - 0.5) * 10)
              );
            }
          }
        });
        this.lastUpdate = new Date();
      }
    }, 5000);
    this.destroy$.subscribe(() => clearInterval(interval));
  }

  private loadTemperatureData(): void {
    if (this.filteredData.length === 0) {
      this.temperatureData = { categories: [], series: [] };
      return;
    }

    const comunidadesParaGrafico =
      this.selectedComunidades?.length > 0
        ? this.filteredData.filter((item) =>
            this.selectedComunidades.includes(item.ccaa)
          )
        : this.filteredData;

    const topComunidades = comunidadesParaGrafico.slice(0, 3);

    this.temperatureData = {
      categories: [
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
      ],
      series: topComunidades.map((comunidad) => ({
        name: comunidad.ccaa,
        data: this.generateMonthlyTemperatures(comunidad.avg_temp),
        avgTemp: comunidad.avg_temp,
      })),
    };
  }

  private generateMonthlyTemperatures(annualAvg: number): number[] {
    const seasonalPattern = {
      invierno: { months: [0, 1, 11], adjustment: -0.8 }, // Ene, Feb, Dic
      primavera: { months: [2, 3, 4], adjustment: 0.2 }, // Mar, Abr, May
      verano: { months: [5, 6, 7], adjustment: 1.2 }, // Jun, Jul, Ago
      otoño: { months: [8, 9, 10], adjustment: -0.2 }, // Sep, Oct, Nov
    };

    const baseTemps = [8, 9, 12, 14, 18, 22, 26, 25, 21, 16, 11, 9];

    const adjustment = annualAvg - 16;

    return baseTemps.map((temp, index) => {
      let seasonalAdjustment = 0;
      Object.values(seasonalPattern).forEach((season) => {
        if (season.months.includes(index)) {
          seasonalAdjustment = season.adjustment;
        }
      });

      return parseFloat((temp + adjustment + seasonalAdjustment).toFixed(1));
    });
  }

  syncFormWithSelectedComunidades(): void {
    this.filterForm.patchValue(
      {
        ccaa: this.selectedComunidades,
      },
      { emitEvent: false }
    );
  }
}
