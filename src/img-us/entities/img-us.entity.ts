import { Usuarios } from 'src/usuarios/entities/usuarios.entity';
import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity({ name: 'img_us' })
export class ImgUs {
  @PrimaryGeneratedColumn({ name: 'id_img_us', type: 'int8' })
  id_img_us: number;

  @Column({ name: 'ruta_img', type: 'text', nullable: false })
  ruta_img: string;

  @Column({ name: 'created_at', type: 'timestamptz', default: () => 'NOW()' })
  created_at: Date;

  @ManyToOne(() => Usuarios, (usuario) => usuario.img_us)
  @JoinColumn({ name: 'usuario_id' })
  usuario_id: Usuarios;
}
