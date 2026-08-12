import { DATABASE_CONNECTION, USER_REPOSITORY } from "src/utils/constants";
import { DataSource } from "typeorm";
import { User } from "./entities/user.entity";

export const UsersProviders = [
    {
        inject: [DATABASE_CONNECTION],
        useFactory: (dataSource: DataSource) => dataSource.getRepository(User),
        provide: USER_REPOSITORY
    }
]