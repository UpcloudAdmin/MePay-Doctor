import { useDispatch } from 'react-redux';
import type { AppDispatch } from '../app/store';

/**
 * Typed version of useDispatch.
 * Always use this instead of plain `useDispatch` for full TypeScript support.
 */
export const useAppDispatch = () => useDispatch<AppDispatch>();
