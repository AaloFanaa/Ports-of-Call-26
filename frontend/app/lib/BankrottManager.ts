'use client';

import { Client, IMessage } from '@stomp/stompjs';
import { getWebSocketUrl } from './api-config';

export interface BankrottEvent {
    reedereiNummer: number;
    finalerTalerStand: number;
}

type BankrottListener = (event: BankrottEvent) => void;

class BankrottManager {
    private client: Client | null = null;
    private listeners: Set<BankrottListener> = new Set();
    private verbundenMitSessionId: string | null = null;

    connect(sessionId: string) {
        if (!sessionId) return;

        if (this.client?.active && this.verbundenMitSessionId === sessionId) {
            return;
        }

        if (this.client) {
            this.client.deactivate();
        }

        this.verbundenMitSessionId = sessionId;

        this.client = new Client({
            brokerURL: getWebSocketUrl(),
            reconnectDelay: 5000,
            heartbeatIncoming: 4000,
            heartbeatOutgoing: 4000,
        });

        this.client.onConnect = () => {
            console.log('BankrottManager: Connected to WebSocket');

            this.client?.subscribe(`/spiel/reederei/bankrott/${sessionId}`, (message: IMessage) => {
                if (message.body) {
                    const data = JSON.parse(message.body) as BankrottEvent;
                    console.log('Bankrott-Event empfangen:', data);
                    this.listeners.forEach((callback) => callback(data));
                }
            });
        };

        this.client.onStompError = (frame) => {
            console.error('BankrottManager STOMP Error', frame.headers['message']);
        };

        this.client.activate();
    }

    subscribe(callback: BankrottListener): () => void {
        this.listeners.add(callback);
        return () => this.listeners.delete(callback);
    }

    disconnect() {
        if (this.client) {
            this.client.deactivate();
            this.client = null;
        }
        this.verbundenMitSessionId = null;
    }
}

export const bankrottManager = new BankrottManager();
