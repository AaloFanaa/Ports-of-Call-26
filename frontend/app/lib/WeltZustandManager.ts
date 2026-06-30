'use client';

import { Client, IMessage } from '@stomp/stompjs';
import WeltZustand from '@/app/types/websocket/WeltZustand';
import { getWebSocketUrl } from './api-config';

type WeltZustandListener = (data: WeltZustand) => void;

class WeltZustandManager {
    private client: Client | null = null;
    private listeners: Set<WeltZustandListener> = new Set();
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
            console.log('Connected to Websocket');

            this.client?.subscribe(`/spiel/weltzustand/${sessionId}`, (message: IMessage) => {
                if (message.body) {
                    const data = JSON.parse(message.body) as WeltZustand;
                    this.listeners.forEach((callback) => callback(data));
                }
            });
        };

        this.client.onStompError = (frame) => {
            console.error('STOMP Error', frame.headers['message']);
        };

        this.client.activate();
    }

    subscribe(callback: WeltZustandListener): () => void {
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

export const weltZustandManager = new WeltZustandManager();
