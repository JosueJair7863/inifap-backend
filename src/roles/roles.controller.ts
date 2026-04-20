import {
  ClassSerializerInterceptor,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  UseInterceptors,
} from '@nestjs/common';
import { RolesService } from './roles.service';
import { Roles_validos } from 'src/interfaces/roles_validos.enum';
import { Auth } from 'src/auth/decorators/auth.decorator';

@Controller('roles')
export class RolesController {
  constructor(private readonly rolesService: RolesService) {}

  @Auth(Roles_validos.admin, Roles_validos.curador)
  @Get()
  async getRoles() {
    return await this.rolesService.getRoles();
  }

  @UseInterceptors(ClassSerializerInterceptor)
  @Auth(Roles_validos.admin, Roles_validos.curador)
  @Get('usuarioRoles/:id_usuario')
  async getUsuarioByRoles(
    @Param('id_usuario', ParseIntPipe) id_usuario: number,
  ) {
    return await this.rolesService.getRolesByUsuario(id_usuario);
  }

  @UseInterceptors(ClassSerializerInterceptor)
  @Auth(Roles_validos.admin, Roles_validos.curador)
  @Get('usuario/:id_usuario')
  async getUsuarioWRoles(
    @Param('id_usuario', ParseIntPipe) id_usuario: number,
  ) {
    return await this.rolesService.getUsuarioWRoles(id_usuario);
  }

  @Auth(Roles_validos.admin, Roles_validos.curador)
  @Get('usuarios')
  async getUsuariosByRoles() {
    return await this.rolesService.getUsuariosWRoles();
  }
  @Auth(Roles_validos.admin, Roles_validos.curador)
  @Get('usuarios/separados')
  async getUsuariosByRolesSeparados() {
    return await this.rolesService.getUsuariosRolesSeparados();
  }

  @Auth(Roles_validos.admin, Roles_validos.curador)
  @Get('usuario/separados/:id_usuario')
  async getUsuarioByRolesSeparados(
    @Param('id_usuario', ParseIntPipe) id_usuario: number,
  ) {
    return await this.rolesService.getUsuarioRolesSeparados(id_usuario);
  }
}
