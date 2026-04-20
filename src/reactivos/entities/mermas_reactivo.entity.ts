import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Reactivos } from './reactivos.entity';

@Entity({ name: 'mermas_reactivo' })
export class Mermas_reactivo {
  @PrimaryGeneratedColumn({ name: 'id_merma', type: 'int8' })
  id_merma: number;

  @Column({ name: 'cantidad_merma', type: 'numeric', nullable: false })
  cantidad_merma: number;

  @Column({ name: 'unidad', type: 'text', nullable: false })
  unidad: string;

  @Column({ name: 'observaciones', type: 'text', nullable: false })
  observaciones: string;

  @Column({ name: 'fecha_termino', type: 'timestamp', nullable: false })
  fecha_termino: Date;

  @Column({ name: 'created_at', type: 'timestamp', default: () => 'NOW()' })
  created_at: Date;

  @ManyToOne(() => Reactivos, (react) => react.merma)
  @JoinColumn({ name: 'reactivo_id' })
  reactivo_id: Reactivos;
}
