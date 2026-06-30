'use client';

import { Client, IMessage } from '@stomp/stompjs';
import { SchmuggelAngebotEvent } from '@/app/types/schmuggel';
import { getWebSocketUrl } from './api-config';

type SchmuggelAngebotListener = (event: SchmuggelAngebotEvent) => void;

class SchmuggelManager {
    private client: Client | null = null;
    private listeners: Set<SchmuggelAngebotListener> = new Set();
    private currentSessionId: string | null = null;
    private currentReedereiNummer: number | null = null;

    connect(sessionId: string, reedereiNummer: number) {
        if (!sessionId || reedereiNummer === null) return;

        // Already connected to the same session/reederei
        if (
            this.client?.active &&
            this.currentSessionId === sessionId &&
            this.currentReedereiNummer === reedereiNummer
        ) {
            return;
        }

        // Disconnect existing connection if different
        if (this.client) {
            this.client.deactivate();
        }

        this.currentSessionId = sessionId;
        this.currentReedereiNummer = reedereiNummer;

        this.client = new Client({
            brokerURL: getWebSocketUrl(),
            reconnectDelay: 5000,
            heartbeatIncoming: 4000,
            heartbeatOutgoing: 4000,
        });

        this.client.onConnect = () => {
            console.log('SchmuggelManager: Connected to WebSocket');

            // Subscribe to schmuggel offers for this reederei
            const topic = `/spiel/schmuggel/angebot/${sessionId}/${reedereiNummer}`;
            console.log('SchmuggelManager: Subscribing to', topic);

            this.client?.subscribe(topic, (message: IMessage) => {
                if (message.body) {
                    console.log('SchmuggelManager: Received event', message.body);
                    const event = JSON.parse(message.body) as SchmuggelAngebotEvent;
                    this.listeners.forEach((callback) => callback(event));
                }
            });
        };

        this.client.onStompError = (frame) => {
            console.error('SchmuggelManager STOMP Error', frame.headers['message']);
        };

        this.client.activate();
    }

    subscribe(callback: SchmuggelAngebotListener): () => void {
        this.listeners.add(callback);
        return () => this.listeners.delete(callback);
    }

    disconnect() {
        if (this.client) {
            this.client.deactivate();
            this.client = null;
        }
        this.currentSessionId = null;
        this.currentReedereiNummer = null;
    }
}

export const schmuggelManager = new SchmuggelManager();
