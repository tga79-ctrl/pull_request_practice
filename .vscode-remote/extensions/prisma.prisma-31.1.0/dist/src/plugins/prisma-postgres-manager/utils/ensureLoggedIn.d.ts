import { PrismaPostgresRepository } from '../PrismaPostgresRepository';
import { LoginOptions } from '../management-api/auth';
export declare function ensureLoggedIn(ppgRepository: PrismaPostgresRepository, loginOptions: LoginOptions): Promise<void>;
