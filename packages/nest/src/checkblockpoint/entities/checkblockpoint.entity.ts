import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity('checkblockpoint')
export class CheckBlockPoint {
    
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    chain_id: number;

    @Column()
    contract_address: string;

    @Column()
    last_checkpoint: number;

    @Column()
    event_name: string;

    @CreateDateColumn()
    update_at: Date;

}