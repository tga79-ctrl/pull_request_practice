import { EventEmitter, ExtensionContext } from 'vscode';
import { z } from 'zod';
export declare const DevInstanceSchema: z.ZodObject<{
    id: z.ZodString;
    name: z.ZodString;
    url: z.ZodString;
    pid: z.ZodOptional<z.ZodNullable<z.ZodNumber>>;
    running: z.ZodBoolean;
    ports: z.ZodArray<z.ZodNumber, "many">;
}, "strip", z.ZodTypeAny, {
    id: string;
    name: string;
    url: string;
    running: boolean;
    ports: number[];
    pid?: number | null | undefined;
}, {
    id: string;
    name: string;
    url: string;
    running: boolean;
    ports: number[];
    pid?: number | null | undefined;
}>;
export type DevInstance = z.infer<typeof DevInstanceSchema>;
export declare class PrismaDevRepository {
    private readonly context;
    private cache;
    readonly refreshEventEmitter: EventEmitter<void | {
        id: string;
        name: string;
        url: string;
        running: boolean;
        ports: number[];
        pid?: number | null | undefined;
    }>;
    constructor(context: ExtensionContext);
    startInstance(args: {
        name: string;
    }): Promise<void>;
    deleteInstance(args: {
        name: string;
    }): Promise<void>;
    deployInstance(args: {
        name: string;
        url: string;
    }): Promise<void>;
    getInstance(args: {
        name: string;
    }): Promise<DevInstance | undefined>;
    getInstanceConnectionString(args: {
        name: string;
    }): Promise<string>;
    getInstances(): Promise<DevInstance[]>;
    stopInstance(args: {
        name: string;
    }): Promise<void>;
}
