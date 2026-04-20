import { Datos_pasaporte } from 'src/datos-pasaporte/entities/datos-pasaporte.entity';
import { Usuarios } from 'src/usuarios/entities/usuarios.entity';
import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';

export enum Protocolos {
  criopreservacion = 'Criopreservación',
  corto_plazo = 'Corto plazo',
  crecimiento_minimo = 'Crecimiento mínimo',
}
export enum TipoMant {
  correctivo = 'Correctivo',
  preventivo = 'Preventivo',
}

/**
 * Esta tabla es encargada de registrar cada mantenimiento realizado
 * a una planta. Ya sea sobre un protocolo de Corto plazo, Crecimiento
 * mínimo o criopreservación.
 */
@Entity({ name: 'historial_mantenimientos' })
export class Historial_mantenimientos {
  @PrimaryGeneratedColumn({ name: 'id_mantenimiento', type: 'int8' })
  id_mantenimiento: number;
  @Column({ name: 'descripcion', type: 'text', nullable: true })
  descripcion: string;
  @Column({ name: 'observaciones', type: 'text', nullable: true })
  observaciones: string;
  @Column({ name: 'protocolo', type: 'enum', enum: Protocolos })
  protocolo: Protocolos;
  @Column({ name: 'tipo', type: 'enum', enum: TipoMant })
  tipo: TipoMant;
  @Column({ name: 'fecha', type: 'timestamp', default: () => 'NOW()' })
  fecha: Date;
  @ManyToOne(() => Datos_pasaporte, (planta) => planta.historialMantenimientos)
  @JoinColumn({ name: 'planta_id', referencedColumnName: 'id_dato' })
  planta_id: Datos_pasaporte;
  @ManyToOne(() => Usuarios, (usuario) => usuario.historial_mantenimientos)
  @JoinColumn({ name: 'responsable_id', referencedColumnName: 'id_usuario' })
  responsable_id: Usuarios;
}
