import { Component } from '@angular/core';

@Component({
  selector: 'app-sidebar',
  template: `
    <aside class="sidebar">
      <nav class="sidebar-nav">
        <ul>
          <li class="nav-item active">
            <a class="nav-link">
              <i class="pi pi-home mr-2"></i>
              <span>Dashboard</span>
            </a>
          </li>
          <li class="nav-item">
            <a class="nav-link">
              <i class="pi pi-map mr-2"></i>
              <span>Mapa</span>
            </a>
          </li>
          <li class="nav-item">
            <a class="nav-link">
              <i class="pi pi-chart-bar mr-2"></i>
              <span>Estadísticas</span>
            </a>
          </li>
          <li class="nav-item">
            <a class="nav-link">
              <i class="pi pi-table mr-2"></i>
              <span>Tablas</span>
            </a>
          </li>
          <li class="nav-item">
            <a class="nav-link">
              <i class="pi pi-cog mr-2"></i>
              <span>Configuración</span>
            </a>
          </li>
        </ul>
      </nav>

      <div class="sidebar-footer">
        <div class="user-info">
          <div class="user-avatar">
            <i class="pi pi-user"></i>
          </div>
          <div class="user-details">
            <div class="user-name">Usuario Demo</div>
            <div class="user-role">Administrador</div>
          </div>
        </div>
      </div>
    </aside>
  `,
  styleUrls: ['./sidebar.component.scss'],
})
export class SidebarComponent {}
