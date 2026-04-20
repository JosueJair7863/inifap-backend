import { ClassSerializerInterceptor, UseInterceptors } from '@nestjs/common';
import { Corto_plazo } from 'src/corto-plazo/entities/corto-plazo.entity';
import { Crecimiento_minimo } from 'src/crecimiento-minimo/entities/crecimiento-minimo.entity';
import { Criopreservacion } from 'src/criopreservacion/entities/criopreservacion.entity';
import { Datos_pasaporte } from 'src/datos-pasaporte/entities/datos-pasaporte.entity';
import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';

/**
 * protocolos_general
 *
 * Esta tabla/entidad se encarga de tener las relaciones de todos los
 * protocolos de conservación a los que está sometido una planta
 * en un solo lugar.
 *
 * Esta tabla no maneja el registro ni la edición directa por el usuario.
 * Los registros de esta tabla serán agregados o modificados conforme se
 * registre una planta/semilla nueva a la base de datos y una planta/semilla
 * existente se agregue a un protocolo de conservación (corto plazo,
 * crecimiento mínimo, criopreservación y duplicado).
 *
 * Si la relación no existe y tiene valor null, es decir,
 * la planta no está bajo un protocolo de conservación, entonces en el front
 * debe imprimir o marcar "No"
 *
 * De lo contrario, marcar "Sí" y en el botón de "Ver", mostrar toda la información
 * sobre la planta en ese protocolo.
 *
 */
@UseInterceptors(ClassSerializerInterceptor)
@Entity({ name: 'protocolos_general' })
export class Protocolos_general {
  @PrimaryGeneratedColumn({ name: 'id_prt_gen', type: 'int8' })
  id_prt_gen: number;

  @Column({ name: 'duplicado', type: 'bool', default: false })
  duplicado: boolean;

  @Column({ name: 'created_at', type: 'timestamp', default: () => 'NOW()' })
  created_at: Date;

  @ManyToOne(() => Datos_pasaporte, (planta) => planta.id_dato)
  @JoinColumn({ name: 'planta_id' })
  planta_id: Datos_pasaporte;

  @ManyToOne(() => Crecimiento_minimo, (crMin) => crMin.id_cr_min)
  @JoinColumn({ name: 'cr_min', referencedColumnName: 'id_cr_min' })
  cr_min?: Crecimiento_minimo;

  @ManyToOne(() => Criopreservacion, (criop) => criop.id_criop)
  @JoinColumn({ name: 'criop', referencedColumnName: 'id_criop' })
  criop?: Criopreservacion;

  @ManyToOne(() => Corto_plazo, (corto_plazo) => corto_plazo.id_cr_plazo)
  @JoinColumn({ name: 'corto_plazo', referencedColumnName: 'id_cr_plazo' })
  corto_plazo?: Corto_plazo;
}
