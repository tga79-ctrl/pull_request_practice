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
exports.ensureLoggedIn = ensureLoggedIn;
const vscode_1 = require("vscode");
const handleCommandError_1 = require("../shared-ui/handleCommandError");
const LOGIN_TIMEOUT_MS = 2 * 60 * 1000;
function waitForWorkspaceAccess(ppgRepository) {
    return __awaiter(this, void 0, void 0, function* () {
        const hasWorkspaces = () => __awaiter(this, void 0, void 0, function* () { return (yield ppgRepository.getWorkspaces({ reload: true })).length > 0; });
        if (yield hasWorkspaces())
            return;
        yield vscode_1.window.withProgress({
            location: vscode_1.ProgressLocation.Notification,
            title: 'Waiting for Prisma login to finish...',
            cancellable: true,
        }, (_, cancelToken) => {
            let listener;
            let cancellation;
            let timeout;
            return new Promise((resolve, reject) => {
                listener = ppgRepository.refreshEventEmitter.event(() => __awaiter(this, void 0, void 0, function* () {
                    if (yield hasWorkspaces())
                        return resolve();
                }));
                cancellation = cancelToken.onCancellationRequested(() => {
                    reject(new handleCommandError_1.CommandAbortError('Login cancelled.'));
                });
                timeout = setTimeout(() => {
                    reject(new handleCommandError_1.CommandAbortError('Login timed out. Please try again.'));
                }, LOGIN_TIMEOUT_MS);
                if (cancelToken.isCancellationRequested) {
                    reject(new handleCommandError_1.CommandAbortError('Login cancelled.'));
                    return;
                }
                void hasWorkspaces()
                    .then((hasAccess) => {
                    if (hasAccess)
                        resolve();
                })
                    .catch((error) => reject(error));
            }).finally(() => {
                clearTimeout(timeout);
                listener === null || listener === void 0 ? void 0 : listener.dispose();
                cancellation === null || cancellation === void 0 ? void 0 : cancellation.dispose();
            });
        });
    });
}
function ensureLoggedIn(ppgRepository, loginOptions) {
    return __awaiter(this, void 0, void 0, function* () {
        const hasWorkspaces = (yield ppgRepository.getWorkspaces()).length > 0;
        if (hasWorkspaces) {
            return;
        }
        const confirmation = yield vscode_1.window.showInformationMessage('You need to login to Prisma to deploy your local Postgres DB.', { modal: true }, 'Sign in now');
        if (confirmation !== 'Sign in now') {
            return;
        }
        yield vscode_1.commands.executeCommand('prisma.login', loginOptions);
        yield waitForWorkspaceAccess(ppgRepository);
        const postLoginWorkspaces = yield ppgRepository.getWorkspaces();
        if (postLoginWorkspaces.length === 0) {
            throw new handleCommandError_1.CommandAbortError('Login required before deploying Prisma Dev instance.');
        }
    });
}
//# sourceMappingURL=ensureLoggedIn.js.map