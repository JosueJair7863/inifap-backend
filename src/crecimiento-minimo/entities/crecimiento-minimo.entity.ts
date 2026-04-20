import { Datos_pasaporte } from 'src/datos-pasaporte/entities/datos-pasaporte.entity';
import { Planograma } from 'src/planograma/entities/planograma.entity';
import { Usuarios } from 'src/usuarios/entities/usuarios.entity';
import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Celda_temporal_cr_min } from './celda_temporal_cr_min.entity';

export enum EstadoCrMin {
  no_especificado = 'No especificado',
  prox_mant = 'Próximo para mantenimiento',
  sin_mant = 'Requiere mantenimiento',
  inspeccionado = 'Inspeccionado',
  inactivo = 'Inactivo',
}

@Entity({ name: 'crecimiento_minimo' })
export class Crecimiento_minimo {
  @PrimaryGeneratedColumn('increment', { name: 'id_cr_min', type: 'int8' })
  id_cr_min: number;

  @Column({ name: 'medio_cultivo', type: 'varchar', nullable: false })
  medio_cultivo: string;

  @Column({
    name: 'concentracion_medio',
    type: 'varchar',
    precision: 5,
    scale: 2,
    nullable: false,
  })
  concentracion_medio: string;

  @Column({ name: 'fuente_carbono', type: 'varchar', nullable: false })
  fuente_carbono: string;

  @Column({
    name: 'concentracion_fuente_carbono',
    type: 'varchar',
  })
  concentracion_fuente_carbono: string;

  @Column({
    name: 'temperatura_incubacion',
    type: 'varchar',
    nullable: false,
  })
  temperatura_incubacion: string;

  @Column({ name: 'periodo_conservacion', type: 'varchar', nullable: false })
  periodo_conservacion: string;

  @Column({
    name: 'cm_fecha_establecimiento',
    type: 'timestamp',
    nullable: false,
  })
  cm_fecha_establecimiento: Date;

  @Column({ name: 'ultimo_subcultivo', type: 'timestamp', nullable: false })
  ultimo_subcultivo: Date;

  @Column({ name: 'siguiente_subcultivo', type: 'timestamp', nullable: false })
  siguiente_subcultivo: Date;

  @Column({ name: 'no_subcultivos', type: 'int4', nullable: false })
  no_subcultivos: number;

  @Column({ name: 'created_at', type: 'timestamptz', default: () => 'NOW()' })
  created_at: Date;

  @ManyToOne(() => Datos_pasaporte, (datos_pasaporte) => datos_pasaporte.cr_min)
  @JoinColumn({ name: 'planta_id', referencedColumnName: 'id_dato' })
  planta_id: Datos_pasaporte;

  @Column({
    name: 'estado',
    type: 'enum',
    enum: EstadoCrMin,
    default: EstadoCrMin.no_especificado,
  })
  estado: EstadoCrMin;

  @Column({ name: 'observaciones', type: 'varchar', nullable: true })
  observaciones: string;

  @ManyToOne(() => Planograma, (planograma) => planograma.cr_min)
  @JoinColumn({ name: 'celda_id' })
  celda_id: Planograma;

  @ManyToOne(() => Usuarios, (usuario) => usuario.cr_min)
  @JoinColumn({ name: 'responsable_id', referencedColumnName: 'id_usuario' })
  responsable_id: Usuarios;

  @OneToMany(
    () => Celda_temporal_cr_min,
    (celda_temporal) => celda_temporal.cr_min_id,
  )
  celda_temporal: Celda_temporal_cr_min;
}
