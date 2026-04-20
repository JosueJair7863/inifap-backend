import {
  Body,
  ClassSerializerInterceptor,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  UseInterceptors,
} from '@nestjs/common';
import { UsuariosService } from './usuarios.service';
import { CrearUsuarioDto } from './dtos/crear_usuario.dto';
import { Auth } from 'src/auth/decorators/auth.decorator';
import { Roles_validos } from 'src/interfaces/roles_validos.enum';
import { UpUsuarioDTO } from './dtos/up_usuario.dto';
import { CrUsuarioTemporalDto } from './dtos/crear_usuario_temporal.dto';

@UseInterceptors(ClassSerializerInterceptor)
@Controller('usuarios')
export class UsuariosController {
  constructor(private readonly usuariosService: UsuariosService) {}

  @UseInterceptors(ClassSerializerInterceptor)
  @Auth(Roles_validos.admin, Roles_validos.curador)
  @Get()
  async getUsuarios() {
    return await this.usuariosService.getUsuarios();
  }

  @UseInterceptors(ClassSerializerInterceptor)
  @Auth(Roles_validos.admin)
  @Get(':id')
  async encontrarUsuario(@Param('id', ParseIntPipe) id: number) {
    return await this.usuariosService.encontrarUsuario(id);
  }

  @Get('desUsTemp/:usuario_id/:rol_id')
  async desUsTemp(
    @Param('usuario_id', ParseIntPipe) usuario_id: number,
    @Param('rol_id', ParseIntPipe) rol_id: number,
  ) {
    return await this.usuariosService.desactivarUsuarioTemporal(
      usuario_id,
      rol_id,
    );
  }

  @Auth(Roles_validos.admin)
  @Post('crear')
  async crearUsuario(@Body() usuarioDto: CrearUsuarioDto) {
    return await this.usuariosService.crearUsuario(usuarioDto);
  }

  @Auth(Roles_validos.admin)
  @Post('crearTemporal')
  async crearUsuarioTemporal(@Body() usTDTO: CrUsuarioTemporalDto) {
    return await this.usuariosService.crearUsuarioTemporal(usTDTO);
  }

  @Auth(Roles_validos.admin)
  @Patch('actualizar/:id_usuario')
  async actualizarUsuario(
    @Param('id_usuario', ParseIntPipe) id_usuario: number,
    @Body() usDto: UpUsuarioDTO,
  ) {
    return await this.usuariosService.actualizarUsuario(id_usuario, usDto);
  }

  @Auth(Roles_validos.admin)
  @Patch('desactivar/:id_usuario')
  async desactivarUsuario(
    @Param('id_usuario', ParseIntPipe) id_usuario: number,
  ) {
    return await this.usuariosService.desactivarUsuario(id_usuario);
  }

  @Auth(Roles_validos.admin)
  @Patch('reactivar/:id_usuario')
  async reactivarUsuario(
    @Param('id_usuario', ParseIntPipe) id_usuario: number,
  ) {
    return await this.usuariosService.reactivarUsuario(id_usuario);
  }

  /**
   * Ruta: usuarios/comparar/:password/:id_usuario
   * Ejemplo: usuarios/comparar/:12345/:1
   * Compara las contraseñas, una enviada desde el front y la que se encuentra
   * almacenada en la bd
   * @param password contrasena a comparar con la del usuario
   * @param id_usuario llave del usuario
   * @returns true or false (si la contrasena es igual o no)
   */
  @Auth(
    Roles_validos.admin,
    Roles_validos.curador,
    Roles_validos.tecnico,
    Roles_validos.consulta,
  )
  @Get('comparar/:password/:id_usuario')
  async compararContrasenas(
    @Param('password') password: string,
    @Param('id_usuario', ParseIntPipe) id_usuario: number,
  ) {
    return await this.usuariosService.compararContrasenas(password, id_usuario);
  }

  /**
   * Ruta: usuarios/cambiarContrasena/:id_usuario
   * Cambia la contraseña de un usuario
   * @param id_usuario llave del usuario a cambiar la contraseña
   * @param password contraseña por la que se va a cambiar
   * @returns Update result
   */
  @Auth(
    Roles_validos.admin,
    Roles_validos.curador,
    Roles_validos.tecnico,
    Roles_validos.consulta,
  )
  @Patch('cambiarContrasena/:id_usuario')
  async cambiarContrasena(
    @Param('id_usuario', ParseIntPipe) id_usuario: number,
    @Body('password') password: string,
  ) {
    return await this.usuariosService.actualizarContrasena(
      id_usuario,
      password,
    );
  }
}
