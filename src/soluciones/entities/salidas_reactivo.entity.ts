import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Reactivos } from '../../reactivos/entities/reactivos.entity';
import { Soluciones } from 'src/soluciones/entities/soluciones.entity';

@Entity({ name: 'salidas_reactivo' })
export class Salidas_reactivo {
  @PrimaryGeneratedColumn({ name: 'id_salida', type: 'int8' })
  id_salida: number;

  @Column({ name: 'cantidad_utilizada', type: 'numeric', nullable: false })
  cantidad_utilizada: number;

  @Column({ name: 'created_at', type: 'timestamp', default: () => 'NOW()' })
  created_at: Date;

  @ManyToOne(() => Reactivos, (reac) => reac.salida)
  @JoinColumn({ name: 'reactivo_id' })
  reactivo_id: Reactivos;

  @ManyToOne(() => Soluciones, (solucion) => solucion.salida)
  @JoinColumn({ name: 'solucion_id' })
  solucion_id: Soluciones;
}
