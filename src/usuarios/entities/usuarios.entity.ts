import { Exclude, Type } from 'class-transformer';
import { Corto_plazo } from 'src/corto-plazo/entities/corto-plazo.entity';
import { Crecimiento_minimo } from 'src/crecimiento-minimo/entities/crecimiento-minimo.entity';
import { Criopreservacion } from 'src/criopreservacion/entities/criopreservacion.entity';
import { Historial_mantenimientos } from 'src/historial-mantenimiento/entities/historial-matentenimiento.entity';
import { ImgUs } from 'src/img-us/entities/img-us.entity';
import { Reactivos } from 'src/reactivos/entities/reactivos.entity';
import { Usuarios_has_roles } from 'src/roles/entities/usuarios_has_roles.entity';
import { Soluciones } from 'src/soluciones/entities/soluciones.entity';
import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';

@Entity({ name: 'usuarios' })
export class Usuarios {
  @PrimaryGeneratedColumn('increment', { name: 'id_usuario' })
  id_usuario: number;

  @Column({ name: 'nombres', type: 'varchar', length: 100, nullable: false })
  nombres: string;

  @Column({ name: 'apellidos', type: 'varchar', length: 100, nullable: false })
  apellidos: string;

  @Column({
    name: 'username',
    type: 'varchar',
    length: 50,
    unique: true,
    nullable: false,
  })
  username: string;

  @Column({ name: 'password', type: 'text', nullable: false })
  @Exclude()
  password: string;

  @Column({
    name: 'email',
    type: 'varchar',
    length: 100,
    unique: true,
  })
  email: string;

  @Column({
    name: 'telefono',
    type: 'varchar',
    length: 10,
  })
  telefono: string;
  @Column({ name: 'activo', type: 'boolean', default: true })
  activo: boolean;

  @Column({
    name: 'created_at',
    type: 'timestamp',
    default: () => 'CURRENT_TIMESTAMP',
  })
  created_at: Date;

  //Llave foránea de usuarios a usuarios has roles M:M
  @OneToMany(
    () => Usuarios_has_roles,
    (usuariosHasRoles) => usuariosHasRoles.usuario_id,
  )
  @Type(() => Usuarios_has_roles)
  usuariosHasRoles: Usuarios_has_roles[];

  @OneToMany(() => Historial_mantenimientos, (hm) => hm.responsable_id)
  historial_mantenimientos: Historial_mantenimientos[];

  @OneToMany(
    () => Crecimiento_minimo,
    (crecimiento_minimo) => crecimiento_minimo.responsable_id,
  )
  cr_min: Crecimiento_minimo;

  @OneToMany(() => Criopreservacion, (criop) => criop.responsable_id)
  criopreserpacion: Criopreservacion;

  @OneToMany(() => Corto_plazo, (corto_plazo) => corto_plazo.responsable_id)
  corto_plazo: Corto_plazo;

  @OneToMany(() => Soluciones, (solucion) => solucion.responsable_id)
  soluciones: Soluciones;

  @OneToMany(() => Reactivos, (reac) => reac.investigador_id)
  reactivo: Reactivos[];

  @OneToMany(() => ImgUs, (img) => img.usuario_id)
  img_us: ImgUs;
}
