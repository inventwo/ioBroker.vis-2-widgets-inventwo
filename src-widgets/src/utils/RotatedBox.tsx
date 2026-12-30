import React, { useLayoutEffect, useRef, useState } from 'react';

interface RotatedBoxProps {
    /** rotation of the child in degrees */
    angle: number;
    children: React.ReactNode;
}

/**
 * A CSS transform does not change the layout box, so rotated content is cut off by its container.
 * This box takes the size which the rotated child really needs and centers the child in it.
 * The child has to rotate itself around its center.
 */
export default function RotatedBox({ angle, children }: RotatedBoxProps): React.JSX.Element {
    const ref = useRef<HTMLDivElement>(null);
    const [size, setSize] = useState({ width: 0, height: 0 });

    useLayoutEffect(() => {
        const element = ref.current;
        if (!element) {
            return undefined;
        }
        // offsetWidth/Height are the unrotated sizes, transforms do not affect them
        const measure = (): void => setSize({ width: element.offsetWidth, height: element.offsetHeight });
        measure();
        const observer = new ResizeObserver(measure);
        observer.observe(element);
        return () => observer.disconnect();
    }, []);

    const rad = (angle * Math.PI) / 180;
    const sin = Math.abs(Math.sin(rad));
    const cos = Math.abs(Math.cos(rad));

    return (
        <div
            style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
                width: Math.ceil(size.width * cos + size.height * sin - 0.01),
                height: Math.ceil(size.width * sin + size.height * cos - 0.01),
            }}
        >
            <div
                ref={ref}
                style={{ width: 'max-content', flexShrink: 0 }}
            >
                {children}
            </div>
        </div>
    );
}
