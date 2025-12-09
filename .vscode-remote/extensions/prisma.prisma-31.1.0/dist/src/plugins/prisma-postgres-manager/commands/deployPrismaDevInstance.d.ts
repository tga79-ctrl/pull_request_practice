import { PrismaPostgresRepository } from '../PrismaPostgresRepository';
import { type ExtensionContext } from 'vscode';
import { PrismaDevRepository } from '../PrismaDevRepository';
export interface DeployLocalDatabaseOptions {
    args: unknown;
    context: ExtensionContext;
    ppgRepository: PrismaPostgresRepository;
    prismaDevRepository: PrismaDevRepository;
}
export declare function deployPrismaDevInstance(options: DeployLocalDatabaseOptions): Promise<void>;
