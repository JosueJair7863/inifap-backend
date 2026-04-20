import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Usuarios } from 'src/usuarios/entities/usuarios.entity';
import { Repository } from 'typeorm';
import {
  Usuario_has_roles,
  Usuarios_has_roles,
} from './entities/usuarios_has_roles.entity';
import { Roles } from './entities/roles.entity';

@Injectable()
export class RolesService {
  constructor(
    @InjectRepository(Usuarios_has_roles)
    private readonly usHrolRepository: Repository<Usuarios_has_roles>,
    @InjectRepository(Roles)
    private readonly rolesRepository: Repository<Roles>,
    @InjectRepository(Usuarios)
    private readonly usuariosRepository: Repository<Usuarios>,
  ) {}

  async getRoles() {
    try {
      const roles = await this.rolesRepository.find();

      if (!roles) {
        throw new HttpException(
          'No se encontraro los roles, error en la bd',
          HttpStatus.NOT_FOUND,
        );
      }

      return roles;
    } catch (error) {
      console.error('Error al encontrar los roles:', error);
      throw new HttpException(
        error.message || 'Error interno al obtener roles',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async getUsuarioWRoles(id_usuario: number): Promise<Usuario_has_roles> {
    // 1) traemos todos los registros de usuario‑roles para ese usuario
    const registros = await this.usHrolRepository.find({
      where: { usuario_id: { id_usuario: id_usuario } },
      relations: ['rol_id', 'usuario_id', 'responsable_id'],
    });

    // 2) si no hay ninguno, lanzamos un 404
    if (registros.length === 0) {
      throw new HttpException(
        `No se encontraron roles para el usuario ${id_usuario}`,
        HttpStatus.NOT_FOUND,
      );
    }

    // 3) armamos el objeto agrupando todos los roles
    const primera = registros[0];
    const usuario: Usuarios = primera.usuario_id;
    const responsable: Usuarios | null = primera.responsable_id || null;
    const fecha_expiracion: Date | null = primera.fecha_expiracion || null;

    // recogemos todos los roles en un array
    const roles: Roles[] = registros.map((r) => r.rol_id);

    // 4) devolvemos el objeto con la forma Usuario_has_roles
    return {
      id_us_rol: primera.id_us_rol, // podrías optar por null o dejar el primero
      usuario_id: usuario,
      rol_id: roles,
      fecha_expiracion,
      responsable_id: responsable,
    };
  }

  async getUsuariosWRoles() {
    try {
      const usuariosRaw = await this.usHrolRepository.find({
        relations: ['rol_id', 'usuario_id', 'responsable_id'],
      });

      const agrupados: Usuario_has_roles[] = [];

      usuariosRaw.forEach((registro) => {
        const existente = agrupados.find(
          (u) => u.usuario_id.id_usuario === registro.usuario_id.id_usuario,
        );

        if (existente) {
          existente.rol_id.push(registro.rol_id);
        } else {
          agrupados.push({
            id_us_rol: registro.id_us_rol,
            usuario_id: registro.usuario_id,
            rol_id: [registro.rol_id],
            fecha_expiracion: registro.fecha_expiracion || null,
            responsable_id: registro.responsable_id || null,
          });
        }
      });

      return agrupados;
    } catch (error) {
      console.error('Error al encontrar los roles del usuario:', error);
      throw new HttpException(
        error.message || 'Error interno al obtener roles de un usuario',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
  async getUsuariosRolesSeparados() {
    try {
      const rolesUsuario = await this.usHrolRepository.find({
        relations: ['rol_id', 'usuario_id', 'responsable_id'],
      });

      if (rolesUsuario.length === 0) {
        throw new HttpException(
          'No se encontraron roles asignados al usuario',
          HttpStatus.NOT_FOUND,
        );
      }

      // Transformar cada registro para eliminar la propiedad "password" del objeto usuario_id
      const rolesUsuarioClean = rolesUsuario.map((userRole) => {
        // Clonar el objeto para no modificar la entidad original (opcional)
        const cleanedUserRole = { ...userRole };
        if (cleanedUserRole.usuario_id) {
          // Clonar el objeto usuario y eliminar la propiedad password
          // eslint-disable-next-line @typescript-eslint/no-unused-vars
          const { password, ...usuarioSinPassword } =
            cleanedUserRole.usuario_id;
          cleanedUserRole.usuario_id =
            usuarioSinPassword as typeof cleanedUserRole.usuario_id;
        }
        return cleanedUserRole;
      });

      return rolesUsuarioClean;
    } catch (error) {
      console.error('Error al encontrar los roles del usuario:', error);
      throw new HttpException(
        error.message || 'Error interno al obtener roles de un usuario',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async getUsuarioRolesSeparados(id_usuario: number) {
    try {
      const rolesUsuario = await this.usHrolRepository.find({
        where: { usuario_id: { id_usuario: id_usuario } },
        relations: ['rol_id', 'usuario_id', 'responsable_id'],
      });

      if (rolesUsuario.length === 0) {
        throw new HttpException(
          'No se encontraron roles asignados al usuario',
          HttpStatus.NOT_FOUND,
        );
      }

      // Transformar cada registro para eliminar la propiedad "password" del objeto usuario_id
      const rolesUsuarioClean = rolesUsuario.map((userRole) => {
        // Clonar el objeto para no modificar la entidad original (opcional)
        const cleanedUserRole = { ...userRole };
        if (cleanedUserRole.usuario_id) {
          // Clonar el objeto usuario y eliminar la propiedad password
          // eslint-disable-next-line @typescript-eslint/no-unused-vars
          const { password, ...usuarioSinPassword } =
            cleanedUserRole.usuario_id;
          cleanedUserRole.usuario_id =
            usuarioSinPassword as typeof cleanedUserRole.usuario_id;
        }
        return cleanedUserRole;
      });

      return rolesUsuarioClean;
    } catch (error) {
      console.error('Error al encontrar los roles del usuario:', error);
      throw new HttpException(
        error.message || 'Error interno al obtener roles de un usuario',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async getRolesByUsuario(id_usuario: number) {
    try {
      const rolesUsuario = await this.usHrolRepository.find({
        where: { usuario_id: { id_usuario: id_usuario } },
        relations: ['rol_id', 'usuario_id', 'responsable_id'],
      });

      if (rolesUsuario.length === 0) {
        throw new HttpException(
          'No se encontraron roles asignados al usuario',
          HttpStatus.NOT_FOUND,
        );
      }

      return rolesUsuario.map((userRole) => {
        return {
          rol_id: userRole.rol_id,
          responsable_id: userRole.responsable_id,
          fecha_expiracion: userRole.fecha_expiracion,
        };
      });
    } catch (error) {
      console.error('Error al encontrar los roles del usuario:', error);
      throw new HttpException(
        error.message || 'Error interno al obtener roles de un usuario',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async asignarRolAUsuario(id_usuario: number, nombre_rol: string) {
    try {
      // Buscar el usuario existente
      const usuario = await this.usuariosRepository.findOne({
        where: { id_usuario: id_usuario },
      });

      if (!usuario) {
        throw new HttpException('Usuario no encontrado', HttpStatus.NOT_FOUND);
      }

      // Buscar el rol existente
      const rol = await this.rolesRepository.findOne({
        where: { nombre_rol: nombre_rol },
      });

      if (!rol) {
        throw new HttpException('Rol no encontrado', HttpStatus.NOT_FOUND);
      }

      // Verificar si la relación ya existe
      const relacionExistente = await this.usHrolRepository.findOne({
        where: { usuario_id: usuario, rol_id: rol },
      });

      if (relacionExistente) {
        throw new HttpException(
          'El usuario ya tiene este rol asignado',
          HttpStatus.CONFLICT,
        );
      }

      // Crear la nueva relación
      const nuevaRelacion = this.usHrolRepository.create({
        usuario_id: usuario,
        rol_id: rol,
      });

      // Guardar en la base de datos
      await this.usHrolRepository.save(nuevaRelacion);

      return nuevaRelacion;
    } catch (error) {
      console.error('Error al asignar rol al usuario:', error);
      throw new HttpException(
        error.message || 'Error interno al asignar el rol',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
