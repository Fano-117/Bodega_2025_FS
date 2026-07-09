import Casilla from "../entities/Casilla";
import CasillaTimeline from "../entities/CasillasTimeline";
import { CasillaSearchParams } from "../types";

export default interface ICasillaInteractor {
  getCasillas(): Promise<Casilla[]>;
  getCasillasByOrigen(
    origen: string,
    params?: CasillaSearchParams
  ): Promise<{ items: Casilla[]; totalCount: number }>;
  getCasillaById(id: string): Promise<Casilla | null>;
  addTimeline(
    seccion: number,
    INEclave: string,
    localizacion: string
  ): Promise<void>;

  getTimelineById(seccion: number, INEclave: string): Promise<CasillaTimeline[] | null>;

}