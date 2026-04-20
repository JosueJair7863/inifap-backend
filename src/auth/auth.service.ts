import { Injectable, UnauthorizedException } from '@nestjs/common';
import { RolesService } from 'src/roles/roles.service';
import { UsuariosService } from 'src/usuarios/usuarios.service';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(
    private readonly usuariosService: UsuariosService,
    private readonly rolesService: RolesService,
    private readonly jwtService: JwtService,
  ) {}

  async validarUsuario(username: string, password: string) {
    const usuario = await this.usuariosService.encontrarUsuarioPorUs(username);
    const usWRoles = await this.rolesService.getUsuarioRolesSeparados(
      usuario.id_usuario,
    );
    console.log(usWRoles);
    if (usuario.activo) {
      const contrasenaValida = await bcrypt.compare(password, usuario.password); // Usa solo compare
      console.log('Contraseña válida:', contrasenaValida); // Asegúrate de que este log funcione
      // Recuperar el rol asociado al usuario desde la relación
      const roles = await this.rolesService.getRolesByUsuario(
        usuario.id_usuario,
      );

      if (!roles || roles.length === 0) {
        throw new UnauthorizedException(
          'No se encontraron roles asociados al usuario',
        );
      }

      /**
       * Esta sección de código es para usuarios temporales, que intentan iniciar sesión
       * pero su rol ya ha expirado.
       */
      const fecha_expiracion = new Date(usWRoles[0].fecha_expiracion);
      const fecha_actual = new Date(Date.now());

      if (fecha_expiracion >= fecha_actual) {
        throw new UnauthorizedException('El rol de este usuario ha expirado');
      }

      if (contrasenaValida) {
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const { password, ...result } = usuario; // Excluye la contraseña del objeto de retorno
        return result;
      }
    }

    // Si no se cumple ninguna de las condiciones, lanza la excepción
    throw new UnauthorizedException('Credenciales inválidas');
  }

  async iniciarSesion(usuario: any) {
    // 1) Trae los roles del servicio
    const raw = await this.rolesService.getRolesByUsuario(usuario.id_usuario);

    // 2) Asegúrate de que sea un array
    const roles = Array.isArray(raw) ? raw : raw ? [raw] : [];
    /**
     * 3) Según el tamaño del array, determina el tipo de caso
     *
     * Caso 1: Solo tiene un rol
     *  Subcaso 1.1: El rol que tiene el usuario es un rol definitivo, fecha_expiracion
     *   y responsable_id son nulos. Rol2 se mantiene nulo
     *  Subcaso 1.2: El rol que tiene el usuario es un rol temporal, fecha_expiracion
     * y responsable_id no deben ser nulos. Rol2 se mantiene nulo
     *
     * Caso 2: El usuario tiene dos roles
     *  En este caso, se manda rol2 en el payload con información, y los campos
     * fecha_expiracion y responsable_id corresponden a rol2
     *
     * Default o caso 0: El usuario no tiene roles
     *  Este caso en la teoría no debe ocurrir, sin embargo, en caso de que suceda,
     * mandar un error de roles inexistentes en el usuario.
     */
    switch (roles.length) {
      case 1:
        //Subcaso 1.1 En caso de que el usuario sea definitivo
        if (
          roles[0].fecha_expiracion === null &&
          roles[0].responsable_id === null
        ) {
          // 4) Rol principal (siempre existe porque length ≥ 1)
          const rol1 = roles[0].rol_id.nombre_rol;

          // 5) Rol secundario mandar nulos
          const responsable_id: string | null = null;
          const fecha_expiracion: Date | null = null;

          // 6) Construye tu payload
          const payload = {
            sub: usuario.id_usuario,
            rol: rol1,
            fecha_expiracion,
            responsable_id,
            nombres: usuario.nombres,
            apellidos: usuario.apellidos,
            codigo: usuario.username,
          };

          // 7) Firma y devuelve el token
          return {
            access_token: this.jwtService.sign(payload),
          };
          // Subcaso 1.2: El usuario tiene un solo rol y es temporal
        } else {
          // 4) Rol principal (siempre existe porque length ≥ 1)
          const rol1 = roles[0].rol_id.nombre_rol;

          // 5) responsable_id y fecha_expiracion (si existen)
          const responsable_id: string | null =
            roles[0]?.responsable_id?.username ?? null;
          const fecha_expiracion: Date | null =
            roles[0]?.fecha_expiracion ?? null;

          // 6) Construye tu payload
          const payload = {
            sub: usuario.id_usuario,
            rol: rol1,
            fecha_expiracion,
            responsable_id,
            nombres: usuario.nombres,
            apellidos: usuario.apellidos,
            codigo: usuario.username,
          };

          // 7) Firma y devuelve el token
          return {
            access_token: this.jwtService.sign(payload),
          };
        }
        break;
      /**
       * El usuario tiene dos roles, por lo tanto, el rol principal se encuentra en
       * roles[0] y el rol temporal en roles[1]
       */
      case 2:
        // 4) Rol principal (siempre existe porque length ≥ 1)
        const rol1 = roles[0].rol_id.nombre_rol;

        // 5) Rol secundario, responsable_id y fecha_expiracion (si existen)
        const rol2: string | null = roles[1]?.rol_id?.nombre_rol ?? null;
        const responsable_id: string | null =
          roles[1]?.responsable_id?.username ?? null;
        const fecha_expiracion: Date | null =
          roles[1]?.fecha_expiracion ?? null;
        const fecha_actual = new Date();
        // 6) Construye tu payload
        if (fecha_expiracion > fecha_actual) {
          const payload = {
            sub: usuario.id_usuario,
            rol: rol2,
            fecha_expiracion,
            responsable_id,
            nombres: usuario.nombres,
            apellidos: usuario.apellidos,
            codigo: usuario.username,
          };
          // 7) Firma y devuelve el token
          return {
            access_token: this.jwtService.sign(payload),
          };
        } else {
          const payload = {
            sub: usuario.id_usuario,
            rol: rol1,
            fecha_expiracion,
            responsable_id,
            nombres: usuario.nombres,
            apellidos: usuario.apellidos,
            codigo: usuario.username,
          };
          // 7) Firma y devuelve el token
          return {
            access_token: this.jwtService.sign(payload),
          };
        }

        break;
      default:
        throw new UnauthorizedException('El usuario no tiene roles asignados');
        break;
    }
  }
}
