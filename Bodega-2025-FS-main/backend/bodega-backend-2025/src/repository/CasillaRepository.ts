import Casilla from "../entities/Casilla";
import CasillaTimeline from "../entities/CasillasTimeline";
import ICasillaRepository from "../interfaces/ICasillaRepository";
import IDatabaseService from "../interfaces/services/IDatabaseService";
import { CasillaSearchParams } from "../types";

export default class CasillaRepository implements ICasillaRepository {
  constructor(private databaseService: IDatabaseService) {}

  async getCasillas(): Promise<any[]> {
    const query =
      "SELECT CONCAT(seccion, concepto) as id, * FROM [Computos2025].[dbo].[vCasillasWithLastMove]";
    const result = await this.databaseService.executeQuery<Casilla[]>(query);
    return result;
  }

  async getCasillasByOrigen(origen: string, params: CasillaSearchParams = {}) {
    // Validate and sanitize input parameters
    const pageSize = Math.min(Math.max(params.limit || 10, 1), 1000);
    const pageOffset = Math.max(params.offset || 0, 0);
    const { municipio = "", seccion = "", distrito = "", id = "" } = params;

    // Base query with window function for total count
    let query = `
        SELECT 
            CONCAT(seccion, concepto) as id,
            *,
            COUNT(*) OVER() AS totalCount
        FROM [Computos2025].[dbo].[vCasillasWithLastMove]
    `;

    const queryParams: (string | number)[] = [];
    const conditions: string[] = [];

    // Add origin filter if specified
    if (origen !== "0") {
      conditions.push("clave_mun = @param0");
      queryParams.push(origen);
    }

    // Add search filters with parameterized queries
    if (municipio) {
      conditions.push("municipio LIKE @param" + queryParams.length);
      queryParams.push(`${municipio.trim()}%`);
    }

    if (seccion) {
      conditions.push("seccion LIKE @param" + queryParams.length);
      queryParams.push(`${seccion.trim()}%`);
    }

    if (distrito) {
      conditions.push("distrito LIKE @param" + queryParams.length);
      queryParams.push(`${distrito.trim()}%`);
    }

    if (id) {
      conditions.push(
        "CONCAT(seccion, concepto) LIKE @param" + queryParams.length
      );
      queryParams.push(`${id.trim()}%`);
    }

    // Combine conditions
    if (conditions.length > 0) {
      query += ` WHERE ${conditions.join(" AND ")}`;
    }

    // Add sorting and pagination
    query += " ORDER BY seccion, INEclave ";

    if (pageSize > 0) {
      query += `
            OFFSET @param${queryParams.length} ROWS 
            FETCH NEXT @param${queryParams.length + 1} ROWS ONLY
        `;
      queryParams.push(pageOffset, pageSize);
    }

    try {
      const result = await this.databaseService.executeQuery<
        Array<Casilla & { totalCount: number }>
      >(query, queryParams);

      return {
        items: result,
        totalCount: result[0]?.totalCount || 0,
        pageSize,
        pageOffset,
      };
    } catch (error) {
      console.error("Database query failed:", error);
      throw new Error("Failed to fetch casillas data");
    }
  }

  async getCasillaById(id: string): Promise<Casilla | null> {
    const query =
      "SELECT CONCAT(seccion, concepto) as id, * FROM [Computos2025].[dbo].[vCasillasWithLastMove] WHERE CONCAT(seccion, concepto) = @param0";
    const result = await this.databaseService.executeQuery<Casilla[]>(query, [
      id,
    ]);
    return result.length > 0 ? result[0] : null;
  }

  async addTimeline(
    seccion: number,
    INEclave: string,
    localizacion: string
  ): Promise<void> {
    const dateInMX = new Date(
    new Date().toLocaleString("en-US", { timeZone: "America/Mexico_City" })
    );
    
    const pad = (n: number) => String(n).padStart(2, "0");
    
    const fecha = `${dateInMX.getFullYear()}-${pad(dateInMX.getMonth() + 1)}-${pad(dateInMX.getDate())} ${pad(dateInMX.getHours())}:${pad(dateInMX.getMinutes())}:${pad(dateInMX.getSeconds())}`;

    const query =
      "INSERT INTO [Computos2025].[dbo].[tb_timeline] (seccion, INEclave, localizacion, fecha) VALUES (@param0, @param1, @param2, @param3)";
    await this.databaseService.executeQuery(query, [
      "" + seccion,
      INEclave,
      localizacion,
      fecha,
    ]);
  }

  async getTimelineById(seccion: number, INEclave: string): Promise<CasillaTimeline[] | null> {
    const query = `
      SELECT seccion, INEclave, localizacion, fecha FROM [Computos2025].[dbo].[tb_timeline] WHERE seccion = @param0 AND INEclave = @param1

      UNION ALL

      SELECT  seccion, casilla AS INEclave, CASE 
          WHEN idTipoEleccion = 1 THEN 'MTSJ'
          WHEN idTipoEleccion = 2 THEN 'MTDJ'
          WHEN idTipoEleccion = 3 THEN 'JP'
          WHEN idTipoEleccion = 4 THEN 'JD'

      END + ' - ' + grupo + ' ' + COALESCE(punto, '') AS localizacion, inicio AS fecha FROM [Computos2025].[dbo].[tb_ComputoCasilla] WHERE seccion = @param0 AND casilla = @param1 ORDER BY fecha ASC
    `;
  
    const result = await this.databaseService.executeQuery<any[]>(query, [seccion, INEclave]);
    
    if (!result || result.length === 0) return null;
  
    return result.map(row => new CasillaTimeline(
      row.seccion,
      row.INEclave,
      row.localizacion,
      row.fecha
    ));
  }
}
