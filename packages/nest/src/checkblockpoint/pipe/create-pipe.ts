import { ArgumentMetadata, BadRequestException, Injectable, PipeTransform } from "@nestjs/common";
import { plainToInstance } from 'class-transformer'
import { validate } from 'class-validator'

// 这是官方示例，应该仅是作为原理讲解，实际使用不需要自定义，除非针对某个字段单独定义pipe
@Injectable()
export class ValidateCreatePipe implements PipeTransform {
    async transform(value: any, metadata: ArgumentMetadata): Promise<any> {
        console.log('value=====', value)
        console.log('metadata===', metadata)
        const { metatype } = metadata
        if (!value || !metatype || !this.toValidate(metatype)) {
            return value
        }

        const obj = plainToInstance(metatype, value)
        const errors = await validate(obj)
        if (errors.length > 0) {
            throw new BadRequestException(`create failed: ${JSON.stringify(errors)}`)
        }

        return value
    }

    private toValidate(metatype: Function): boolean {
        const types: Function[] = [String, Boolean, Number, Array, Object];
        return !types.includes(metatype);
    }
}