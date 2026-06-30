'use client';

import { useState } from 'react';
import ZeitAnzeige from './ZeitAnzeige';
import Sidebar from './Sidebar';
import { Map, Package, Ship, Building2, Trophy, ShipWheel, Lock, Coins, User } from 'lucide-react';
import { cn } from '@sglara/cn';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useWeltZustand } from '@/app/hooks/useWeltZustand';
import { useBankrott } from '@/app/hooks/useBankrott';

type TabType = 'schiffe' | 'rangliste' | 'schmuggel';

export default function Spielsteuerung() {
    const { reedereien } = useWeltZustand(true) || {};
    const reederei = reedereien?.[0];
    const { ichBinBankrott } = useBankrott();
    const [activeTab, setActiveTab] = useState<TabType>('schiffe');
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const pathname = usePathname();

    const navigationItems = [
        { name: 'Weltkarte', href: '/', icon: Map },
        { name: 'Frachtbörse', href: '/frachtboerse', icon: Package },
        { name: 'Schiffsbörse', href: '/schiffsboerse', icon: Ship },
    ];

    const tabs = [
        { id: 'schiffe', label: 'Schiffe', icon: ShipWheel },
        { id: 'rangliste', label: 'Rangliste', icon: Trophy },
        { id: 'schmuggel', label: 'Geheim', icon: Lock },
    ];

    const handleTabClick = (tab: TabType) => {
        if (isSidebarOpen && activeTab === tab) {
            setIsSidebarOpen(false);
            return;
        }

        setActiveTab(tab);
        setIsSidebarOpen(true);
    };

    return (
        <>
            <div className='fixed bottom-4 left-4 z-5'>
                {/* Reederei Informationen */}
                {reederei ? (
                    <div className='flex flex-col gap-1 rounded-t-md border-4 border-b-0 border-wood-500 bg-cream-200 px-3 shadow-inner z-5'>
                        <div className='flex items-center gap-10 pt-2'>
                            <div className='flex gap-2'>
                                <Building2 size={16} className='text-wood-600' />
                                <span className='text-sm font-semibold text-wood-900'>{reederei.reedereiName}</span>
                            </div>
                            <div className='flex gap-2'>
                                <User size={14} className='text-wood-600' />
                                <span className='text-xs font-medium text-wood-600'>{reederei.inhaberName}</span>
                            </div>
                        </div>
                        <div className='flex items-center gap-2 text-status-warning'>
                            <Coins size={14} />
                            <span className='text-md font-bold'>{reederei.taler.toLocaleString()} Taler</span>
                        </div>
                        <div className='flex items-center  '></div>
                    </div>
                ) : (
                    <div className='text-xs italic text-wood-500'>Lade Reederei Daten...</div>
                )}

                <div className={cn('relative z-10 flex border-4 border-wood-500 rounded-b-lg shadow-2xl bg-cream-200 game-panel-shadow')}>
                    {/* Navigation links vertikal*/}
                    <div className='flex flex-col gap-2 p-2 border-r-4 border-wood-500 justify-center'>
                        {navigationItems.map((item) => (
                            <div key={item.name} className='flex flex-col justify-center relative group'>
                                <Link
                                    href={item.href}
                                    onClick={(e) => {
                                        if (ichBinBankrott && item.href !== '/') {
                                            e.preventDefault();
                                        }
                                    }}
                                    className={cn(
                                        'flex items-center justify-center w-12 h-12 rounded-full transition-all',
                                        'border-2 border-wood-500',
                                        'hover:shadow-md',
                                        ichBinBankrott && item.href !== '/'
                                            ? 'bg-gray-300 text-gray-500 cursor-not-allowed opacity-50'
                                            : pathname === item.href
                                            ? 'bg-cream-150 text-wood-900 shadow-inner ring-1 ring-wood-400'
                                            : 'bg-cream-200 text-wood-600 hover:bg-cream-100 shadow-sm'
                                    )}
                                    title={ichBinBankrott && item.href !== '/' ? 'Bankrott - Aktion nicht möglich' : item.name}>
                                    <item.icon size={20} className='text-wood-900' />
                                </Link>
                                <span className='absolute left-1/2 -translate-x-1/2 bottom-full mb-2 whitespace-nowrap text-xs bg-cream-50 px-2 py-1 rounded border border-wood-500 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-20 text-wood-900'>
                                    {ichBinBankrott && item.href !== '/' ? 'Bankrott - Aktion nicht möglich' : item.name}
                                </span>
                            </div>
                        ))}
                    </div>

                    {/* Sidebar tabs horizontal */}
                    <div className='flex flex-col'>
                        <div className='flex gap-2 p-1 bg-cream-200'>
                            {tabs.map((tab) => (
                                <button
                                    key={tab.id}
                                    onClick={() => {
                                        if (ichBinBankrott && tab.id === 'schmuggel') {
                                            return; // Schmuggel-Tab bei Bankrott blockieren
                                        }
                                        handleTabClick(tab.id as TabType);
                                    }}
                                    disabled={ichBinBankrott && tab.id === 'schmuggel'}
                                    className={cn(
                                        'flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg',
                                        'transition-all border-b-4 border-b-wood-500',
                                        ichBinBankrott && tab.id === 'schmuggel'
                                            ? 'bg-gray-300 text-gray-500 cursor-not-allowed opacity-50'
                                            : activeTab === tab.id
                                            ? 'bg-wood-400 text-cream-50 shadow-md border-b-wood-600'
                                            : 'bg-cream-250 text-wood-600 hover:bg-cream-100 border-b-wood-500'
                                    )}
                                    title={ichBinBankrott && tab.id === 'schmuggel' ? 'Bankrott - Keine geheimen Aufträge mehr' : tab.label}>
                                    <tab.icon size={14} />
                                    <span className='hidden sm:inline'>{tab.label}</span>
                                </button>
                            ))}
                        </div>
                        <div className='w-full h-full'>
                            <ZeitAnzeige />
                        </div>
                    </div>
                </div>
            </div>

            <Sidebar activeTab={activeTab} isOpen={isSidebarOpen} />
        </>
    );
}
