import { Celda_temporal_cr_plazo } from 'src/corto-plazo/entities/celda-temporal_cr_plazo.entity';
import { Corto_plazo } from 'src/corto-plazo/entities/corto-plazo.entity';
import { Celda_temporal_cr_min } from 'src/crecimiento-minimo/entities/celda_temporal_cr_min.entity';
import { Crecimiento_minimo } from 'src/crecimiento-minimo/entities/crecimiento-minimo.entity';
import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';

@Entity({ name: 'planograma' })
export class Planograma {
  @PrimaryGeneratedColumn('increment', { name: 'id_celda' })
  id_celda: number;

  @Column({ name: 'cuarto', type: 'varchar', nullable: false })
  cuarto: string;

  @Column({ name: 'anaquel', type: 'varchar', nullable: false })
  anaquel: string;

  @Column({ name: 'sector', type: 'varchar', nullable: false })
  sector: string;

  @Column({ name: 'fila', type: 'varchar', nullable: false })
  fila: string;

  @Column({ name: 'no_celda', type: 'varchar', nullable: false })
  no_celda: string;

  @Column({ name: 'created_at', type: 'timestamp', default: () => 'NOW()' })
  created_at: Date;

  @OneToMany(() => Corto_plazo, (corto_plazo) => corto_plazo.celda_id)
  corto_plazo: Corto_plazo[];

  @OneToMany(() => Celda_temporal_cr_plazo, (cr_plazo) => cr_plazo.celda_id)
  cr_plazo_id: Celda_temporal_cr_plazo[]; //Para la celda extra

  @OneToMany(() => Celda_temporal_cr_min, (cr_min) => cr_min.celda_id)
  cr_min_id: Celda_temporal_cr_min[]; //Para la celda extra

  @OneToMany(
    () => Crecimiento_minimo,
    (crecimiento_minimo) => crecimiento_minimo.celda_id,
  )
  cr_min: Crecimiento_minimo[];
}
