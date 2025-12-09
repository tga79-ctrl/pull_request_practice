import { EventEmitter } from 'vscode';
import type { ConnectionStringStorage } from './ConnectionStringStorage';
import { Auth } from './management-api/auth';
import type { paths } from './management-api/api.d';
import { z } from 'zod';
export type RegionId = NonNullable<NonNullable<paths['/v1/projects/{projectId}/databases']['post']['requestBody']>['content']['application/json']['region']>;
export type Region = {
    id: string;
    name: string;
    status: 'available' | 'unavailable' | 'unsupported';
};
export declare const WorkspaceSchema: z.ZodObject<{
    type: z.ZodLiteral<"workspace">;
    id: z.ZodString;
    name: z.ZodString;
}, "strip", z.ZodTypeAny, {
    type: "workspace";
    id: string;
    name: string;
}, {
    type: "workspace";
    id: string;
    name: string;
}>;
export type WorkspaceId = string;
export type Workspace = z.infer<typeof WorkspaceSchema>;
export declare function isWorkspace(item: unknown): item is Workspace;
export declare const ProjectSchema: z.ZodObject<{
    type: z.ZodLiteral<"project">;
    id: z.ZodString;
    name: z.ZodString;
    workspaceId: z.ZodString;
}, "strip", z.ZodTypeAny, {
    type: "project";
    workspaceId: string;
    id: string;
    name: string;
}, {
    type: "project";
    workspaceId: string;
    id: string;
    name: string;
}>;
export type ProjectId = string;
export type Project = z.infer<typeof ProjectSchema>;
export declare function isProject(item: unknown): item is Project;
export declare const DatabaseSchema: z.ZodObject<{
    type: z.ZodLiteral<"remoteDatabase">;
    id: z.ZodString;
    name: z.ZodString;
    region: z.ZodNullable<z.ZodString>;
    projectId: z.ZodString;
    workspaceId: z.ZodString;
}, "strip", z.ZodTypeAny, {
    type: "remoteDatabase";
    workspaceId: string;
    projectId: string;
    region: string | null;
    id: string;
    name: string;
}, {
    type: "remoteDatabase";
    workspaceId: string;
    projectId: string;
    region: string | null;
    id: string;
    name: string;
}>;
export type DatabaseId = string;
export type Database = z.infer<typeof DatabaseSchema>;
export declare function isRemoteDatabase(item: unknown): item is Database;
export type NewRemoteDatabase = Database & {
    connectionString: string | null;
};
export type PrismaPostgresItem = Workspace | Project | Database;
export declare class PrismaPostgresRepository {
    private readonly auth;
    private readonly connectionStringStorage;
    private reloadPromise;
    private clients;
    private credentialsStore;
    private cache;
    readonly refreshEventEmitter: EventEmitter<void | PrismaPostgresItem>;
    constructor(auth: Auth, connectionStringStorage: ConnectionStringStorage);
    private reloadAllData;
    private getClient;
    private checkResponseOrThrow;
    private extractErrorMessage;
    triggerRefresh(): void;
    getRegions({ reload }?: {
        reload?: boolean;
    }): Promise<Region[]>;
    private ensureValidRegion;
    getWorkspaces({ reload }?: {
        reload?: boolean;
    }): Promise<Workspace[]>;
    addWorkspace({ token, refreshToken }: {
        token: string;
        refreshToken: string;
    }): Promise<void>;
    removeWorkspace({ workspaceId }: {
        workspaceId: string;
    }): Promise<void>;
    getProjects({ workspaceId, reload }: {
        workspaceId: string;
        reload?: boolean;
    }): Promise<Project[]>;
    createProject({ workspaceId, name, region, options, }: {
        workspaceId: string;
        name: string;
        region: string;
        options?: {
            skipRefresh?: boolean;
        };
    }): Promise<{
        project: Project;
        database: NewRemoteDatabase | null;
    }>;
    deleteProject({ workspaceId, id }: {
        workspaceId: string;
        id: string;
    }): Promise<void>;
    getRemoteDatabases({ workspaceId, projectId, reload, }: {
        workspaceId: string;
        projectId: string;
        reload?: boolean;
    }): Promise<Database[]>;
    getStoredRemoteDatabaseConnectionString({ workspaceId, projectId, databaseId, }: {
        workspaceId: string;
        projectId: string;
        databaseId: string;
    }): Promise<string | undefined>;
    createRemoteDatabaseConnectionString({ workspaceId, projectId, databaseId, }: {
        workspaceId: string;
        projectId: string;
        databaseId: string;
    }): Promise<string>;
    createRemoteDatabase({ workspaceId, projectId, name, region, options, }: {
        workspaceId: string;
        projectId: string;
        name: string;
        region: string;
        options?: {
            skipRefresh?: boolean;
        };
    }): Promise<NewRemoteDatabase>;
    deleteRemoteDatabase({ workspaceId, projectId, id, }: {
        workspaceId: string;
        projectId: string;
        id: string;
    }): Promise<void>;
}
