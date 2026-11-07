import { useSelector, TypedUseSelectorHook } from 'react-redux';
import type { RootState } from '../app/store';

/**
 * Typed version of useSelector.
 * Always use this instead of plain `useSelector` for full TypeScript support.
 */
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;
