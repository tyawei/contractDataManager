import { DataSource } from 'typeorm'
import { DATABASE_CONNECTION, CHECKBLOCKPOINT_REPOSITORY } from '../utils/constants'
import { CheckBlockPoint } from './entities/checkblockpoint.entity'

export const CheckblockPointProviders = [
    {
        inject: [DATABASE_CONNECTION], // 这里别忘了是数组类型，曾经写错过为字符串
        useFactory: (datasource: DataSource) => datasource.getRepository(CheckBlockPoint),
        provide: CHECKBLOCKPOINT_REPOSITORY,
    }
]