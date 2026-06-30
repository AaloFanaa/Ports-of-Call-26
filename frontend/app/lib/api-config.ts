function requireEnv(name: string, value: string | undefined): string {
    if (!value) {
        throw new Error(`Missing required environment variable: ${name}`);
    }
    return value;
}

export const PUBLIC_API_URL = requireEnv('NEXT_PUBLIC_API_URL', process.env.NEXT_PUBLIC_API_URL);
export const WS_URL = requireEnv('NEXT_PUBLIC_WS_URL', process.env.NEXT_PUBLIC_WS_URL);

export function getWebSocketUrl(): string {
    if (process.env.NODE_ENV !== 'production' && process.env.NEXT_PUBLIC_WS_URL) {
        return process.env.NEXT_PUBLIC_WS_URL;
    }

    if (typeof window !== 'undefined') {
        const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
        return `${protocol}//${window.location.host}/ws`;
    }

    return requireEnv('NEXT_PUBLIC_WS_URL', process.env.NEXT_PUBLIC_WS_URL);
}

export function getServerApiUrl(): string {
    return requireEnv('API_URL', process.env.API_URL);
}

export function getFrachtboerseApiUrl(): string {
    return process.env.FRACHTBOERSE_API_URL || PUBLIC_API_URL || 'http://localhost:8081';
}

export function getSchiffsboerseApiUrl(): string {
    return process.env.SCHIFFSBOERSE_API_URL || PUBLIC_API_URL;
}
