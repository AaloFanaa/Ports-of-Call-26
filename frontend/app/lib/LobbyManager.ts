'use client';

import { Client, IMessage, StompSubscription } from '@stomp/stompjs';
import { LobbyState } from '@/app/types/lobby';
import { getWebSocketUrl } from './api-config';

type LobbyListener = (state: LobbyState) => void;

class LobbyManager {
    private client: Client | null = null;
    private listeners: Set<LobbyListener> = new Set();
    private currentSessionId: string | null = null;
    private lobbySubscription: StompSubscription | null = null;
    private verbunden = false;
    private connectPromise: Promise<void> | null = null;

    connect(sessionId: string) {
        if (!sessionId) return;

        if (this.client?.active && this.currentSessionId === sessionId) {
            return this.connectPromise || Promise.resolve();
        }

        if (this.client) {
            this.client.deactivate();
            this.client = null;
            this.verbunden = false;
        }

        this.currentSessionId = sessionId;

        this.connectPromise = new Promise((resolve, reject) => {
            const client = new Client({
                brokerURL: getWebSocketUrl(),
                reconnectDelay: 5000,
                debug: (str) => console.log(new Date().toISOString(), str),
                heartbeatIncoming: 4000,
                heartbeatOutgoing: 4000,
            });

            client.onConnect = () => {
                console.log('✓ STOMP Connected for session:', sessionId);
                this.verbunden = true;
                this.lobbySubscription = client?.subscribe(`/spiel/lobby/${sessionId}`, (message: IMessage) => {
                    if (!message.body) {
                        console.warn('Empty message body received');
                        return;
                    }
                    try {
                        const state = JSON.parse(message.body) as LobbyState;
                        // this.lastState = state;
                        this.listeners.forEach((callback) => callback(state));
                    } catch (e) {
                        console.error('Failed to parse lobby state:', e);
                    }
                }) as StompSubscription;
                resolve();
            };

            client.onWebSocketClose = () => {
                console.warn('WebSocket closed');
                this.verbunden = false;
            };

            client.onStompError = (frame) => {
                console.error('STOMP Error:', frame.headers['message'], frame.body);
                this.verbunden = false;
                reject(new Error(frame.headers['message'] as string));
            };

            client.onWebSocketError = (error) => {
                console.error('WebSocket Error:', error);
                reject(error);
            };

            this.client = client;
            client.activate();
        });

        return this.connectPromise;
    }

    subscribe(callback: LobbyListener): () => void {
        console.log('Adding lobby listener, current count:', this.listeners.size + 1);
        this.listeners.add(callback);

        return () => {
            this.listeners.delete(callback);
            console.log('Removed lobby listener, remaining count:', this.listeners.size);
        };
    }

    istVerbunden(): boolean {
        return this.verbunden;
    }

    async setReady(sessionId: string, reedereiNummer: number, ready: boolean) {
        if (this.connectPromise) {
            try {
                await this.connectPromise;
            } catch (e) {
                console.error('Failed to connect before setting ready:', e);
                throw new Error('Nicht mit Lobby-WebSocket verbunden');
            }
        }

        if (!this.client?.active || !this.verbunden) {
            console.error('Not connected. Client active:', this.client?.active, 'Verbunden:', this.verbunden);
            throw new Error('Nicht mit Lobby-WebSocket verbunden');
        }

        console.log('Publishing ready status:', { sessionId, reedereiNummer, ready });
        this.client.publish({
            destination: '/app/lobby/ready',
            body: JSON.stringify({ sessionId, reedereiNummer, ready }),
        });
    }

    disconnect() {
        if (this.lobbySubscription) {
            this.lobbySubscription.unsubscribe();
            this.lobbySubscription = null;
        }

        if (this.client) {
            this.client.deactivate();
            this.client = null;
        }

        this.verbunden = false;
        this.currentSessionId = null;
        // this.lastState = null;
    }
}

export const lobbyManager = new LobbyManager();
