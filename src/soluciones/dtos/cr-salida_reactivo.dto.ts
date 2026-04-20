import { IsArray, IsNotEmpty } from 'class-validator';
import { Reactivos } from 'src/reactivos/entities/reactivos.entity';
import { Soluciones } from '../entities/soluciones.entity';

export class SalidaReactivoDto {
  @IsArray()
  @IsNotEmpty()
  reactivos: Reactivos[];

  @IsArray()
  @IsNotEmpty()
  cantidades_utilizadas: number[];

  @IsNotEmpty()
  solucion: Soluciones;
}
