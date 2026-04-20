import { forwardRef, Module } from '@nestjs/common';
import { RolesService } from './roles.service';
import { RolesController } from './roles.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from 'src/auth/auth.module';
import { Usuarios_has_roles } from './entities/usuarios_has_roles.entity';
import { Usuarios } from 'src/usuarios/entities/usuarios.entity';
import { Roles } from './entities/roles.entity';

@Module({
  imports: [
    forwardRef(() => AuthModule),
    TypeOrmModule.forFeature([Roles, Usuarios, Usuarios_has_roles]),
  ],
  providers: [RolesService],
  controllers: [RolesController],
  exports: [RolesService],
})
export class RolesModule {}
