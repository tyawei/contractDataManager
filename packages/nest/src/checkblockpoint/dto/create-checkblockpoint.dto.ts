import { IsDate, IsNotEmpty, IsNumber, IsString } from "class-validator";

export class CreateCheckblockpointDto {

    @IsNumber()
    @IsNotEmpty()
    chain_id: number;

    @IsString()
    @IsNotEmpty()
    contract_address: string;

    @IsNumber()
    @IsNotEmpty()
    last_checkpoint: number;

    @IsString()
    @IsNotEmpty()
    event_name: string;

    // @IsDate()
    // update_at: Date;

}
