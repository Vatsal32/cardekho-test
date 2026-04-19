import { Column, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';

@Entity('used_cars')
export class UsedCar {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Index({ unique: true })
  @Column('int')
  serial_no!: number;

  @Column()
  car_name!: string;

  @Index()
  @Column()
  brand!: string;

  @Index()
  @Column()
  model!: string;

  @Column()
  seller_type!: string;

  @Index()
  @Column()
  fuel_type!: string;

  @Index()
  @Column()
  transmission_type!: string;

  @Column('int')
  vehicle_age!: number;

  @Column('decimal', { precision: 10, scale: 2 })
  mileage!: number;

  @Column('int')
  engine!: number;

  @Column('decimal', { precision: 10, scale: 2 })
  max_power!: number;

  @Column('int')
  seats!: number;

  @Column('int')
  km_driven!: number;

  @Index()
  @Column('decimal', { precision: 12, scale: 2 })
  selling_price!: number;

  @Index()
  @Column()
  body_type!: string;

  @Column({ default: false })
  has_sunroof!: boolean;

  @Column({ default: false })
  has_touchscreen!: boolean;

  @Column({ default: false })
  has_rear_ac!: boolean;

  @Column({ default: false })
  has_6_airbags!: boolean;

  @Column({ default: false })
  has_reverse_camera!: boolean;

  @Column('int')
  safety_ratings!: number;

  @Column('text')
  user_reviews!: string;
}
