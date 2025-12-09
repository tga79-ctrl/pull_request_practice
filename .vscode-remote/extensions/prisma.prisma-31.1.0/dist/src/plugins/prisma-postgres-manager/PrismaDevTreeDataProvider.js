"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PrismaDevTreeDataProvider = void 0;
const vscode = __importStar(require("vscode"));
class PrismaDevTreeDataProvider {
    constructor(repository) {
        this.repository = repository;
        this.onDidChangeTreeData = repository.refreshEventEmitter.event;
    }
    getChildren(element) {
        return __awaiter(this, void 0, void 0, function* () {
            const devInstances = yield this.repository.getInstances();
            if (!element) {
                yield vscode.commands.executeCommand('setContext', 'prisma.showDevWelcome', devInstances.length === 0);
            }
            return devInstances;
        });
    }
    getTreeItem(element) {
        return new DevInstanceTreeItem(element);
    }
}
exports.PrismaDevTreeDataProvider = PrismaDevTreeDataProvider;
class DevInstanceTreeItem extends vscode.TreeItem {
    constructor(element) {
        const { name, running } = element;
        super(name, vscode.TreeItemCollapsibleState.None);
        this.command = {
            arguments: [{ type: 'local', name }],
            command: 'prisma.studio.launchForDatabase',
            title: 'Launch Prisma Studio',
        };
        this.contextValue = running ? 'prismaLocalDatabaseItemStarted' : 'prismaLocalDatabaseItemStopped';
        this.iconPath = new vscode.ThemeIcon('database');
        this.id = `local-database-${name}`;
        const sortedPorts = [...element.ports].sort((a, b) => a - b);
        const arePortsConsecutive = sortedPorts.every((port, index) => port === sortedPorts[0] + index);
        this.description = running
            ? `running @ ports ${arePortsConsecutive ? `${sortedPorts[0]}-${sortedPorts.at(-1)}` : sortedPorts.join(',')}`
            : 'stopped';
    }
}
//# sourceMappingURL=PrismaDevTreeDataProvider.js.map