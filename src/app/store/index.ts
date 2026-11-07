import { configureStore } from '@reduxjs/toolkit';
import { persistStore, persistReducer } from 'redux-persist';
import { createMMKV } from 'react-native-mmkv';
// eslint-disable-next-line @typescript-eslint/no-require-imports
const logger = require('redux-logger').default || require('redux-logger');
import rootReducer from './rootReducer';

// ─── MMKV Storage Adapter ─────────────────────────────────
const mmkv = createMMKV();

const mmkvStorageAdapter = {
  getItem: (key: string) => {
    const value = (mmkv as any).getString(key) as string | undefined;
    return Promise.resolve(value ?? null);
  },
  setItem: (key: string, value: string) => {
    (mmkv as any).set(key, value);
    return Promise.resolve(true);
  },
  removeItem: (key: string) => {
    (mmkv as any).delete(key);
    return Promise.resolve(true);
  },
};

// ─── Persist Config ───────────────────────────────────────
const persistConfig = {
  key: 'root',
  storage: mmkvStorageAdapter,
  // Add blacklist for slices that don't need persistence:
  // blacklist: ['home'],
};

const persistedReducer = persistReducer(persistConfig, rootReducer);

// ─── Store ────────────────────────────────────────────────
export const store = configureStore({
  reducer: persistedReducer,
  middleware: getDefaultMiddleware =>
    getDefaultMiddleware({ serializableCheck: false }).concat(logger),
});

export const persistor = persistStore(store);

// ─── Types ────────────────────────────────────────────────
export type RootState = ReturnType<typeof rootReducer>;
export type AppDispatch = typeof store.dispatch;

// Keep backward-compat alias (old code used SHOPstore)
export const SHOPstore = store;
