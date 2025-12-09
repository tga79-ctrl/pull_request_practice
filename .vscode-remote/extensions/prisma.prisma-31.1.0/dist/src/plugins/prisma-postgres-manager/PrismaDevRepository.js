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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PrismaDevRepository = exports.DevInstanceSchema = void 0;
const chokidar_1 = __importDefault(require("chokidar"));
const env_paths_1 = __importDefault(require("env-paths"));
const node_child_process_1 = require("node:child_process");
const vscode_1 = require("vscode");
const zod_1 = require("zod");
/**
 * FIXME: SHOULD BE EXPOSED BY `@prisma/dev/internal/state` IN THE FUTURE
 */
const STATE_FOLDER_PATH = (0, env_paths_1.default)('prisma-dev').data;
exports.DevInstanceSchema = zod_1.z.object({
    id: zod_1.z.string(),
    name: zod_1.z.string(),
    url: zod_1.z.string().url(),
    pid: zod_1.z.number().nullish(),
    running: zod_1.z.boolean(),
    ports: zod_1.z.array(zod_1.z.number().int().min(1).max(65535)).length(3),
});
class PrismaDevRepository {
    constructor(context) {
        this.context = context;
        this.cache = new CacheManager();
        this.refreshEventEmitter = new vscode_1.EventEmitter();
        const watcher = chokidar_1.default.watch(STATE_FOLDER_PATH, { ignoreInitial: true, usePolling: true });
        watcher.on('addDir', () => this.refreshEventEmitter.fire());
        watcher.on('unlinkDir', () => this.refreshEventEmitter.fire());
        watcher.on('change', () => this.refreshEventEmitter.fire());
        context.subscriptions.push({ dispose: () => watcher.close() });
    }
    startInstance(args) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const { name } = args;
                const database = yield this.getInstance({ name });
                if (database === null || database === void 0 ? void 0 : database.running) {
                    return;
                }
                const { fsPath } = vscode_1.Uri.joinPath(this.context.extensionUri, ...['dist', 'src', 'plugins', 'prisma-postgres-manager', 'utils', 'spawnPpgDevServer.js']);
                let succeededStarting, failedStarting;
                const startedPromise = new Promise((resolve, reject) => {
                    succeededStarting = resolve;
                    failedStarting = reject;
                });
                const child = (0, node_child_process_1.fork)(fsPath, [name], { detached: true, stdio: ['ignore', 'ignore', 'ignore', 'ipc'] });
                child.once('error', (error) => failedStarting(error));
                child.once('message', (message) => {
                    if (typeof message !== 'object' || message == null) {
                        return;
                    }
                    if ('type' in message && message.type === 'started') {
                        return succeededStarting();
                    }
                    if ('error' in message) {
                        const errorMsg = typeof message.error === 'string' ? message.error : 'Unknown error';
                        failedStarting(new Error(errorMsg));
                    }
                });
                try {
                    yield startedPromise;
                }
                finally {
                    child.disconnect();
                    child.unref();
                    child.removeAllListeners();
                }
            }
            finally {
                this.refreshEventEmitter.fire();
            }
        });
    }
    deleteInstance(args) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const { name } = args;
                const database = yield this.getInstance({ name });
                if (!database) {
                    return;
                }
                const { deleteServer } = yield import('@prisma/dev/internal/state');
                yield deleteServer(name, true);
            }
            finally {
                this.refreshEventEmitter.fire();
            }
        });
    }
    deployInstance(args) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const { name, url } = args;
                yield this.stopInstance({ name });
                const { ServerState } = yield import('@prisma/dev/internal/state');
                const state = yield ServerState.createExclusively({ name, persistenceMode: 'stateful' });
                try {
                    const { dumpDB } = yield import('@prisma/dev/internal/db');
                    const dump = yield dumpDB({ dataDir: state.pgliteDataDirPath });
                    const { Client } = yield import('@prisma/ppg');
                    yield new Client({ connectionString: url }).query(dump, []);
                }
                finally {
                    yield state.close();
                }
            }
            finally {
                this.refreshEventEmitter.fire();
            }
        });
    }
    getInstance(args) {
        return __awaiter(this, void 0, void 0, function* () {
            const { name } = args;
            const instances = yield this.getInstances();
            return instances.find((instance) => instance.name === name);
        });
    }
    getInstanceConnectionString(args) {
        return __awaiter(this, void 0, void 0, function* () {
            const { name } = args;
            const instance = yield this.getInstance({ name });
            if (!(instance === null || instance === void 0 ? void 0 : instance.running)) {
                this.refreshEventEmitter.fire();
                throw new Error('This database has been deleted or stopped');
            }
            return instance.url;
        });
    }
    getInstances() {
        return __awaiter(this, void 0, void 0, function* () {
            const cached = this.cache.getInstances();
            if (cached) {
                return cached;
            }
            const { isServerRunning, ServerState } = yield import('@prisma/dev/internal/state');
            const states = yield ServerState.scan();
            const instances = states.map((state) => {
                var _a;
                return ({
                    id: state.name,
                    name: state.name,
                    pid: state.pid != null && state.pid !== process.pid ? state.pid : undefined,
                    ports: [state.port, state.databasePort, state.shadowDatabasePort],
                    running: state.pid !== process.pid && isServerRunning(state),
                    url: ((_a = state.exports) === null || _a === void 0 ? void 0 : _a.database.connectionString) || 'http://offline',
                });
            });
            this.cache.setInstances(instances);
            return instances;
        });
    }
    stopInstance(args) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const { name } = args;
                const instance = yield this.getInstance({ name });
                if (!(instance === null || instance === void 0 ? void 0 : instance.running)) {
                    return;
                }
                const { killServer } = yield import('@prisma/dev/internal/state');
                yield killServer(name, true);
            }
            finally {
                this.refreshEventEmitter.fire();
            }
        });
    }
}
exports.PrismaDevRepository = PrismaDevRepository;
class CacheManager {
    clear() {
        this.instances = undefined;
    }
    getInstances() {
        if (!this.instances || Date.now() - this.instances.timestamp >= 100) {
            return;
        }
        return this.instances.data;
    }
    setInstances(instances) {
        this.instances = { timestamp: Date.now(), data: instances };
    }
}
//# sourceMappingURL=PrismaDevRepository.js.map