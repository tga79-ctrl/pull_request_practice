import * as vscode from 'vscode';
import { type DevInstance, PrismaDevRepository } from './PrismaDevRepository';
export declare class PrismaDevTreeDataProvider implements vscode.TreeDataProvider<DevInstance> {
    private readonly repository;
    readonly onDidChangeTreeData: vscode.Event<DevInstance | undefined | null | void>;
    constructor(repository: PrismaDevRepository);
    getChildren(element?: DevInstance): Promise<DevInstance[]>;
    getTreeItem(element: DevInstance): vscode.TreeItem;
}
