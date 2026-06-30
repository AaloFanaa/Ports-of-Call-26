import React from 'react';
import SpielAuftragDto from '../../types/websocket/SpielAuftragDto';
import { useSchiffAnimation } from '../../hooks/useSchiffAnimation';

interface SchiffProps {
    auftrag: SpielAuftragDto;
}

const Schiff: React.FC<SchiffProps> = ({ auftrag }) => {
    const {
        sharedStyle,
        xOffset,
        yOffset,
        schiffName,
    } = useSchiffAnimation(auftrag);

    return (
        <g style={{ transform: `translate(${xOffset}px, ${yOffset}px)` }}>
            {/* Das Schiff selbst */}
            <use
                className='animate-schiff-bewegen'
                href={`#schiff${auftrag.schiffTypeId || 8}`}
                style={{
                    ...sharedStyle,
                    transitionProperty: 'all',
                    offsetRotate: auftrag.route?.reverse ? 'auto 180deg' : 'auto',
                }}
            />
            {/* Der Name des Schiffs als Text */}
            <text
                className='animate-schiff-bewegen'
                style={{
                    ...sharedStyle,
                    fontSize: '10px',
                    fill: '#eedebd',
                    fontWeight: '600',
                    transform: 'translateY(-16px)',
                    filter: 'drop-shadow(0 0 2px rgba(0, 0, 0, 0.8))'
                }}>
                {schiffName}
            </text>
        </g>
    );
};

export default Schiff;
