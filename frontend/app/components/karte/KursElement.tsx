import React from 'react';

interface KursElementProps {
    routeId: string;
    animationKey: string;
    fortschritt: number;
    initialDelay: number;
    animationDuration: string;
    animationDirection: string;
}

const KursElement: React.FC<KursElementProps> = ({
    routeId,
    animationKey,
    fortschritt,
    initialDelay,
    animationDuration,
    animationDirection
}) => {
    // IDs werden jetzt hier gekapselt
    const plottingMaskId = `mask-plot-${animationKey}`;
    const followMaskId = `mask-follow-${animationKey}`;

    const isReverse = animationDirection === 'reverse';

    // Auch die plottingDuration wird jetzt hier berechnet
    // Sticky beim ersten Mount dieses Kurses
    const plottingDuration = React.useMemo(() => {
        return fortschritt > 2 ? '0s' : '3s';
    }, []);

    return (
        <>
            <defs>
                {/* Maske für das initiale "Zeichnen" des Kurses (Plotting) */}
                <mask id={plottingMaskId} maskUnits="userSpaceOnUse">
                    <use
                        href={`#${routeId}`}
                        stroke="white"
                        strokeWidth="10"
                        fill="none"
                        pathLength="1"
                        className="animate-kurs-setzen"
                        style={{
                            strokeDasharray: isReverse ? "0 1 1" : "1 1",
                            animationDuration: plottingDuration,
                            animationDirection: animationDirection,
                        }}
                    />
                </mask>
                {/* Maske für das "Mitwandern" mit dem Schiff (Shrinking) */}
                <mask id={followMaskId} maskUnits="userSpaceOnUse">
                    <use
                        href={`#${routeId}`}
                        stroke="white"
                        strokeWidth="10"
                        fill="none"
                        pathLength="1"
                        className={isReverse ? "animate-kurs-folgen-reverse" : "animate-kurs-folgen-normal"}
                        style={{
                            strokeDasharray: "1 1",
                            animationDuration: animationDuration,
                            animationDelay: `${initialDelay}s`,
                        }}
                    />
                </mask>
            </defs>
            <g mask={`url(#${plottingMaskId})`}>
                <use
                    href={`#${routeId}`}
                    stroke="#454132"
                    strokeWidth="2"
                    strokeDasharray="0.01 0.01"
                    fill="none"
                    opacity="0.8"
                    pathLength="1"
                    mask={`url(#${followMaskId})`}
                />
            </g>
        </>
    );
};

export default KursElement;
