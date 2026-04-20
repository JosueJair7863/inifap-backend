import { forwardRef, Module } from '@nestjs/common';
import { UsuariosController } from './usuarios.controller';
import { UsuariosService } from './usuarios.service';
import { AuthModule } from 'src/auth/auth.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Usuarios } from './entities/usuarios.entity';
import { RolesService } from 'src/roles/roles.service';
import { Roles } from 'src/roles/entities/roles.entity';
import { Usuarios_has_roles } from 'src/roles/entities/usuarios_has_roles.entity';

@Module({
  imports: [
    forwardRef(() => AuthModule),
    TypeOrmModule.forFeature([Usuarios, Roles, Usuarios_has_roles]),
  ],
  controllers: [UsuariosController],
  providers: [UsuariosService, RolesService],
  exports: [UsuariosService, TypeOrmModule],
})
export class UsuariosModule {}
