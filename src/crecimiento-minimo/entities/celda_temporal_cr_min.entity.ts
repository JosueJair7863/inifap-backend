import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Crecimiento_minimo } from './crecimiento-minimo.entity';
import { Planograma } from 'src/planograma/entities/planograma.entity';

@Entity({ name: 'celda_temporal_crmin' })
export class Celda_temporal_cr_min {
  @PrimaryGeneratedColumn({ name: 'id_crmin_celda', type: 'int8' })
  id_crmin_celda: number;

  @ManyToOne(() => Crecimiento_minimo, (cr_min) => cr_min.celda_temporal)
  @JoinColumn({ name: 'cr_min_id' })
  cr_min_id: Crecimiento_minimo;

  @ManyToOne(() => Planograma, (celda) => celda.cr_min_id)
  @JoinColumn({ name: 'celda_id' })
  celda_id: Planograma;

  @Column({ name: 'created_at', type: 'timestamp', default: () => 'NOW()' })
  created_at: Date;
}
