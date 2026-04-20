import { Usuarios } from 'src/usuarios/entities/usuarios.entity';
import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Salidas_reactivo } from '../../soluciones/entities/salidas_reactivo.entity';
import { Mermas_reactivo } from './mermas_reactivo.entity';
import { ClassSerializerInterceptor, UseInterceptors } from '@nestjs/common';

export enum EstadoReactivo {
  disponible = 'Disponible',
  por_agotarse = 'Por agotarse',
  agotado = 'Agotado',
  inactivo = 'Inactivo',
  no_especificado = 'No especificado',
}
@UseInterceptors(ClassSerializerInterceptor)
@Entity({ name: 'reactivos' })
export class Reactivos {
  @PrimaryGeneratedColumn({ name: 'id_reactivo', type: 'int8' })
  id_reactivo: number;

  @Column({ name: 'nombre_reactivo', type: 'varchar', nullable: false })
  nombre_reactivo: string;

  @Column({ name: 'lote', type: 'varchar', nullable: false })
  lote: string;

  @Column({ name: 'fecha_caducidad', type: 'timestamp', nullable: false })
  fecha_caducidad: Date;

  @Column({
    name: 'estado',
    type: 'enum',
    enum: EstadoReactivo,
    nullable: false,
    default: EstadoReactivo.no_especificado,
  })
  estado: EstadoReactivo;

  @Column({
    name: 'cantidad',
    type: 'numeric',
    nullable: false,
    precision: 10,
    scale: 2,
  })
  cantidad: number;

  @Column({ name: 'unidad', type: 'varchar', nullable: false })
  unidad: string;

  @Column({ name: 'ubicacion', type: 'varchar', nullable: false })
  ubicacion: string;

  @Column({ name: 'observaciones', type: 'varchar', nullable: true })
  observaciones: string;

  @Column({ name: 'created_at', type: 'timestamp', default: () => 'NOW()' })
  created_at: Date;

  @Column({ name: 'proyecto_asociado', type: 'varchar', nullable: false })
  proyecto_asociado: string;

  @ManyToOne(() => Usuarios, (us) => us.reactivo)
  @JoinColumn({ name: 'investigador_id' })
  investigador_id: Usuarios;

  @OneToMany(() => Salidas_reactivo, (salida) => salida.reactivo_id)
  salida: Salidas_reactivo;

  @OneToMany(() => Mermas_reactivo, (merma) => merma.reactivo_id)
  merma: Mermas_reactivo;
}
