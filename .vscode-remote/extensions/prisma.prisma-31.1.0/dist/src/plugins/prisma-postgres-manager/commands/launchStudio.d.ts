import { ExtensionContext } from 'vscode';
import { PrismaPostgresRepository } from '../PrismaPostgresRepository';
import { z } from 'zod';
import { PrismaDevRepository } from '../PrismaDevRepository';
export declare const LaunchArgLocalSchema: z.ZodObject<{
    type: z.ZodLiteral<"local">;
    name: z.ZodString;
}, "strip", z.ZodTypeAny, {
    type: "local";
    name: string;
}, {
    type: "local";
    name: string;
}>;
export type LaunchArgLocal = z.infer<typeof LaunchArgLocalSchema>;
export declare const LaunchArgRemoteSchema: z.ZodObject<{
    type: z.ZodLiteral<"remote">;
    workspaceId: z.ZodString;
    projectId: z.ZodString;
    databaseId: z.ZodString;
    name: z.ZodString;
}, "strip", z.ZodTypeAny, {
    type: "remote";
    workspaceId: string;
    projectId: string;
    databaseId: string;
    name: string;
}, {
    type: "remote";
    workspaceId: string;
    projectId: string;
    databaseId: string;
    name: string;
}>;
export type LaunchArgRemote = z.infer<typeof LaunchArgRemoteSchema>;
declare const LaunchArgSchema: z.ZodUnion<[z.ZodObject<{
    type: z.ZodLiteral<"local">;
    name: z.ZodString;
}, "strip", z.ZodTypeAny, {
    type: "local";
    name: string;
}, {
    type: "local";
    name: string;
}>, z.ZodObject<{
    type: z.ZodLiteral<"remote">;
    workspaceId: z.ZodString;
    projectId: z.ZodString;
    databaseId: z.ZodString;
    name: z.ZodString;
}, "strip", z.ZodTypeAny, {
    type: "remote";
    workspaceId: string;
    projectId: string;
    databaseId: string;
    name: string;
}, {
    type: "remote";
    workspaceId: string;
    projectId: string;
    databaseId: string;
    name: string;
}>]>;
export type LaunchArg = z.infer<typeof LaunchArgSchema>;
export declare function launchStudio({ args, context, ppgRepository, prismaDevRepository, }: {
    args: unknown;
    context: ExtensionContext;
    ppgRepository: PrismaPostgresRepository;
    prismaDevRepository: PrismaDevRepository;
}): Promise<void>;
export {};
