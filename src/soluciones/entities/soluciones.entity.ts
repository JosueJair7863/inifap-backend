import { Salidas_reactivo } from 'src/soluciones/entities/salidas_reactivo.entity';
import { Usuarios } from 'src/usuarios/entities/usuarios.entity';
import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';

export enum EstadoSolucion {
  activo = 'Activo',
  inactivo = 'Inactivo',
}

@Entity({ name: 'soluciones' })
export class Soluciones {
  @PrimaryGeneratedColumn({ name: 'id_solucion', type: 'int8' })
  id_solucion: number;

  @Column({ name: 'nombre_solucion', type: 'varchar', nullable: false })
  nombre_solucion: string;

  @Column({ name: 'lote', type: 'varchar', nullable: false })
  lote: string;

  @Column({ name: 'concentracion', type: 'varchar', nullable: false })
  concentracion: string;

  @Column({ name: 'cantidad_preparada', type: 'numeric', nullable: false })
  cantidad_preparada: number;

  @Column({ name: 'unidad', type: 'varchar', nullable: false })
  unidad: string;

  @Column({ name: 'ph', type: 'numeric', nullable: false })
  ph: number;

  @Column({ name: 'fecha_preparacion', type: 'timestamp', nullable: false })
  fecha_preparacion: Date;

  @Column({ name: 'ubicacion', type: 'varchar', nullable: false })
  ubicacion: string;

  @Column({ name: 'observaciones', type: 'varchar', nullable: true })
  observaciones: string;

  @Column({ name: 'created_at', type: 'timestamp', default: () => 'NOW()' })
  created_at: Date;

  @Column({
    name: 'estado',
    type: 'enum',
    enum: EstadoSolucion,
    default: EstadoSolucion.activo,
  })
  estado: EstadoSolucion;

  @ManyToOne(() => Usuarios, (responsable) => responsable.soluciones)
  @JoinColumn({ name: 'responsable_id', referencedColumnName: 'id_usuario' })
  responsable_id: Usuarios;

  @OneToMany(() => Salidas_reactivo, (salida) => salida.solucion_id)
  salida: Salidas_reactivo;
}
