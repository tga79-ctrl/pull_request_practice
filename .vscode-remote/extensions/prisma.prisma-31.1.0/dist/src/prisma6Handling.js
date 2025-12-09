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
exports.handleDiagnostic = handleDiagnostic;
const vscode_1 = require("vscode");
const hidePrisma6PromptsConfigKey = 'hidePrisma6Prompts';
const pinToPrisma6ConfigKey = 'pinToPrisma6';
const prisma6UnpinPromptStateKey = 'wasPrisma6UnpinPromptShown';
const prisma6PinPromptStateKey = 'wasPrisma6PinPromptShown';
/**
 * Handles diagnostics related to Prisma 6 and Prisma 7 datasource URL issues.
 * Prompts the user to pin or unpin the workspace to/from Prisma 6 based on the diagnostic message.
 *
 * @param message - The diagnostic message to evaluate.
 */
function handleDiagnostic(message, context) {
    return __awaiter(this, void 0, void 0, function* () {
        const prismaConfig = vscode_1.workspace.getConfiguration('prisma');
        // Avoid showing the prompt multiple times per workspace.
        // Also respect the user's preference to hide the prompts.
        if (prismaConfig.get(hidePrisma6PromptsConfigKey)) {
            return;
        }
        if (isPrisma6MissingDatasourceUrl(message)) {
            // Exit if not pinned to Prisma 6 or if we've already shown the unpin prompt.
            if (!prismaConfig.get(pinToPrisma6ConfigKey) ||
                context.workspaceState.get(prisma6UnpinPromptStateKey, false)) {
                return;
            }
            const selection = yield vscode_1.window.showInformationMessage('Your Prisma schema file is missing the datasource URL and the current workspace is ' +
                'pinned to Prisma 6. The datasource URL is required in Prisma 6, but no longer expected ' +
                'in Prisma 7. If you intend to use Prisma 7, press the button below to unpin the ' +
                'current workspace from Prisma 6. If you want to continue using Prisma 6, you can ignore ' +
                'this message.', 'Unpin this workspace from Prisma 6', 'Do not ask me again');
            if (selection === 'Unpin this workspace from Prisma 6') {
                yield vscode_1.commands.executeCommand('prisma.unpinWorkspaceFromPrisma6');
            }
            else if (selection === 'Do not ask me again') {
                yield prismaConfig.update(hidePrisma6PromptsConfigKey, true, true);
            }
            yield context.workspaceState.update(prisma6UnpinPromptStateKey, true);
        }
        else if (isPrisma7UnexpectedDatasourceUrl(message)) {
            // Exit if we've already shown the pin prompt.
            if (context.workspaceState.get(prisma6PinPromptStateKey, false)) {
                return;
            }
            const selection = yield vscode_1.window.showInformationMessage('Your Prisma schema file contains a datasource URL, which is not supported in Prisma 7. ' +
                'If you intend to use Prisma 6, press the button below to pin the current workspace to ' +
                'Prisma 6. If you want to continue using Prisma 7, you can ignore this message.', 'Pin this workspace to Prisma 6', 'Do not ask me again');
            if (selection === 'Pin this workspace to Prisma 6') {
                yield vscode_1.commands.executeCommand('prisma.pinWorkspaceToPrisma6');
            }
            else if (selection === 'Do not ask me again') {
                yield prismaConfig.update(hidePrisma6PromptsConfigKey, true, true);
            }
            yield context.workspaceState.update(prisma6PinPromptStateKey, true);
        }
    });
}
function isPrisma6MissingDatasourceUrl(message) {
    return message.startsWith('Argument "url" is missing in data source block "db".');
}
function isPrisma7UnexpectedDatasourceUrl(message) {
    return message.startsWith('The datasource property `url` is no longer supported in schema files.');
}
//# sourceMappingURL=prisma6Handling.js.map