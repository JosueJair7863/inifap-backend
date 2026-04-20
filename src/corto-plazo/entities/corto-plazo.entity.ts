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
import { Celda_temporal_cr_plazo } from './celda-temporal_cr_plazo.entity';

export enum EstadoCortoPlazo {
  no_especificado = 'No especificado',
  prox_mant = 'Próximo para mantenimiento',
  sin_mant = 'Requiere mantenimiento',
  inspeccionado = 'Inspeccionado',
  inactivo = 'Inactivo',
}

@Entity({ name: 'corto_plazo' })
export class Corto_plazo {
  @PrimaryGeneratedColumn('increment', { name: 'id_cr_plazo', type: 'int8' })
  id_cr_plazo: number;

  @Column({ name: 'fecha_ult_inspeccion', type: 'timestamp', nullable: false })
  fecha_ult_inspeccion: Date;

  @Column({ name: 'fecha_sig_inspeccion', type: 'timestamp', nullable: false })
  fecha_sig_inspeccion: Date;

  @Column({ name: 'medio_cultivo', type: 'varchar', nullable: false })
  medio_cultivo: string;

  @Column({
    name: 'concentracion_medio',
    type: 'varchar',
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

  @Column({ name: 'no_subcultivos', type: 'int4', nullable: false })
  no_subcultivos: number;

  @Column({ name: 'created_at', type: 'timestamptz', default: () => 'NOW()' })
  created_at: Date;

  @ManyToOne(
    () => Datos_pasaporte,
    (datos_pasaporte) => datos_pasaporte.corto_plazo,
  )
  @JoinColumn({ name: 'planta_id' })
  planta_id: Datos_pasaporte;

  @Column({
    name: 'estado',
    type: 'enum',
    enum: EstadoCortoPlazo,
    default: EstadoCortoPlazo.no_especificado,
  })
  estado: EstadoCortoPlazo;

  @Column({ name: 'observaciones', type: 'varchar', nullable: true })
  observaciones: string;

  @ManyToOne(() => Planograma, (planograma) => planograma.corto_plazo)
  @JoinColumn({ name: 'celda_id' })
  celda_id: Planograma;

  @ManyToOne(() => Usuarios, (usuario) => usuario.corto_plazo)
  @JoinColumn({ name: 'responsable_id' })
  responsable_id: Usuarios;

  @OneToMany(
    () => Celda_temporal_cr_plazo,
    (celda_temporal) => celda_temporal.cr_plazo_id,
  )
  celda_temporal: Celda_temporal_cr_plazo;
}
