// src/app/core/models/indicador.model.ts
export interface Indicador {
  region: string;
  salario: number;
  coste_vida: number;
  temperatura: number;
  calidad_vida: number;
  ranking?: number;
}
