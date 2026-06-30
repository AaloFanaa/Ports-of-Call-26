'use client';

import SchiffeInformationen from './SchiffeInformationen';
import MitspielerInformationen from './MitspielerInformationen';
import SchmuggelAuftraegePanel from '../schmuggel/SchmuggelAuftraegePanel';
import { cn } from '@sglara/cn';

type TabType = 'schiffe' | 'rangliste' | 'schmuggel';

interface SidebarProps {
    activeTab: TabType;
    isOpen: boolean;
}

export default function Sidebar({ activeTab, isOpen }: SidebarProps) {
    return (
        <nav
            className={cn(
                'text-wood-900 font-serif flex flex-col shadow-2xl z-10 fixed right-0 h-full transition-transform w-80 rounded-l-md overflow-hidden border-4 border-wood-500 bg-cream-50',
                isOpen ? 'translate-x-0' : 'translate-x-full'
            )}>
            <div className='w-full text-center text-xl p-4 font-bold border-b border-wood-500'>Ports of Call 26</div>

            <div className='flex-1 overflow-y-auto'>
                {activeTab === 'schiffe' && <SchiffeInformationen />}
                {activeTab === 'rangliste' && <MitspielerInformationen />}
                {activeTab === 'schmuggel' && <SchmuggelAuftraegePanel />}
            </div>
        </nav>
    );
}
