'use client';

import { useEffect, useState } from 'react';
import { schiffBewegen, schiffBetanken, schiffReparieren, schiffVerkaufen } from '@/app/lib/actions';
import { Ship, Fuel, Activity, Wrench, ChevronDown, ChevronRight } from 'lucide-react';
import { cn } from '@sglara/cn';
import SchiffDto from '@/app/types/websocket/SchiffDto';
import HafenDto from '@/app/types/websocket/HafenDto';

interface SchiffAccordionProps {
    schiff: SchiffDto;
    haefen: HafenDto[] | undefined;
    reedereiNummer: number;
    verkaufsFaktor: number;
}

export default function SchiffAccordion({ schiff, haefen, reedereiNummer, verkaufsFaktor }: SchiffAccordionProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [verkaufenBestaetigungOffen, setVerkaufenBestaetigenOffen] = useState(false);

    const currentHafen = haefen?.find((h) => h.nummer === schiff?.hafen);
    const hafenName = currentHafen?.hafenName || schiff?.hafen;
    const isMoving = schiff?.schiffsstatus !== 'IM_HAFEN';
    const tankProzent = ((schiff.tankFuellung / schiff.tankKapazitaet) * 100).toFixed(1);

    const [sessionId, setSessionId] = useState<string | null>(null);

    useEffect(() => {
        const saved = sessionStorage.getItem('spieler-session');
        if (saved) {
            const data = JSON.parse(saved);
            setSessionId(data.sessionId);
        }
    }, []);

    const zielAuswaehlen = async (zielNummer: number) => {
        setLoading(true);
        setError(null);
        try {
            // Dispatch custom event to trigger MinispielManager (Ausfahren minigame)
            const event = new CustomEvent('schiff-bewegen-request', {
                detail: { schiffNummer: schiff.nummer, zielHafenId: zielNummer }
            });
            window.dispatchEvent(event);
            console.log('Dispatched schiff-bewegen-request event:', { schiffNummer: schiff.nummer, zielHafenId: zielNummer });
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Ein Fehler ist aufgetreten');
        } finally {
            setLoading(false);
        }
    };

    const betanken = async () => {
        setLoading(true);
        setError(null);
        try {
            await schiffBetanken(sessionId, reedereiNummer, schiff.nummer!);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Ein Fehler ist aufgetreten');
        } finally {
            setLoading(false);
        }
    };

    const reparieren = async () => {
        setLoading(true);
        setError(null);
        try {
            await schiffReparieren(sessionId, reedereiNummer, schiff.nummer!);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Ein Fehler ist aufgetreten');
        } finally {
            setLoading(false);
        }
    };

    const verkaufen = async () => {
        setLoading(true);
        setError(null);
        try {
            await schiffVerkaufen(sessionId, reedereiNummer, schiff.nummer!);
            setVerkaufenBestaetigenOffen(false);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Ein Fehler ist aufgetreten');
        } finally {
            setLoading(false);
        }
    };

    // @ts-expect-error - Backend switched to schiffName but types are generated from an older schema.
    const displaySchiffName = schiff.schiffName || schiff.reservedName;

    return (
        <div className='border-b border-wood-500/20'>
            <button onClick={() => setIsOpen(!isOpen)} className='w-full flex items-center gap-3 p-4 hover:bg-cream-100 transition-colors text-left'>
                {isOpen ? <ChevronDown size={16} className='text-wood-500' /> : <ChevronRight size={16} className='text-wood-500' />}
                <Ship size={20} className={cn('transition-colors', isMoving ? 'text-status-info' : 'text-wood-600')} />
                <div className='flex flex-col flex-1'>
                    <span className='text-sm font-semibold text-wood-900'>{displaySchiffName}</span>
                    <span className='text-[10px] text-wood-500 uppercase font-bold tracking-tight'>
                        {isMoving ? 'Auf See' : hafenName} • {schiff.schiffsstatus}
                    </span>
                </div>
                <div className='flex gap-2 items-center'>
                    <div className='flex flex-col items-end'>
                        <div className='flex items-center gap-1 text-[10px] font-bold text-wood-600'>
                            <Fuel size={10} className={cn((schiff.tankFuellung ?? 0) > 20 ? 'text-status-success' : 'text-status-danger')} />
                            <span>{tankProzent}%</span>
                        </div>
                        <div className='flex items-center gap-1 text-[10px] font-bold text-wood-600'>
                            <Activity
                                size={10}
                                className={cn(
                                    (schiff.zustand ?? 0) > 75
                                        ? 'text-status-success'
                                        : (schiff.zustand ?? 0) > 40
                                        ? 'text-status-warning'
                                        : 'text-status-danger'
                                )}
                            />
                            <span>{schiff.zustand}%</span>
                        </div>
                    </div>
                </div>
            </button>

            {isOpen && (
                <div className='p-4 pt-0 space-y-4 bg-cream-50/60'>
                    <div className='px-2 space-y-3 pt-2'>
                        <div className='space-y-1'>
                            <div className='flex justify-between text-[10px] font-bold text-wood-500 uppercase tracking-tight'>
                                <div className='flex items-center gap-1'>
                                    <Fuel size={12} />
                                    <span>Treibstoff</span>
                                </div>
                                <span>{tankProzent}%</span>
                            </div>
                            <div className='w-full bg-cream-100 rounded-full h-1.5'>
                                <div
                                    className={cn(
                                        'h-1.5 rounded-full transition-all duration-500',
                                        (schiff.tankFuellung ?? 0) > 60
                                            ? 'bg-status-success'
                                            : (schiff.tankFuellung ?? 0) > 20
                                            ? 'bg-status-warning'
                                            : 'bg-status-danger'
                                    )}
                                    style={{ width: `${tankProzent}%` }}
                                />
                            </div>
                        </div>

                        <div className='space-y-1'>
                            <div className='flex justify-between text-[10px] font-bold text-wood-500 uppercase tracking-tight'>
                                <div className='flex items-center gap-1'>
                                    <Activity size={12} />
                                    <span>Zustand ({schiff.zustandBeschreibung})</span>
                                </div>
                                <span>{schiff.zustand}%</span>
                            </div>
                            <div className='w-full bg-cream-100 rounded-full h-1.5'>
                                <div
                                    className={cn(
                                        'h-1.5 rounded-full transition-all duration-500',
                                        (schiff.zustand ?? 0) > 75
                                            ? 'bg-status-success'
                                            : (schiff.zustand ?? 0) > 40
                                            ? 'bg-status-warning'
                                            : 'bg-status-danger'
                                    )}
                                    style={{ width: `${schiff.zustand}%` }}
                                />
                            </div>
                        </div>
                    </div>

                    {error && <p className='text-status-danger text-xs px-2'>{error}</p>}

                    <div className='px-2 space-y-2'>
                        <label className='text-[10px] font-bold text-wood-500 uppercase tracking-tight px-1'>Kurs setzen</label>
                        <select
                            onChange={(e) => {
                                const val = e.target.value;
                                if (!val) return;
                                const [num] = val.split('|');
                                zielAuswaehlen(parseInt(num));
                                e.target.value = '';
                            }}
                            disabled={loading || isMoving}
                            className='w-full px-3 py-2 text-xs bg-cream-50 text-wood-600 rounded border border-wood-500/20 focus:outline-none focus:ring-1 focus:ring-status-info focus:border-status-info transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed'
                            defaultValue=''>
                            <option value='' disabled>
                                {isMoving ? 'Schiff ist auf See...' : 'Zielhafen wählen...'}
                            </option>
                            {haefen?.map((h) => (
                                <option key={h.nummer} value={`${h.nummer}|${h.svgId || ''}`} disabled={h.nummer === schiff.hafen}>
                                    {h.hafenName} {h.nummer === schiff.hafen ? '(Aktueller Standort)' : ''}
                                </option>
                            ))}
                        </select>
                        {(loading || isMoving) && (
                            <p className='text-[10px] text-status-info font-medium px-1 animate-pulse'>
                                {loading ? 'Sende Befehl...' : 'Schiff navigiert...'}
                            </p>
                        )}
                    </div>

                    <div className='px-2 pt-2 flex flex-col gap-2'>
                        <button
                            onClick={betanken}
                            disabled={loading || isMoving || schiff.tankFuellung === schiff.tankKapazitaet}
                            className='w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold bg-status-success-soft text-status-success rounded border border-status-success hover:bg-status-success hover:text-cream-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed disabled:grayscale'>
                            <Fuel size={14} />
                            {schiff.tankFuellung === schiff.tankKapazitaet ? 'Tank voll' : loading ? 'Tanke...' : 'Schiff betanken'}
                        </button>

                        <button
                            onClick={reparieren}
                            disabled={loading || isMoving || schiff.zustand === 100}
                            className='w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold bg-status-warning-soft text-status-warning-strong rounded border border-status-warning hover:bg-status-warning hover:text-cream-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed disabled:grayscale'>
                            <Wrench size={14} />
                            {schiff.zustand === 100 ? 'Top Zustand' : loading ? 'Repariere...' : 'Schiff reparieren'}
                        </button>

                        {!verkaufenBestaetigungOffen ? (
                            <button
                                onClick={() => setVerkaufenBestaetigenOffen(true)}
                                disabled={loading || isMoving}
                                className='w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold bg-status-danger-soft text-status-danger-strong rounded border border-status-danger hover:bg-status-danger hover:text-cream-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed disabled:grayscale'>
                                <Ship size={14} />
                                Schiff verkaufen ({Math.round(schiff.preis * verkaufsFaktor).toLocaleString()} Taler)
                            </button>
                        ) : (
                            <div className='rounded border border-status-danger/30 bg-status-danger-soft p-2 space-y-2'>
                                <p className='px-1 text-[10px] font-bold uppercase tracking-tight text-status-danger-strong'>
                                    Schiff wirklich verkaufen?
                                </p>
                                <div className='flex gap-2'>
                                    <button
                                        onClick={verkaufen}
                                        disabled={loading || isMoving}
                                        className='flex-1 flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold bg-status-danger text-cream-200 rounded border border-status-danger hover:opacity-90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed disabled:grayscale'>
                                        <Ship size={14} />
                                        {loading ? 'Verkaufe...' : 'Ja, verkaufen'}
                                    </button>
                                    <button
                                        onClick={() => setVerkaufenBestaetigenOffen(false)}
                                        disabled={loading}
                                        className='px-3 py-2 text-xs font-semibold text-status-danger-strong rounded border border-status-danger/30 hover:bg-status-danger/10 transition-colors disabled:opacity-50 disabled:cursor-not-allowed'>
                                        Abbrechen
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
