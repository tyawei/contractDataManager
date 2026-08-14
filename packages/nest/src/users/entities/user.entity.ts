import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity('users')
export class User {

    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    account: string;

    @Column()
    password: string;

    @Column()
    roles: string;

    @CreateDateColumn()
    update_at: Date;

    @Column()
    freshtokenhash: string;

}
