import { DataSource } from 'typeorm'
import { DepositedHistory } from './entities/deposited-history.entity'
import { DATABASE_CONNECTION, DEPOSITED_HISTORY_REPOSITORY } from 'src/utils/constants'

export const depositedHistoryProviders = [
    {
        inject: [DATABASE_CONNECTION],
        useFactory: (dataSource: DataSource) => dataSource.getRepository(DepositedHistory),
        provide: DEPOSITED_HISTORY_REPOSITORY,
    }
]