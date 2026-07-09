export default class CasillaTimeline {
    constructor(
      public readonly seccion: number,
      public readonly INEclave: string,
      public readonly localizacion: string,
      public readonly fecha: Date
    ) {}
  }