import { Body, Controller, Post, UnauthorizedException } from '@nestjs/common';
import { AuthService } from './auth.service';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  async login(@Body() body: { username: string; password: string }) {
    const { username, password } = body;
    const usuario = await this.authService.validarUsuario(username, password);
    if (!usuario) {
      throw new UnauthorizedException('Credenciales inválidas');
    }
    return this.authService.iniciarSesion(usuario);
  }
}
