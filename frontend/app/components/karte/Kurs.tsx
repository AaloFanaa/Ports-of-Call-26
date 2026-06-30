import React from 'react';
import { useSchiffAnimation } from '../../hooks/useSchiffAnimation';
import SpielAuftragDto from '../../types/websocket/SpielAuftragDto';
import KursElement from './KursElement';

interface KursProps {
    auftrag: SpielAuftragDto;
}

const Kurs: React.FC<KursProps> = ({ auftrag }) => {
    const {
        animationKey,
        initialDelay,
        animationDuration,
        routeId,
        xOffset,
        yOffset,
        animationDirection,
        fortschritt
    } = useSchiffAnimation(auftrag);

    if (!routeId) return null;

    return (
        <g style={{ transform: `translate(${xOffset}px, ${yOffset}px)` }}>
            <KursElement
                routeId={routeId}
                animationKey={animationKey}
                fortschritt={fortschritt}
                initialDelay={initialDelay}
                animationDuration={animationDuration}
                animationDirection={animationDirection}
            />
        </g>
    );
};

export default Kurs;
