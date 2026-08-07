import { DataSource } from 'typeorm'
import { DATABASE_CONNECTION } from 'src/utils/constants'
import dotEnv from 'dotenv'

dotEnv.config()

export const databaseProviders = [
    {
        provide: DATABASE_CONNECTION,
        useFactory: async () => {
            const dataSource = new DataSource({
                type: 'postgres',
                port: process.env.PG_PORT ? parseInt(process.env.PG_PORT) : 5432,
                host: process.env.PG_HOST || 'localhost',
                username: process.env.PG_USER || 'postgres',
                password: process.env.PG_PASSWORD || '',
                database: process.env.PG_DATABASE || 'postgres',
                synchronize: process.env.NODE_ENV === 'development',
                entities: [__dirname + '/../**/*.entity{.ts,.js}'],
            })

            return dataSource.initialize()
        }
    }
]