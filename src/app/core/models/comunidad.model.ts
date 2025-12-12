export interface Comunidad {
  ccaa: string;
  nombre: string;
  salario?: number;
  costes?: number;
  temperatura_media?: number;
  anio?: number;
}

export interface ComunidadResponse {
  data: Comunidad[];
  total: number;
  limit: number;
  offset: number;
}
