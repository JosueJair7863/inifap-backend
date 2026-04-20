import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Usuarios_has_roles } from './usuarios_has_roles.entity';

@Entity({ name: 'roles' })
export class Roles {
  @PrimaryGeneratedColumn('increment', { name: 'id_rol' })
  id_rol: number;

  @Column({ name: 'nombre_rol', type: 'varchar', length: 50, nullable: false })
  nombre_rol: string;

  @Column({ name: 'descripcion', type: 'varchar', length: 100 })
  descripcion: string;

  //Llave foránea de roles a usuarios has roles
  @OneToMany(
    () => Usuarios_has_roles,
    (usuariosHasRoles) => usuariosHasRoles.rol_id,
  )
  usuariosHasRoles: Usuarios_has_roles[];
}
