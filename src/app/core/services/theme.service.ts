import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { BehaviorSubject } from 'rxjs';

export interface Theme {
  name: string;
  primary: string;
  secondary: string;
  gradient: string;
  isDark: boolean;
  displayName?: string;
  icon?: string;
}

@Injectable({
  providedIn: 'root',
})
export class ThemeService {
  private themes: Theme[] = [
    {
      name: 'light',
      displayName: 'Claro',
      icon: 'pi pi-sun',
      primary: '#667eea',
      secondary: '#764ba2',
      gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      isDark: false,
    },
    {
      name: 'dark',
      displayName: 'Oscuro',
      icon: 'pi pi-moon',
      primary: '#9d4edd',
      secondary: '#560bad',
      gradient: 'linear-gradient(135deg, #9d4edd 0%, #560bad 100%)',
      isDark: true,
    },
    {
      name: 'vibrant',
      displayName: 'Vibrante',
      icon: 'pi pi-palette',
      primary: '#ff6b6b',
      secondary: '#4ecdc4',
      gradient: 'linear-gradient(135deg, #ff6b6b 0%, #4ecdc4 100%)',
      isDark: false,
    },
    {
      name: 'sunset',
      displayName: 'Atardecer',
      icon: 'pi pi-cloud',
      primary: '#ff9a9e',
      secondary: '#fad0c4',
      gradient: 'linear-gradient(135deg, #ff9a9e 0%, #fad0c4 100%)',
      isDark: false,
    },
  ];

  private currentThemeSubject = new BehaviorSubject<string>('light');
  currentTheme$ = this.currentThemeSubject.asObservable();

  constructor(@Inject(PLATFORM_ID) private platformId: any) {
    // Cargar tema guardado o detectar preferencia del sistema
    if (isPlatformBrowser(this.platformId)) {
      this.loadSavedTheme();
    }
  }

  getThemes(): Theme[] {
    return this.themes;
  }

  getThemeByName(name: string): Theme {
    return this.themes.find((theme) => theme.name === name) || this.themes[0];
  }

  setTheme(themeName: string): void {
    const theme = this.getThemeByName(themeName);
    this.currentThemeSubject.next(themeName);
    this.applyTheme(theme);
    this.saveTheme(themeName);
  }

  toggleDarkMode(): void {
    const current = this.currentThemeSubject.value;
    const newTheme = current === 'light' ? 'dark' : 'light';
    this.setTheme(newTheme);
  }

  isDarkTheme(): boolean {
    const theme = this.getThemeByName(this.currentThemeSubject.value);
    return theme.isDark;
  }

  private applyTheme(theme: Theme): void {
    // Aplicar variables CSS
    document.documentElement.style.setProperty(
      '--primary-gradient',
      theme.gradient
    );
    document.documentElement.style.setProperty(
      '--primary-color',
      theme.primary
    );
    document.documentElement.style.setProperty(
      '--secondary-color',
      theme.secondary
    );

    // Aplicar clase de tema al body
    document.body.classList.toggle('dark', theme.isDark);

    // Aplicar clase específica del tema
    this.themes.forEach((t) => {
      document.body.classList.remove(`theme-${t.name}`);
    });
    document.body.classList.add(`theme-${theme.name}`);
  }

  private saveTheme(themeName: string): void {
    if (isPlatformBrowser(this.platformId)) {
      localStorage.setItem('app-theme', themeName);
    }
  }

  private loadSavedTheme(): void {
    if (isPlatformBrowser(this.platformId)) {
      const savedTheme = localStorage.getItem('app-theme');
      const prefersDark = window.matchMedia(
        '(prefers-color-scheme: dark)'
      ).matches;

      let theme = savedTheme || (prefersDark ? 'dark' : 'light');
      this.setTheme(theme);
    }
  }
}
