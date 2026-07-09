import Casilla from "../entities/Casilla";
import ICasillaInteractor from "../interfaces/ICasillaInteractor";
import CasillaTimeline from "../entities/CasillasTimeline";
import ICasillaRepository from "../interfaces/ICasillaRepository";
import { CasillaSearchParams } from "../types";

export default class CasillaInteractor implements ICasillaInteractor {
  constructor(private casillaRepository: ICasillaRepository) {}

  async getCasillas(): Promise<Casilla[]> {
    return this.casillaRepository.getCasillas();
  }

  async getCasillasByOrigen(origen: string, params: CasillaSearchParams = {}) {
    return this.casillaRepository.getCasillasByOrigen(origen, params);
  }

  async getCasillaById(id: string): Promise<Casilla | null> {
    return this.casillaRepository.getCasillaById(id);
  }

  async addTimeline(
    seccion: number,
    INEclave: string,
    localizacion: string
  ): Promise<void> {
    return this.casillaRepository.addTimeline(seccion, INEclave, localizacion);
  }

  async getTimelineById(seccion: number, INEclave: string): Promise<CasillaTimeline[] | null> {
    
    const result = await this.casillaRepository.getTimelineById(seccion, INEclave);
    
    if (!result) return null;
  
    // map results to CasillaTimeline
    return result.map(item => new CasillaTimeline(
      item.seccion,
      item.INEclave,
      item.localizacion,
      item.fecha
    ));
  }
  

}
