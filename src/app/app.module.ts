import { NgModule } from '@angular/core';
import { HttpClientModule } from '@angular/common/http';

// PrimeNG Modules
import { CardModule } from 'primeng/card';
import { DropdownModule } from 'primeng/dropdown';
import { MultiSelectModule } from 'primeng/multiselect';
import { TableModule } from 'primeng/table';
import { ProgressBarModule } from 'primeng/progressbar';
import { SliderModule } from 'primeng/slider';
import { SelectButtonModule } from 'primeng/selectbutton';
import { ButtonModule } from 'primeng/button';
import { TooltipModule } from 'primeng/tooltip';
import { ToastModule } from 'primeng/toast';
import { Footer, MessageService } from 'primeng/api';

// Highcharts
import { HighchartsChartModule } from 'highcharts-angular';

import { AppComponent } from './app.component';
import { DashboardPageComponent } from './features/dashboard/pages/dashboard-page/dashboard-page.component';
import { BrowserModule } from '@angular/platform-browser';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { FormsModule } from '@angular/forms';
import { HeaderComponent } from './features/dashboard/components/header/header.component';
import { SidebarComponent } from './features/dashboard/components/sidebar/sidebar.component';
import { MapaCalorComponent } from './features/dashboard/components/mapa-calor/mapa-calor.component';
import { AppRoutingModule } from './app-routing.module';
import { GraficoComparativoComponent } from './features/dashboard/components/grafico-comparativo/grafico-comparativo.component';
import { IndicadoresCardsComponent } from './features/dashboard/components/indicadores-card/indicadores-card.component';
import { TemperaturaEvolucionComponent } from './features/dashboard/components/temperatura-evolucion/temperatura-evolucion.component';
import { MapaRegionesComponent } from './features/dashboard/components/mapa-regiones/mapa-regiones.component';
import { ApiService } from './core/services/api.service';
import { ThemeService } from './core/services/theme.service';

@NgModule({
  declarations: [
    AppComponent,
    DashboardPageComponent,
    HeaderComponent,
    SidebarComponent,
    MapaCalorComponent,
    GraficoComparativoComponent,
    MapaCalorComponent,
    IndicadoresCardsComponent,
    TemperaturaEvolucionComponent,
    MapaRegionesComponent,
  ],
  imports: [
    BrowserModule,
    BrowserAnimationsModule,
    FormsModule,
    HttpClientModule,
    AppRoutingModule,

    // PrimeNG
    CardModule,
    DropdownModule,
    MultiSelectModule,
    TableModule,
    ProgressBarModule,
    SliderModule,
    SelectButtonModule,
    ButtonModule,
    TooltipModule,
    ToastModule,

    // Highcharts
    HighchartsChartModule,
  ],
  providers: [MessageService, ApiService, ThemeService],
  bootstrap: [AppComponent],
})
export class AppModule {}
