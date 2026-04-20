import { Usuarios } from 'src/usuarios/entities/usuarios.entity';
import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Roles } from './roles.entity';
import { Exclude } from 'class-transformer';

@Entity({ name: 'usuarios_has_roles' })
export class Usuarios_has_roles {
  @PrimaryGeneratedColumn({ name: 'id_us_rol' })
  id_us_rol: number;

  //Llave foránea de usuarios
  @ManyToOne(() => Usuarios, (usuario) => usuario.usuariosHasRoles, {
    onDelete: 'NO ACTION',
    onUpdate: 'NO ACTION',
  })
  @JoinColumn({ name: 'usuario_id' })
  @Exclude({ toPlainOnly: true })
  usuario_id: Usuarios;

  //Llave foránea de roles
  @ManyToOne(() => Roles, (rol) => rol.usuariosHasRoles, {
    onDelete: 'NO ACTION',
    onUpdate: 'NO ACTION',
  })
  @JoinColumn({ name: 'rol_id' })
  rol_id: Roles;

  @Column({ name: 'fecha_expiracion', type: 'timestamp', nullable: true })
  fecha_expiracion: Date;

  @ManyToOne(() => Usuarios, (responsable) => responsable.id_usuario, {
    nullable: true,
  })
  @JoinColumn({ name: 'responsable_id' })
  responsable_id: Usuarios;
}

export type Usuario_has_roles = {
  id_us_rol: number;
  usuario_id: Usuarios;
  rol_id: Roles[];
  fecha_expiracion?: Date | null;
  responsable_id?: Usuarios | null;
};

export type Role = {
  id_rol: number;
  nombre_rol: string;
  descripcion: string;
};
