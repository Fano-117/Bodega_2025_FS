import { Request, Response } from "express";
import ICasillaInteractor from "../interfaces/ICasillaInteractor";

export default class CasillaController {
  constructor(private readonly casillaInteractor: ICasillaInteractor) {}

  async getCasillas(req: Request, res: Response) {
    try {
      const casillas = await this.casillaInteractor.getCasillas();
      res.json(casillas);
    } catch (error) {
      res.status(500).json({ error: "Error fetching casillas" });
    }
  }

  async getCasillasByOrigen(req: Request, res: Response) {
    const origen = req.params.origen;
    const limit = +req.query.limit || 10;
    const offset = +req.query.offset || 0;
    const municipio = (req.query.municipio as string) || "";
    const seccion = (req.query.seccion as string) || "";
    const distrito = (req.query.distrito as string) || "";
    const id = (req.query.id as string) || "";
    try {
      const casillas = await this.casillaInteractor.getCasillasByOrigen(
        origen,
        { limit, offset, municipio, seccion, distrito, id }
      );
      res.json(casillas);
    } catch (error) {
      res.status(500).json({ error: "Error fetching casillas by origen" });
    }
  }

  async getCasillaById(req: Request, res: Response) {
    const { id } = req.params;
    const decodedId = decodeURIComponent(id);

    try {
      const casilla = await this.casillaInteractor.getCasillaById(decodedId);
      if (casilla) {
        res.json(casilla);
      } else {
        res.status(404).json({ error: "Casilla not found" });
      }
    } catch (error) {
      res.status(500).json({ error: "Error fetching casilla" });
    }
  }

  async addTimeline(req: Request, res: Response) {
    const { seccion, INEclave, localizacion } = req.body;
    try {
      await this.casillaInteractor.addTimeline(seccion, INEclave, localizacion);
      res.status(201).json({ message: "Timeline added successfully" });
    } catch (error) {
      res.status(500).json({ error: "Error adding timeline" });
    }
  }

  async getTimelineById(req: Request, res: Response) {
    
    const { id } = req.params;
    const match = id.match(/^(\d+)([A-Z].*)$/);

    if (!match) {
      return res.status(400).json({ error: "Formato de ID inválido" });
    }

    const seccion = parseInt(match[1], 10);  
    const INEclave = match[2];  
    
    try {
      const result = await this.casillaInteractor.getTimelineById(seccion, INEclave); 
      
      if (result) {
        res.json(result);
      } else {
        res.status(404).json({ error: "Timeline not found" });
      }
    } catch (error) {
      res.status(500).json({ error: "Error fetching timeline" });
    }
  }
}
