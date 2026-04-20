import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Corto_plazo } from './corto-plazo.entity';
import { Planograma } from 'src/planograma/entities/planograma.entity';

@Entity({ name: 'celda_temporal_cr_plazo' })
export class Celda_temporal_cr_plazo {
  @PrimaryGeneratedColumn({ name: 'id_crplazo_celda', type: 'int8' })
  id_crplazo_celda: number;

  @ManyToOne(() => Corto_plazo, (cr_plazo) => cr_plazo.celda_temporal)
  @JoinColumn({ name: 'cr_plazo_id' })
  cr_plazo_id: Corto_plazo;

  @ManyToOne(() => Planograma, (celda) => celda.cr_plazo_id)
  @JoinColumn({ name: 'celda_id' })
  celda_id: Planograma;

  @Column({ name: 'created_at', type: 'timestamp', default: () => 'NOW()' })
  created_at: Date;
}
