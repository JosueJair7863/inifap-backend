import {
  WebSocketGateway,
  WebSocketServer,
  OnGatewayInit,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';

@WebSocketGateway({
  namespace: 'crecimiento-minimo_gt',
})
export class CrecimientoMinimoGateway
  implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer() server: Server;

  afterInit() {
    console.log('Gateway cr-min inicializado');
  }

  handleConnection(client: Socket) {
    console.log(`Cliente conectado cr-min gateway: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    console.log(`Cliente desconectado cr-min-gateway: ${client.id}`);
  }

  // Método que usaremos para emitir cambios:
  notifyEstadoChange(payload: {
    id_cr_min: number;
    nuevoEstado: string;
    numero_trazabilidad: string;
  }) {
    this.server.emit('estadoCrMin', payload);
  }
}
