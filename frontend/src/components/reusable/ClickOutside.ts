import { type RefObject, useEffect } from 'react';

// Fecha um elemento (menu, modal, dropdown) quando se clica fora dele
export const useClickOutside = (
    reference: RefObject<HTMLElement | null>,
    setState: (value: boolean) => void
) => {
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (reference.current && !reference.current.contains(event.target as Node)) {
                setState(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [reference, setState]);
};
