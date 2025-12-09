"use strict";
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
const vscode_1 = require("vscode");
const PrismaPostgresTreeDataProvider_1 = require("./PrismaPostgresTreeDataProvider");
const createRemoteDatabase_1 = require("./commands/createRemoteDatabase");
const PrismaPostgresRepository_1 = require("./PrismaPostgresRepository");
const createProjectInclDatabase_1 = require("./commands/createProjectInclDatabase");
const deleteProject_1 = require("./commands/deleteProject");
const deleteRemoteDatabase_1 = require("./commands/deleteRemoteDatabase");
const handleCommandError_1 = require("./shared-ui/handleCommandError");
const logout_1 = require("./commands/logout");
const login_1 = require("./commands/login");
const auth_1 = require("./management-api/auth");
const ConnectionStringStorage_1 = require("./ConnectionStringStorage");
const getRemoteDatabaseConnectionString_1 = require("./commands/getRemoteDatabaseConnectionString");
const launchStudio_1 = require("./commands/launchStudio");
const PDPAuthLoginTool_1 = require("./ai-tools/PDPAuthLoginTool");
const PDPCreatePPGTool_1 = require("./ai-tools/PDPCreatePPGTool");
const deployPrismaDevInstance_1 = require("./commands/deployPrismaDevInstance");
const PrismaDevTreeDataProvider_1 = require("./PrismaDevTreeDataProvider");
const PrismaDevRepository_1 = require("./PrismaDevRepository");
exports.default = {
    name: 'Prisma Postgres',
    enabled() {
        return true;
    },
    activate(context) {
        const auth = new auth_1.Auth(context.extension.id);
        const connectionStringStorage = new ConnectionStringStorage_1.ConnectionStringStorage(context.secrets);
        const ppgRepository = new PrismaPostgresRepository_1.PrismaPostgresRepository(auth, connectionStringStorage);
        const prismaDevRepository = new PrismaDevRepository_1.PrismaDevRepository(context);
        vscode_1.window.registerUriHandler({
            handleUri(uri) {
                void (0, login_1.handleAuthCallback)({ uri, ppgRepository, auth });
            },
        });
        vscode_1.window.registerTreeDataProvider('prismaPostgresDatabases', new PrismaPostgresTreeDataProvider_1.PrismaPostgresTreeDataProvider(ppgRepository));
        vscode_1.window.registerTreeDataProvider('prismaDevInstances', new PrismaDevTreeDataProvider_1.PrismaDevTreeDataProvider(prismaDevRepository));
        context.subscriptions.push(vscode_1.commands.registerCommand('prisma.refresh', () => {
            ppgRepository.triggerRefresh();
        }), vscode_1.commands.registerCommand('prisma.login', (args) => __awaiter(this, void 0, void 0, function* () {
            yield (0, handleCommandError_1.handleCommandError)('Login', () => (0, login_1.login)(ppgRepository, auth, args));
        })), vscode_1.commands.registerCommand('prisma.logout', (args) => __awaiter(this, void 0, void 0, function* () {
            yield (0, handleCommandError_1.handleCommandError)('Logout', () => (0, logout_1.logout)(ppgRepository, args));
        })), vscode_1.commands.registerCommand('prisma.createProject', (args) => __awaiter(this, void 0, void 0, function* () {
            yield (0, handleCommandError_1.handleCommandError)('Create Project', () => (0, createProjectInclDatabase_1.createProjectInclDatabase)(ppgRepository, args, {}));
        })), vscode_1.commands.registerCommand('prisma.deleteProject', (args) => __awaiter(this, void 0, void 0, function* () {
            yield (0, handleCommandError_1.handleCommandError)('Delete Project', () => (0, deleteProject_1.deleteProject)(ppgRepository, args));
        })), vscode_1.commands.registerCommand('prisma.openProjectInPrismaConsole', (args) => __awaiter(this, void 0, void 0, function* () {
            if ((0, PrismaPostgresRepository_1.isProject)(args)) {
                yield vscode_1.env.openExternal(vscode_1.Uri.parse(`https://console.prisma.io/${args.workspaceId}/${args.id}/environments`));
            }
            else {
                throw new Error('Invalid arguments');
            }
        })), vscode_1.commands.registerCommand('prisma.createRemoteDatabase', (args) => __awaiter(this, void 0, void 0, function* () {
            yield (0, handleCommandError_1.handleCommandError)('Create Remote Database', () => (0, createRemoteDatabase_1.createRemoteDatabase)(ppgRepository, args, {}));
        })), vscode_1.commands.registerCommand('prisma.getRemoteDatabaseConnectionString', (args) => __awaiter(this, void 0, void 0, function* () {
            yield (0, handleCommandError_1.handleCommandError)('Get Connection String', () => (0, getRemoteDatabaseConnectionString_1.getRemoteDatabaseConnectionString)(ppgRepository, args));
        })), vscode_1.commands.registerCommand('prisma.openRemoteDatabaseInPrismaConsole', (args) => __awaiter(this, void 0, void 0, function* () {
            if ((0, PrismaPostgresRepository_1.isRemoteDatabase)(args)) {
                yield vscode_1.env.openExternal(vscode_1.Uri.parse(`https://console.prisma.io/${args.workspaceId}/${args.projectId}/${args.id}/dashboard`));
            }
            else {
                throw new Error('Invalid arguments');
            }
        })), vscode_1.commands.registerCommand('prisma.deleteRemoteDatabase', (args) => __awaiter(this, void 0, void 0, function* () {
            yield (0, handleCommandError_1.handleCommandError)('Delete Remote Database', () => (0, deleteRemoteDatabase_1.deleteRemoteDatabase)(ppgRepository, args));
        })), vscode_1.commands.registerCommand('prisma.studio.launchForDatabase', (args) => __awaiter(this, void 0, void 0, function* () {
            yield (0, handleCommandError_1.handleCommandError)('Launch Studio', () => (0, launchStudio_1.launchStudio)({ args, context, ppgRepository, prismaDevRepository }));
        })), 
        /** Local Db Commands */
        vscode_1.commands.registerCommand('prisma.createDevInstance', () => __awaiter(this, void 0, void 0, function* () {
            yield (0, handleCommandError_1.handleCommandError)('Create Local Database', () => __awaiter(this, void 0, void 0, function* () {
                const name = yield vscode_1.window.showInputBox({
                    prompt: 'Enter your `prisma dev` instance name',
                    placeHolder: 'e.g., MyAwesomeProject',
                    value: 'default',
                });
                yield prismaDevRepository.startInstance({ name: name !== null && name !== void 0 ? name : 'default' });
            }));
        })), vscode_1.commands.registerCommand('prisma.stopDevInstance', (args) => __awaiter(this, void 0, void 0, function* () {
            yield (0, handleCommandError_1.handleCommandError)('Stop Local Database', () => prismaDevRepository.stopInstance(PrismaDevRepository_1.DevInstanceSchema.parse(args)));
        })), vscode_1.commands.registerCommand('prisma.startDevInstance', (args) => __awaiter(this, void 0, void 0, function* () {
            yield (0, handleCommandError_1.handleCommandError)('Start Local Database', () => prismaDevRepository.startInstance(PrismaDevRepository_1.DevInstanceSchema.parse(args)));
        })), vscode_1.commands.registerCommand('prisma.deleteDevInstance', (args) => __awaiter(this, void 0, void 0, function* () {
            yield (0, handleCommandError_1.handleCommandError)('Delete Local Database', () => prismaDevRepository.deleteInstance(PrismaDevRepository_1.DevInstanceSchema.parse(args)));
        })), vscode_1.commands.registerCommand('prisma.copyDevInstanceURL', (args) => __awaiter(this, void 0, void 0, function* () {
            yield (0, handleCommandError_1.handleCommandError)('Copy Local Database URL', () => __awaiter(this, void 0, void 0, function* () {
                const { name } = PrismaDevRepository_1.DevInstanceSchema.parse(args);
                const url = yield prismaDevRepository.getInstanceConnectionString({ name });
                yield vscode_1.env.clipboard.writeText(url);
                yield vscode_1.window.showInformationMessage('Prisma Dev URL copied to your clipboard!');
            }));
        })), vscode_1.commands.registerCommand('prisma.deployDevInstance', (args) => __awaiter(this, void 0, void 0, function* () {
            yield (0, handleCommandError_1.handleCommandError)('Deploy Local Database', () => (0, deployPrismaDevInstance_1.deployPrismaDevInstance)({ args, context, ppgRepository, prismaDevRepository }));
        })));
        context.subscriptions.push(vscode_1.lm.registerTool('prisma-platform-login', new PDPAuthLoginTool_1.PDPAuthLoginTool()));
        context.subscriptions.push(vscode_1.lm.registerTool('prisma-postgres-create-database', new PDPCreatePPGTool_1.PDPCreatePPGTool(ppgRepository)));
    },
    deactivate() { },
};
//# sourceMappingURL=index.js.map