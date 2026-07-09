export type Permission = {
  id: number;
  descripcion: string;
};

export type AuthenticationResponse = {
  username: string;
  nombre: string;
  adscripcion: string;
  origen: string;
};

export type CasillaSearchParams = {
  limit?: number;
  offset?: number;
  municipio?: string;
  distrito?: string;
  seccion?: string;
  id?: string;
};
