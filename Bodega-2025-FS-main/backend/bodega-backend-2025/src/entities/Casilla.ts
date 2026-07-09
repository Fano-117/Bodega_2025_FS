export default class Casilla {
  constructor(
    public readonly id: number,
    public readonly seccion: number,
    public readonly concepto: string,
    public readonly INEclave: string,
    public readonly distrito: string,
    public readonly municipio: string,
    public readonly dto_loc: string,
    public readonly ultima_localizacion: string
  ) {}
}
