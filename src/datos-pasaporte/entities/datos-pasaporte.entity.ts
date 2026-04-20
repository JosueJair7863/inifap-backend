import { Corto_plazo } from 'src/corto-plazo/entities/corto-plazo.entity';
import { Crecimiento_minimo } from 'src/crecimiento-minimo/entities/crecimiento-minimo.entity';
import { Criopreservacion } from 'src/criopreservacion/entities/criopreservacion.entity';
import { Historial_mantenimientos } from 'src/historial-mantenimiento/entities/historial-matentenimiento.entity';
import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';

export enum Grado_peligro_red_list {
  en_peligro = 'En peligro',
  vulnerable = 'Vulnerable',
  casi_amenazado = 'Casi amenazado',
  no_evaluado = 'No evaluado',
}

export enum Grado_peligro_nom059 {
  peligro = 'Peligro de extinción',
  amenazado = 'Amenazado',
  prot_esp = 'Sujeto a protección especial',
  no_evaluado = 'No evaluado',
}

export enum UsosEnum {
  alimento = 'Alimento',
  destilado = 'Destilado',
  medicinal = 'Medicinal',
  ornamental = 'Ornamental',
  otro = 'Otro',
}

@Entity({ name: 'datos_pasaporte' })
export class Datos_pasaporte {
  @PrimaryGeneratedColumn({ name: 'id_dato', type: 'int8' })
  id_dato: number;

  @Column({
    name: 'numero_trazabilidad',
    type: 'varchar',
    length: 50,
    unique: true,
    nullable: false,
  })
  numero_trazabilidad: string;

  @Column({ name: 'etiqueta', type: 'varchar', length: 20 })
  etiqueta: string;

  @Column({
    name: 'numero_previo_CNRG',
    type: 'varchar',
    length: 50,
    nullable: true,
  })
  numero_previo_CNRG: string;

  @Column({ name: 'familia', type: 'varchar', length: 100, nullable: false })
  familia: string;

  @Column({ name: 'genero', type: 'varchar', length: 100, nullable: false })
  genero: string;

  @Column({ name: 'especie', type: 'varchar', length: 100, nullable: false })
  especie: string;

  @Column({ name: 'subespecie', type: 'varchar', length: 100, nullable: true })
  subespecie: string;

  @Column({ name: 'variedad', type: 'varchar', length: 100, nullable: true })
  variedad: string;

  @Column({ name: 'raza', type: 'varchar', length: 100, nullable: true })
  raza: string;

  @Column({ name: 'madre', type: 'varchar', length: 100, nullable: true })
  madre: string;

  @Column({ name: 'padre', type: 'varchar', length: 100, nullable: true })
  padre: string;

  @Column({
    name: 'nombre_comun',
    type: 'varchar',
    length: 100,
    nullable: false,
  })
  nombre_comun: string;
  @Column({
    name: 'nombre_cientifico',
    type: 'varchar',
    length: 100,
    nullable: false,
  })
  nombre_cientifico: string;

  @Column({ name: 'latitud', type: 'numeric', nullable: false })
  latitud: number;

  @Column({ name: 'longitud', type: 'numeric', nullable: false })
  longitud: number;

  @Column({ name: 'localidad', type: 'varchar', nullable: true })
  localidad: string;

  @Column({ name: 'municipio', type: 'varchar', length: 100, nullable: false })
  municipio: string;

  @Column({ name: 'estado', type: 'varchar', length: 50, nullable: false })
  estado: string;

  @Column({ name: 'pais', type: 'varchar', length: 50, nullable: false })
  pais: string;

  @Column({ name: 'colector', type: 'varchar', length: 100, nullable: false })
  colector: string;

  @Column({ name: 'fecha_colecta', type: 'timestamp', nullable: false })
  fecha_colecta: Date;

  @Column({
    name: 'tipo_muestra',
    type: 'varchar',
    length: 100,
    nullable: false,
  })
  tipo_muestra: string;

  @Column({ name: 'unidad', type: 'varchar', length: 50, nullable: false })
  unidad: string;

  @Column({ name: 'cantidad', type: 'int4', nullable: false })
  cantidad: number;

  @Column({ name: 'viabilidad', type: 'varchar', length: 100, nullable: false })
  viabilidad: string;

  @Column({ name: 'fecha_recepcion', type: 'timestamp', nullable: false })
  fecha_recepcion: Date;

  @Column({
    name: 'ingreso_coleccion',
    type: 'bool',
    nullable: false,
    default: false,
  })
  ingreso_coleccion: boolean;

  @Column({
    name: 'fecha_ingreso_coleccion',
    type: 'timestamp',
    nullable: false,
  })
  fecha_ingreso_coleccion: Date;

  @Column({
    name: 'observaciones',
    type: 'varchar',
    length: 255,
    nullable: true,
  })
  observaciones: string;

  @Column({
    name: 'caracterizacion',
    type: 'varchar',
    length: 100,
    nullable: true,
  })
  caracterizacion: string;

  @Column({
    name: 'esquema_deposito',
    type: 'varchar',
    length: 100,
    nullable: false,
  })
  esquema_deposito: string;

  @Column({ name: 'subsistema', type: 'varchar', length: 100, nullable: false })
  subsistema: string;

  @Column({
    name: 'grado_peligro_red_list',
    type: 'varchar',
    length: 45,
    nullable: true,
  })
  grado_peligro_red_list: Grado_peligro_red_list;

  @Column({
    name: 'grado_peligro_nom059',
    type: 'varchar',
    length: 45,
    nullable: true,
  })
  grado_peligro_nom059: Grado_peligro_nom059;

  @Column({
    name: 'uso',
    type: 'enum',
    enum: UsosEnum,
    nullable: false,
  })
  uso: UsosEnum;

  @Column({
    name: 'proyecto_asociado',
    type: 'varchar',
    length: 100,
    nullable: true,
  })
  proyecto_asociado: string;

  @Column({ name: 'activo', type: 'bool', default: true })
  activo: boolean;

  @Column({
    name: 'created_at',
    type: 'timestamp',
    default: () => 'CURRENT_TIMESTAMP',
  })
  created_at: Date;

  @OneToMany(
    () => Crecimiento_minimo,
    (crecimiento_minimo) => crecimiento_minimo.planta_id,
  )
  cr_min: Crecimiento_minimo;

  @OneToMany(() => Historial_mantenimientos, (hm) => hm.planta_id)
  historialMantenimientos: Historial_mantenimientos[];

  @OneToMany(() => Criopreservacion, (criop) => criop.planta_id)
  criopreservacion: Criopreservacion;

  @OneToMany(() => Corto_plazo, (corto_plazo) => corto_plazo.planta_id)
  corto_plazo: Corto_plazo;
}
