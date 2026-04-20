import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity({ name: 'logs' })
export class Logs {
  @PrimaryGeneratedColumn({ name: 'id', type: 'int8' })
  id: number;

  @Column({ name: 'usuario', type: 'varchar', nullable: false })
  usuario: string;
  //Agrega el modulo donde se hizo el cambio
  //Por ejemplo: "USUARIOS"
  @Column({ name: 'modulo', type: 'varchar', nullable: false })
  modulo: string;
  //Agrega un texto resumido de la accion realizada
  //Por ejemplo: "REGISTRAR PLANTA"
  @Column({ name: 'accion', type: 'varchar', nullable: false })
  accion: string;
  //Agrega un texto detallado de la accion realizada
  //Se registro una nueva planta a un nuevo protocolo de conservacion
  @Column({ name: 'descripcion', type: 'varchar', nullable: false })
  descripcion: string;
  @Column({ name: 'ip', type: 'varchar', nullable: false })
  ip: string;

  @Column({ name: 'justificacion', type: 'text', nullable: true })
  justificacion: string;

  @Column({
    name: 'fecha_accion',
    type: 'timestamp',
    default: () => 'CURRENT_TIMESTAMP',
  })
  fecha_accion: Date;
}
