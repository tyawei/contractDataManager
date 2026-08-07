import { IsString, IsNumber, IsNotEmpty, IsDate } from 'class-validator';

export class CreateDepositedHistoryDto {

    @IsString()
    @IsNotEmpty()
    order_id: string;

    @IsString()
    @IsNotEmpty()
    contract_address: string;

    @IsString()
    @IsNotEmpty()
    user_address: string;

    @IsString()
    @IsNotEmpty()
    token_address: string;

    @IsString()
    @IsNotEmpty()
    amount: string;

    @IsString()
    maturity_time: string;

    @IsNumber()
    @IsNotEmpty()
    chain_id: number;

    @IsNumber()
    @IsNotEmpty()
    block_number: number;

    @IsNumber()
    @IsNotEmpty()
    block_timestamp: number;

    @IsString()
    tx_hash: string;

    // @IsDate()
    // created_at: Date;
}
