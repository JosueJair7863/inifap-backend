import {
  WebSocketGateway,
  WebSocketServer,
  OnGatewayInit,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';

@WebSocketGateway({
  namespace: 'criopreservacion_gt',
})
export class ReactivosGateway
  implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer() server: Server;

  afterInit() {
    console.log('Gateway reactivos inicializado');
  }

  handleConnection(client: Socket) {
    console.log(`Cliente conectado reactivos gateway: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    console.log(`Cliente desconectado reactivos-gateway: ${client.id}`);
  }

  // Método que usaremos para emitir cambios:
  notifyEstadoChange(payload: {
    id_reactivo: number;
    nuevoEstado: string;
    nombre_reactivo: string;
  }) {
    this.server.emit('estadoReactivo', payload);
  }
}
