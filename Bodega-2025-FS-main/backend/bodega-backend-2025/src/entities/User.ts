import { Permission } from "../types";

export default class User {
  constructor(
    public readonly nombre: string,
    public readonly username: string,
    public readonly origen?: number | string,
    public readonly adscripcion?: number | string,
    public readonly area?: string,
    public readonly permisos?: Permission[]
  ) {}
}
