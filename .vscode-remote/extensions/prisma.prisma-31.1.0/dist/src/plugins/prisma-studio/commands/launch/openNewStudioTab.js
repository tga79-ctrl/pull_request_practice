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
exports.openNewStudioTab = openNewStudioTab;
const vscode_1 = require("vscode");
const getStudioPageHtml_1 = require("./getStudioPageHtml");
const startStudioServer_1 = require("./startStudioServer");
const telemetryReporter_1 = __importDefault(require("../../../../telemetryReporter"));
const getPackageJSON_1 = require("../../../../getPackageJSON");
const openPanels = new Map();
function getPanelKey(args) {
    if (!args.database) {
        return `manual:${args.dbUrl}`;
    }
    const { database } = args;
    if (database.type === 'local') {
        return `local:${database.name}`;
    }
    const nameKey = `${database.workspaceId}/${database.projectId}/${database.databaseId}`;
    return `remote:${nameKey}`;
}
/**
 * Opens Prisma Studio in a webview panel.
 * @param args - An object containing the database URL and extension context.
 */
function openNewStudioTab(args) {
    return __awaiter(this, void 0, void 0, function* () {
        var _a, _b, _c;
        const panelKey = getPanelKey(args);
        const existingPanel = openPanels.get(panelKey);
        if (existingPanel) {
            existingPanel.reveal((_a = existingPanel.viewColumn) !== null && _a !== void 0 ? _a : vscode_1.ViewColumn.One, false);
            return;
        }
        const { context } = args;
        const packageJSON = (0, getPackageJSON_1.getPackageJSON)(context);
        const telemetryReporter = new telemetryReporter_1.default(`prisma.${packageJSON.name || 'prisma-unknown'}.studio`, packageJSON.version || '0.0.0');
        const { server, url } = yield (0, startStudioServer_1.startStudioServer)(Object.assign(Object.assign({}, args), { telemetryReporter }));
        const panelTitle = (_c = (_b = args.database) === null || _b === void 0 ? void 0 : _b.name) !== null && _c !== void 0 ? _c : 'Studio';
        const panel = vscode_1.window.createWebviewPanel('studio', panelTitle, vscode_1.ViewColumn.One, {
            enableScripts: true,
            retainContextWhenHidden: true,
        });
        openPanels.set(panelKey, panel);
        panel.iconPath = vscode_1.Uri.joinPath(context.extensionUri, 'prisma_icon.svg');
        panel.webview.html = (0, getStudioPageHtml_1.getStudioPageHtml)({ serverUrl: url });
        panel.onDidDispose(() => {
            const registeredPanel = openPanels.get(panelKey);
            if (registeredPanel === panel) {
                openPanels.delete(panelKey);
            }
            server.close();
            console.log(`Studio server has been closed (${url})`);
            telemetryReporter.dispose();
        });
    });
}
//# sourceMappingURL=openNewStudioTab.js.map