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
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
const vscode = __importStar(require("vscode"));
const assert = __importStar(require("assert"));
const sinon = __importStar(require("sinon"));
const prisma6Handling_1 = require("../../prisma6Handling");
const prisma6MissingDatasourceUrlMessage = 'Argument "url" is missing in data source block "db".';
const prisma7UnexpectedDatasourceUrlMessage = 'The datasource property `url` is no longer supported in schema files.';
const pinToPrisma6Button = 'Pin this workspace to Prisma 6';
const unpinFromPrisma6Button = 'Unpin this workspace from Prisma 6';
const doNotAskAgainButton = 'Do not ask me again';
suite('Prisma 6 Handling Tests', () => {
    let showInformationMessageStub;
    let executeCommandStub;
    let getConfigurationStub;
    let configGetStub;
    let configUpdateStub;
    let mockContext;
    let workspaceStateGetStub;
    let workspaceStateUpdateStub;
    setup(() => {
        // Create stubs for VS Code APIs
        showInformationMessageStub = sinon.stub(vscode.window, 'showInformationMessage');
        executeCommandStub = sinon.stub(vscode.commands, 'executeCommand');
        getConfigurationStub = sinon.stub(vscode.workspace, 'getConfiguration');
        configGetStub = sinon.stub();
        configUpdateStub = sinon.stub();
        workspaceStateGetStub = sinon.stub();
        workspaceStateUpdateStub = sinon.stub();
        const mockConfig = {
            get: configGetStub,
            update: configUpdateStub,
        };
        getConfigurationStub.withArgs('prisma').returns(mockConfig);
        mockContext = {
            workspaceState: {
                get: workspaceStateGetStub,
                update: workspaceStateUpdateStub,
            },
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
        };
        // Default behavior
        configGetStub.returns(false);
        configUpdateStub.resolves();
        executeCommandStub.resolves();
        showInformationMessageStub.resolves(undefined);
        workspaceStateGetStub.withArgs('wasPrisma6UnpinPromptShown', false).returns(false);
        workspaceStateGetStub.withArgs('wasPrisma6PinPromptShown', false).returns(false);
        workspaceStateUpdateStub.resolves();
    });
    teardown(() => {
        sinon.restore();
    });
    suite('Prisma 6 Missing Datasource URL', () => {
        test('shows unpin prompt when pinned to Prisma 6 and prompts not hidden', () => __awaiter(void 0, void 0, void 0, function* () {
            configGetStub.withArgs('pinToPrisma6').returns(true);
            configGetStub.withArgs('hidePrisma6Prompts').returns(false);
            showInformationMessageStub.resolves(unpinFromPrisma6Button);
            yield (0, prisma6Handling_1.handleDiagnostic)(prisma6MissingDatasourceUrlMessage, mockContext);
            sinon.assert.calledOnce(showInformationMessageStub);
            const [, button1, button2] = showInformationMessageStub.firstCall.args;
            assert.strictEqual(button1, unpinFromPrisma6Button);
            assert.strictEqual(button2, doNotAskAgainButton);
            sinon.assert.calledOnceWithExactly(executeCommandStub, 'prisma.unpinWorkspaceFromPrisma6');
            sinon.assert.calledOnceWithExactly(workspaceStateUpdateStub, 'wasPrisma6UnpinPromptShown', true);
        }));
        test('updates config when "Do not ask me again" is selected', () => __awaiter(void 0, void 0, void 0, function* () {
            configGetStub.withArgs('pinToPrisma6').returns(true);
            configGetStub.withArgs('hidePrisma6Prompts').returns(false);
            showInformationMessageStub.resolves(doNotAskAgainButton);
            yield (0, prisma6Handling_1.handleDiagnostic)(prisma6MissingDatasourceUrlMessage, mockContext);
            sinon.assert.calledOnceWithExactly(configUpdateStub, 'hidePrisma6Prompts', true, true);
            sinon.assert.notCalled(executeCommandStub);
            sinon.assert.calledOnceWithExactly(workspaceStateUpdateStub, 'wasPrisma6UnpinPromptShown', true);
        }));
        test('does not show prompt when not pinned to Prisma 6', () => __awaiter(void 0, void 0, void 0, function* () {
            configGetStub.withArgs('pinToPrisma6').returns(false);
            configGetStub.withArgs('hidePrisma6Prompts').returns(false);
            yield (0, prisma6Handling_1.handleDiagnostic)(prisma6MissingDatasourceUrlMessage, mockContext);
            sinon.assert.notCalled(showInformationMessageStub);
            sinon.assert.notCalled(workspaceStateUpdateStub);
        }));
        test('does not show prompt when pinToPrisma6 is undefined', () => __awaiter(void 0, void 0, void 0, function* () {
            configGetStub.withArgs('pinToPrisma6').returns(undefined);
            configGetStub.withArgs('hidePrisma6Prompts').returns(undefined);
            yield (0, prisma6Handling_1.handleDiagnostic)(prisma6MissingDatasourceUrlMessage, mockContext);
            sinon.assert.notCalled(showInformationMessageStub);
            sinon.assert.notCalled(workspaceStateUpdateStub);
        }));
        test('does not show prompt when prompts are hidden', () => __awaiter(void 0, void 0, void 0, function* () {
            configGetStub.withArgs('pinToPrisma6').returns(true);
            configGetStub.withArgs('hidePrisma6Prompts').returns(true);
            yield (0, prisma6Handling_1.handleDiagnostic)(prisma6MissingDatasourceUrlMessage, mockContext);
            sinon.assert.notCalled(showInformationMessageStub);
            sinon.assert.notCalled(workspaceStateUpdateStub);
        }));
        test('does not show prompt when already shown (workspace state)', () => __awaiter(void 0, void 0, void 0, function* () {
            configGetStub.withArgs('pinToPrisma6').returns(true);
            configGetStub.withArgs('hidePrisma6Prompts').returns(false);
            workspaceStateGetStub.withArgs('wasPrisma6UnpinPromptShown', false).returns(true);
            yield (0, prisma6Handling_1.handleDiagnostic)(prisma6MissingDatasourceUrlMessage, mockContext);
            sinon.assert.notCalled(showInformationMessageStub);
            sinon.assert.notCalled(workspaceStateUpdateStub);
        }));
        test('does nothing when user dismisses prompt', () => __awaiter(void 0, void 0, void 0, function* () {
            configGetStub.withArgs('pinToPrisma6').returns(true);
            configGetStub.withArgs('hidePrisma6Prompts').returns(false);
            showInformationMessageStub.resolves(undefined);
            yield (0, prisma6Handling_1.handleDiagnostic)(prisma6MissingDatasourceUrlMessage, mockContext);
            sinon.assert.notCalled(executeCommandStub);
            sinon.assert.notCalled(configUpdateStub);
            sinon.assert.calledOnceWithExactly(workspaceStateUpdateStub, 'wasPrisma6UnpinPromptShown', true);
        }));
    });
    suite('Prisma 7 Unexpected Datasource URL', () => {
        test('shows pin prompt for Prisma 7 message', () => __awaiter(void 0, void 0, void 0, function* () {
            configGetStub.withArgs('hidePrisma6Prompts').returns(false);
            showInformationMessageStub.resolves(pinToPrisma6Button);
            yield (0, prisma6Handling_1.handleDiagnostic)(prisma7UnexpectedDatasourceUrlMessage, mockContext);
            sinon.assert.calledOnce(showInformationMessageStub);
            const [, button1, button2] = showInformationMessageStub.firstCall.args;
            assert.strictEqual(button1, pinToPrisma6Button);
            assert.strictEqual(button2, doNotAskAgainButton);
            sinon.assert.calledOnceWithExactly(executeCommandStub, 'prisma.pinWorkspaceToPrisma6');
            sinon.assert.calledOnceWithExactly(workspaceStateUpdateStub, 'wasPrisma6PinPromptShown', true);
        }));
        test('updates config when "Do not ask me again" is selected', () => __awaiter(void 0, void 0, void 0, function* () {
            configGetStub.withArgs('hidePrisma6Prompts').returns(false);
            showInformationMessageStub.resolves(doNotAskAgainButton);
            yield (0, prisma6Handling_1.handleDiagnostic)(prisma7UnexpectedDatasourceUrlMessage, mockContext);
            sinon.assert.calledOnceWithExactly(configUpdateStub, 'hidePrisma6Prompts', true, true);
            sinon.assert.notCalled(executeCommandStub);
            sinon.assert.calledOnceWithExactly(workspaceStateUpdateStub, 'wasPrisma6PinPromptShown', true);
        }));
        test('does not show prompt when prompts are hidden', () => __awaiter(void 0, void 0, void 0, function* () {
            configGetStub.withArgs('hidePrisma6Prompts').returns(true);
            yield (0, prisma6Handling_1.handleDiagnostic)(prisma7UnexpectedDatasourceUrlMessage, mockContext);
            sinon.assert.notCalled(showInformationMessageStub);
            sinon.assert.notCalled(workspaceStateUpdateStub);
        }));
        test('does not show prompt when already shown (workspace state)', () => __awaiter(void 0, void 0, void 0, function* () {
            configGetStub.withArgs('hidePrisma6Prompts').returns(false);
            workspaceStateGetStub.withArgs('wasPrisma6PinPromptShown', false).returns(true);
            yield (0, prisma6Handling_1.handleDiagnostic)(prisma7UnexpectedDatasourceUrlMessage, mockContext);
            sinon.assert.notCalled(showInformationMessageStub);
            sinon.assert.notCalled(workspaceStateUpdateStub);
        }));
        test('does nothing when user dismisses prompt', () => __awaiter(void 0, void 0, void 0, function* () {
            configGetStub.withArgs('hidePrisma6Prompts').returns(false);
            showInformationMessageStub.resolves(undefined);
            yield (0, prisma6Handling_1.handleDiagnostic)(prisma7UnexpectedDatasourceUrlMessage, mockContext);
            sinon.assert.notCalled(executeCommandStub);
            sinon.assert.notCalled(configUpdateStub);
            sinon.assert.calledOnceWithExactly(workspaceStateUpdateStub, 'wasPrisma6PinPromptShown', true);
        }));
    });
    suite('Message Pattern Matching', () => {
        test('correctly identifies Prisma 6 missing datasource URL message', () => __awaiter(void 0, void 0, void 0, function* () {
            configGetStub.withArgs('pinToPrisma6').returns(true);
            configGetStub.withArgs('hidePrisma6Prompts').returns(false);
            yield (0, prisma6Handling_1.handleDiagnostic)(prisma6MissingDatasourceUrlMessage, mockContext);
            sinon.assert.calledOnce(showInformationMessageStub);
        }));
        test('correctly identifies Prisma 7 unexpected datasource URL message', () => __awaiter(void 0, void 0, void 0, function* () {
            configGetStub.withArgs('hidePrisma6Prompts').returns(false);
            yield (0, prisma6Handling_1.handleDiagnostic)(prisma7UnexpectedDatasourceUrlMessage, mockContext);
            sinon.assert.calledOnce(showInformationMessageStub);
        }));
        test('does not show prompt for unrelated diagnostic messages', () => __awaiter(void 0, void 0, void 0, function* () {
            configGetStub.withArgs('pinToPrisma6').returns(true);
            configGetStub.withArgs('hidePrisma6Prompts').returns(false);
            yield (0, prisma6Handling_1.handleDiagnostic)('Some other error message that is not related to Prisma 6 or 7.', mockContext);
            sinon.assert.notCalled(showInformationMessageStub);
        }));
    });
});
//# sourceMappingURL=prisma6Handling.test.js.map