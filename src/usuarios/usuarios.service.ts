import {
  HttpException,
  HttpStatus,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Usuarios } from './entities/usuarios.entity';
import { In, Repository, UpdateResult } from 'typeorm';
import { CrearUsuarioDto } from './dtos/crear_usuario.dto';
import * as bcrypt from 'bcrypt';
import { RolesService } from 'src/roles/roles.service';
import { UpUsuarioDTO } from './dtos/up_usuario.dto';
import { Usuarios_has_roles } from 'src/roles/entities/usuarios_has_roles.entity';
import { CrUsuarioTemporalDto } from './dtos/crear_usuario_temporal.dto';
import { Roles } from 'src/roles/entities/roles.entity';

@Injectable()
export class UsuariosService {
  constructor(
    @InjectRepository(Usuarios)
    private readonly usuariosRepository: Repository<Usuarios>,
    @InjectRepository(Usuarios_has_roles)
    private readonly usuarioHasRolesRepository: Repository<Usuarios_has_roles>,
    @InjectRepository(Roles)
    private readonly rolesRepository: Repository<Roles>,
    private readonly rolesService: RolesService,
  ) {}

  async getUsuarios() {
    try {
      const usuarios = await this.usuariosRepository.find();

      if (!usuarios) {
        throw new HttpException(
          'No se encontraron usuarios en la bd',
          HttpStatus.NOT_FOUND,
        );
      }
      return usuarios;
    } catch (error) {
      console.error(error);
      throw new HttpException(
        'Ocurrio un error al intentar obtener los usuarios',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
  async encontrarUsuario(id: number) {
    try {
      const usF = this.usuariosRepository.findOne({
        where: { id_usuario: id },
      });

      if (!usF) {
        throw new HttpException(
          'No se encontró el usuario',
          HttpStatus.NOT_FOUND,
        );
      }

      return usF;
    } catch (error) {
      console.error(error);
      throw new HttpException(
        'Error en el servidor al intentar consultar un usuario',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * Sirve para encontrar un usuario por medio del username.
   * Esta función es necesaria para el login, ya que el usuario
   * ingresa su username para iniciar sesión
   * @param username Username para encontrar usuario
   * @returns Usuario encontrado por username
   */
  async encontrarUsuarioPorUs(username: string) {
    try {
      const usF = this.usuariosRepository.findOne({
        where: { username: username },
      });

      if (!usF) {
        throw new HttpException(
          'No se encontró el usuario',
          HttpStatus.NOT_FOUND,
        );
      }

      return usF;
    } catch (error) {
      console.error(error);
      throw new HttpException(
        'Error en el servidor al intentar consultar un usuario',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async crearUsuario(usuarioDto: CrearUsuarioDto) {
    try {
      const usF = await this.encontrarUsuarioPorUs(usuarioDto.username);

      if (usF) {
        console.log(usF);
        throw new HttpException(
          'El usuario con ese código ya existe, imposible registrar',
          HttpStatus.BAD_REQUEST,
        );
      }

      const hashPassword = await bcrypt.hash(usuarioDto.password, 10);

      const usuarioN = this.usuariosRepository.create({
        nombres: usuarioDto.nombres,
        apellidos: usuarioDto.apellidos,
        username: usuarioDto.username,
        password: String(hashPassword),
        email: usuarioDto.email,
      });

      // Guardar el usuario en la base de datos
      const nuevoUsuario = await this.usuariosRepository.save(usuarioN);

      // Manejar roles (si están definidos)
      if (usuarioDto.rol && usuarioDto.rol.length > 0) {
        for (const rol of usuarioDto.rol) {
          console.log('Registrando roles: ', rol.nombre_rol);
          await this.rolesService.asignarRolAUsuario(
            usuarioN.id_usuario,
            rol.nombre_rol,
          );
        }
      }
      return nuevoUsuario;
    } catch (error) {
      console.error('Error al crear el usuario:', error);
      throw new HttpException(
        error.message || 'No se pudo crear el usuario',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
  /**
   * Esta función cumple dos trabajos: Si la relación entre usuario y rol existe, conviertelo
   * en un rol temporal (agergando fecha_expiracion y responsable_id),
   * de lo contrario, si la relación entre usuario y rol no existe, crea
   * una nueva fila de relación entre usuario y rol (+ fecha_expiración y responsable_id)
   * @param usTDTO Estructura de usTDTO (usuarios_has_roles)
   * @returns Usuario temporal || Rol temporal a usuario existente
   */
  async crearUsuarioTemporal(usTDTO: CrUsuarioTemporalDto) {
    try {
      console.log(usTDTO);
      const usF = await this.usuariosRepository.findOne({
        where: { id_usuario: usTDTO.usuario_id },
      });
      const responsableF = await this.usuariosRepository.findOne({
        where: { id_usuario: usTDTO.responsable_id },
      });
      const rolF = await this.rolesRepository.findOne({
        where: { id_rol: usTDTO.rol_id },
      });
      const usHrolF = await this.usuarioHasRolesRepository.findOne({
        where: {
          usuario_id: { id_usuario: usF.id_usuario },
          rol_id: { id_rol: rolF.id_rol },
        },
      });
      console.log(usHrolF);
      if (!usF || !responsableF) {
        throw new HttpException(
          'No se encontraron los usuarios',
          HttpStatus.NOT_FOUND,
        );
      }
      if (!rolF) {
        throw new HttpException('No se encontró el rol', HttpStatus.NOT_FOUND);
      }
      if (usHrolF) {
        //Encontro un usuario con un rol asignado previamente
        //Solo actualizar responsable y fecha_expedicion
        //  ** CREA UN USUARIO TEMPORAL **
        console.log('Actualizando... se encontró una relación M:M');
        const body = {
          responsable_id: responsableF,
          fecha_expiracion: usTDTO.fecha_expiracion,
        };

        const usHrolUp = await this.usuarioHasRolesRepository.update(
          usHrolF.id_us_rol,
          body,
        );
        return usHrolUp;
      } else {
        //El usuario no tenía el rol asignado, crea uno nuevo
        // ** USUARIO EXISTENTE CON NUEVO ROL TEMPORAL **
        const body = {
          usuario_id: usF,
          responsable_id: responsableF,
          fecha_exp: usTDTO.fecha_expiracion,
          rol_id: rolF,
        };

        const usTC = this.usuarioHasRolesRepository.create(body);
        await this.usuarioHasRolesRepository.save(usTC);

        return usTC;
      }
    } catch (error) {
      console.error('Error al crear el usuario:', error);
      throw new HttpException(
        error.message || 'No se pudo crear el usuario',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async actualizarUsuario(id_usuario: number, usuarioDto: UpUsuarioDTO) {
    try {
      console.log('=== DEBUG actualizarUsuario ===');
      console.log('id_usuario:', id_usuario);
      console.log('usuarioDto:', JSON.stringify(usuarioDto, null, 2));

      const usuario = await this.usuariosRepository.findOne({
        where: { id_usuario },
        relations: [
          'usuariosHasRoles',
          'usuariosHasRoles.rol_id',
          'usuariosHasRoles.responsable_id',
        ],
      });

      if (!usuario) {
        throw new HttpException('Usuario no encontrado', HttpStatus.NOT_FOUND);
      }

      console.log('Usuario encontrado:', usuario.username);

      // Actualizar campos básicos (excluyendo password y rol)
      const { password, rol, ...camposBasicos } = usuarioDto;
      this.usuariosRepository.merge(usuario, camposBasicos);

      // Actualizar contraseña si se proporciona
      if (password && password.trim().length > 0) {
        console.log('Actualizando contraseña');
        usuario.password = await bcrypt.hash(password, 10);
      }

      console.log(
        'Roles actuales:',
        usuario.usuariosHasRoles.map((r) => r.rol_id.id_rol),
      );
      console.log(
        'Roles deseados:',
        rol.map((r) => r.id_rol),
      );

      // ejemplo simplificado dentro de tu función
      const actuales = usuario.usuariosHasRoles.map((r) => r.rol_id.id_rol);
      const deseados = rol.map((r) => r.id_rol);

      // roles a quitar:
      const aEliminar = actuales.filter((id) => !deseados.includes(id));
      // roles a agregar:
      const aAgregar = deseados.filter((id) => !actuales.includes(id));

      console.log('Roles a eliminar:', aEliminar);
      console.log('Roles a agregar:', aAgregar);

      if (aEliminar.length) {
        await this.usuarioHasRolesRepository.delete({
          usuario_id: usuario,
          rol_id: In(aEliminar),
        });
      }

      for (const rolId of aAgregar) {
        const nuevo = this.usuarioHasRolesRepository.create({
          usuario_id: usuario,
          rol_id: { id_rol: rolId } as Roles,
          fecha_expiracion: null, // Para roles definitivos
        });
        await this.usuarioHasRolesRepository.save(nuevo);
      }

      usuario.usuariosHasRoles = await this.usuarioHasRolesRepository.find({
        where: { usuario_id: { id_usuario } },
        relations: ['rol_id', 'responsable_id'],
      });

      await this.usuariosRepository.save(usuario);

      console.log('Usuario actualizado exitosamente');

      return {
        id_usuario: usuario.id_usuario,
        nombres: usuario.nombres,
        apellidos: usuario.apellidos,
        username: usuario.username,
        email: usuario.email,
        activo: usuario.activo,
        created_at: usuario.created_at,
        roles: usuario.usuariosHasRoles.map((r) => ({
          id_rol: r.rol_id.id_rol,
          nombre_rol: r.rol_id.nombre_rol,
          fecha_expiracion: r.fecha_expiracion,
          responsable_id: r.responsable_id?.id_usuario,
        })),
      };
    } catch (error) {
      console.error('=== ERROR en actualizarUsuario ===');
      console.error('Error completo:', error);
      console.error('Stack trace:', error.stack);

      throw new HttpException(
        error.message || 'Error al intentar actualizar el usuario',
        error.status || HttpStatus.BAD_REQUEST,
      );
    }
  }

  async desactivarUsuario(id_usuario: number) {
    try {
      const usF = this.encontrarUsuario(id_usuario);
      if (!usF) {
        throw new HttpException('Usuario no encontrado', HttpStatus.NOT_FOUND);
      }

      const usDes = this.usuariosRepository.update(id_usuario, {
        activo: false,
      });

      return usDes;
    } catch (error) {
      throw new HttpException(
        error.message || 'Error al intentar desactivar el usuario',
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async reactivarUsuario(id_usuario: number) {
    try {
      const usF = this.encontrarUsuario(id_usuario);
      if (!usF) {
        throw new HttpException('Usuario no encontrado', HttpStatus.NOT_FOUND);
      }

      const usDes = this.usuariosRepository.update(id_usuario, {
        activo: true,
      });

      return usDes;
    } catch (error) {
      throw new HttpException(
        error.message || 'Error al intentar reactivar el usuario',
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async desactivarUsuarioTemporal(usuario_id: number, rol_id: number) {
    try {
      const usF = await this.usuariosRepository.findOne({
        where: { id_usuario: usuario_id },
      });
      const rolF = await this.rolesRepository.findOne({
        where: { id_rol: rol_id },
      });

      const usHrol = await this.usuarioHasRolesRepository.findOne({
        where: { usuario_id: usF, rol_id: rolF },
      });
      if (!usF) {
        throw new HttpException('Usuario no encontrado', HttpStatus.NOT_FOUND);
      }
      if (!rolF) {
        throw new HttpException('Rol no encontrado', HttpStatus.NOT_FOUND);
      }
      if (usHrol.fecha_expiracion.getTime() >= Date.now()) {
        const usDes = this.usuarioHasRolesRepository.delete(usHrol.id_us_rol);
        const usHrolF = this.usuarioHasRolesRepository.find({
          where: { usuario_id: usF },
        });
        if (!usHrolF) {
          //Si no encuentra ni un solo rol asignado al usuario, desactivalo
          await this.usuariosRepository.update(usuario_id, { activo: false });
        }
        return usDes;
      }
    } catch (error) {
      throw new HttpException(
        error.message || 'Error al intentar desactivar el usuario temporal',
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * Compara las contraseñas ingresada desde el front a la contraseña encriptada del back
   * @param password contraseña enviada desde el front
   * @param id_usuario usuario que pide comparar la contraseña
   * @returns true o false
   */
  async compararContrasenas(
    password: string,
    id_usuario: number,
  ): Promise<boolean> {
    try {
      const usF = await this.usuariosRepository.findOne({
        where: { id_usuario: id_usuario },
      });
      if (!usF) {
        throw new HttpException(
          'No se encontró el usuario para comparar contraseñas',
          HttpStatus.NOT_FOUND,
        );
      }
      const comparacion = await bcrypt.compare(password, usF.password);

      return comparacion;
    } catch (error) {
      console.error(error);
      throw new HttpException(
        error.message || 'Error al intentar desactivar el usuario temporal',
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * Cambia la contraseña de un usuario mediante la que se manda en el front, el back
   * la encripta y luego actualiza el registro.
   * @param id_usuario id del usuario al cual se le va a cambiar la contraseña
   * @param password Contraseña por la que se va a cambiar
   * @returns Update result true or false
   */
  async actualizarContrasena(
    id_usuario: number,
    password: string,
  ): Promise<UpdateResult> {
    try {
      const usuario = await this.usuariosRepository
        .findOneOrFail({
          where: { id_usuario },
        })
        .catch(() => {
          throw new NotFoundException(
            `No se encontró el usuario con id: ${id_usuario}`,
          );
        });
      const hashPassword = await bcrypt.hash(password, 10);
      return await this.usuariosRepository.update(usuario.id_usuario, {
        password: hashPassword,
      });
    } catch (error) {
      console.error('=== ERROR en actualizarUsuario ===');
      console.error('Error completo:', error);
      console.error('Stack trace:', error.stack);

      throw new HttpException(
        error.message || 'Error al intentar cambiar la contrasena del usuario',
        error.status || HttpStatus.BAD_REQUEST,
      );
    }
  }
}
