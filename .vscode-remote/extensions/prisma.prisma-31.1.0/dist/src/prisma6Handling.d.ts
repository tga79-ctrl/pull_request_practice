import { ExtensionContext } from 'vscode';
/**
 * Handles diagnostics related to Prisma 6 and Prisma 7 datasource URL issues.
 * Prompts the user to pin or unpin the workspace to/from Prisma 6 based on the diagnostic message.
 *
 * @param message - The diagnostic message to evaluate.
 */
export declare function handleDiagnostic(message: string, context: ExtensionContext): Promise<void>;
