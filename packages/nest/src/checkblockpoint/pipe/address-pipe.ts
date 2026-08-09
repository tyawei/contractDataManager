import { ArgumentMetadata, BadRequestException, Injectable, PipeTransform } from "@nestjs/common";
import { ethers } from "ethers";
import dotEnv from 'dotenv'

dotEnv.config()

@Injectable()
export class AddressValidationPipe implements PipeTransform {
    async transform(value: any) {
        const isAddress = ethers.isAddress(value)       
        const errMessage = 'contract_address is not correct or not deployed'

        if (isAddress) {
            const provider = new ethers.JsonRpcProvider(process.env.RPC_URL || '')
            const addrCode = await provider.getCode(value)
            if (addrCode !== '0x') {
                return value
            } else {
                throw new BadRequestException(errMessage)
            }
        } else {
            throw new BadRequestException(errMessage)
        }
    }
}