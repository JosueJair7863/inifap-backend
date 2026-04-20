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
export class CriopreservacionGateway
  implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer() server: Server;

  afterInit() {
    console.log('Gateway criopreservacion inicializado');
  }

  handleConnection(client: Socket) {
    console.log(`Cliente conectado criopreservacion gateway: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    console.log(`Cliente desconectado criopreservacion-gateway: ${client.id}`);
  }

  // Método que usaremos para emitir cambios:
  notifyEstadoChange(payload: {
    id_criop: number;
    nuevoEstado: string;
    numero_trazabilidad: string;
  }) {
    this.server.emit('estadoCriop', payload);
  }
}
