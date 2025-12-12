import { Component, OnInit } from '@angular/core';
import { ThemeService } from '../../../../core/services/theme.service';

@Component({
  selector: 'app-header',
  template: `
    <header class="header">
      <div class="header-content">
        <div class="logo">
          <i class="pi pi-chart-line text-3xl mr-2" style="color: #667eea;"></i>
          <span class="logo-text"
            >CalidadVida<span class="logo-highlight">ES</span></span
          >
        </div>

        <div class="header-actions">
          <!-- Interruptor de tema -->
          <div class="theme-toggle">
            <button
              pButton
              [icon]="isDarkTheme ? 'pi pi-sun' : 'pi pi-moon'"
              class="p-button-rounded p-button-text theme-toggle-btn"
              (click)="toggleTheme()"
              [pTooltip]="isDarkTheme ? 'Modo claro' : 'Modo oscuro'"
            ></button>
          </div>

          <!-- Otros botones -->
          <button
            pButton
            icon="pi pi-bell"
            class="p-button-rounded p-button-text"
            pTooltip="Notificaciones"
          ></button>
          <button
            pButton
            icon="pi pi-cog"
            class="p-button-rounded p-button-text"
            pTooltip="Configuración"
          ></button>
          <button
            pButton
            icon="pi pi-user"
            class="p-button-rounded p-button-outlined"
            pTooltip="Perfil"
          ></button>
        </div>
      </div>
    </header>
  `,
  styleUrls: ['./header.component.scss'],
})
export class HeaderComponent implements OnInit {
  isDarkTheme = false;
  currentTheme = 'light';

  constructor(private themeService: ThemeService) {}

  ngOnInit() {
    // Suscribirse a cambios de tema
    this.themeService.currentTheme$.subscribe((theme) => {
      this.currentTheme = theme;
      this.isDarkTheme = this.themeService.getThemeByName(theme).isDark;
    });
  }

  toggleTheme() {
    // Alternar entre light y dark
    const newTheme = this.currentTheme === 'light' ? 'dark' : 'light';
    this.themeService.setTheme(newTheme);
  }
}
