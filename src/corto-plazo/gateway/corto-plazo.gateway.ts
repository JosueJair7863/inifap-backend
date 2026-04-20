import {
  WebSocketGateway,
  WebSocketServer,
  OnGatewayInit,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';

@WebSocketGateway({ namespace: 'corto-plazo_gt' })
export class CortoPlazoGateway
  implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer() server: Server;

  afterInit() {
    console.log('Gateway corto_plazo inicializado');
  }

  handleConnection(client: Socket) {
    console.log(`Cliente conectado corto_plazo: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    console.log(`Cliente desconectado corto_plazo: ${client.id}`);
  }

  // Método que usaremos para emitir cambios:
  notifyEstadoChange(payload: {
    id_cr_plazo: number;
    nuevoEstado: string;
    numero_trazabilidad: string;
  }) {
    this.server.emit('estadoCortoPlazo', payload);
  }
}
