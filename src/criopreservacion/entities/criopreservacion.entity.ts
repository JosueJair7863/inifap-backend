import { Datos_pasaporte } from 'src/datos-pasaporte/entities/datos-pasaporte.entity';
import { Usuarios } from 'src/usuarios/entities/usuarios.entity';
import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';

export enum EstadoCrio {
  no_especificado = 'No especificado',
  prox_rec = 'Próximo para recuperación',
  sin_rec = 'Requiere recuperación',
  recuperado = 'Recuperado',
  inactivo = 'Inactivo',
}

@Entity({ name: 'criopreservacion' })
export class Criopreservacion {
  @PrimaryGeneratedColumn({ name: 'id_criop', type: 'int8' })
  id_criop: number;

  @Column({ name: 'tecnica', type: 'varchar', nullable: false })
  tecnica: string;

  @Column({ name: 'tamano_explante', type: 'varchar', nullable: false })
  tamano_explante: string;

  @Column({ name: 'medio_precultivo', type: 'varchar', nullable: false })
  medio_precultivo: string;

  @Column({
    name: 'tiempo_precultivo',
    type: 'varchar',
    nullable: false,
    precision: 5,
    scale: 2,
  })
  tiempo_precultivo: string;

  @Column({
    name: 'concentracion_suc_precultivo',
    type: 'varchar',
    nullable: false,
  })
  concentracion_suc_precultivo: string;

  @Column({
    name: 'concentracion_alginato',
    type: 'varchar',
    nullable: false,
  })
  concentracion_alginato: string;

  @Column({
    name: 'concentracion_cloruro',
    type: 'varchar',
    nullable: false,
  })
  concentracion_cloruro: string;

  @Column({
    name: 'tiempo_polimerizacion',
    type: 'varchar',
    nullable: false,
  })
  tiempo_polimerizacion: string;

  @Column({
    name: 'concentracion_ls',
    type: 'varchar',
    nullable: false,
  })
  concentracion_ls: string;

  @Column({
    name: 'tiempo_ls',
    type: 'varchar',
    nullable: false,
  })
  tiempo_ls: string;

  @Column({
    name: 'concentracion_sol_recalentamiento',
    type: 'varchar',
    nullable: false,
  })
  concentracion_sol_recalentamiento: string;

  @Column({
    name: 'tiempo_sol_recalentamiento',
    type: 'varchar',
    nullable: false,
  })
  tiempo_sol_recalentamiento: string;

  @Column({ name: 'medio_recuperacion', type: 'varchar', nullable: false })
  medio_recuperacion: string;

  @Column({ name: 'rcv_recuperacion', type: 'varchar', nullable: false })
  rcv_recuperacion: string;

  @Column({ name: 'tipo_vitrificacion', type: 'varchar', nullable: false })
  tipo_vitrificacion: string;

  @Column({
    name: 'tiempo_vitrificacion',
    type: 'varchar',
    nullable: false,
  })
  tiempo_vitrificacion: string;

  @Column({
    name: 'fecha_ultima_recuperacion',
    type: 'timestamp',
    nullable: false,
  })
  fecha_ultima_recuperacion: Date;

  @Column({
    name: 'fecha_sig_recuperacion',
    type: 'timestamp',
    nullable: false,
  })
  fecha_sig_recuperacion: Date;

  @Column({
    name: 'fecha_establecimiento',
    type: 'timestamp',
    nullable: false,
  })
  fecha_establecimiento: Date;

  @Column({
    name: 'created_at',
    type: 'timestamp',
    nullable: false,
    default: () => 'NOW()',
  })
  created_at: Date;

  @Column({
    name: 'estado',
    type: 'enum',
    enum: EstadoCrio,
    default: EstadoCrio.no_especificado,
  })
  estado: EstadoCrio;

  @Column({
    name: 'observaciones',
    type: 'text',
    nullable: false,
  })
  observaciones: string;
  /**
   * Este campo es temporal y puede estar sujeto a cambios
   * Ya que, aún no se define un planograma para criopreservación
   */
  @Column({ name: 'celda', type: 'varchar', nullable: true })
  celda: string;

  /**
   * Relaciones a otras tablas
   */

  @ManyToOne(
    () => Datos_pasaporte,
    (datos_pasaporte) => datos_pasaporte.criopreservacion,
  )
  @JoinColumn({ name: 'planta_id' })
  planta_id: Datos_pasaporte;

  @ManyToOne(() => Usuarios, (usuario) => usuario.criopreserpacion)
  @JoinColumn({ name: 'responsable_id', referencedColumnName: 'id_usuario' })
  responsable_id: Usuarios;
}
