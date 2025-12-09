import { Uri } from 'vscode';
import z from 'zod';
export type AuthResult = {
    status: 'success';
    token: string;
    refreshToken: string;
} | {
    status: 'error';
    error: string;
    refreshTokenInvalid: boolean;
};
export declare class AuthError extends Error {
    constructor(message: string);
}
export declare const LoginOptionsSchema: z.ZodDefault<z.ZodOptional<z.ZodObject<{
    utmMedium: z.ZodDefault<z.ZodOptional<z.ZodString>>;
}, "strip", z.ZodTypeAny, {
    utmMedium: string;
}, {
    utmMedium?: string | undefined;
}>>>;
export type LoginOptions = z.infer<typeof LoginOptionsSchema>;
export declare class Auth {
    private readonly extensionId;
    private latestVerifier?;
    private latestState?;
    constructor(extensionId: string);
    login(options: LoginOptions): Promise<void>;
    handleCallback(uri: Uri): Promise<{
        token: string;
        refreshToken: string;
    } | null>;
    refreshToken(refreshToken: string): Promise<AuthResult>;
    private parseTokenResponse;
    private getRedirectUri;
    private base64urlEncode;
    private generateState;
    private generateVerifier;
    private generateChallenge;
}
