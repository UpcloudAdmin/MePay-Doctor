/**
 * Home Feature Slice
 * Consolidates: HomeCountReducer, GlobalLoaderReducer
 */
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { getApiMethod } from '../../utils/commonFunction';
import { getCurrentDateISO } from '../../utils/dateHelpers';

export const getHomeCountHit = createAsyncThunk('home/count', async id => {
  const today = getCurrentDateISO();
  const response = await getApiMethod(`/doctor/homescreen-count/${id}/${today}`);
  return response.data;
});

const homeSlice = createSlice({
  name: 'home',
  initialState: {
    count: { isLoading: false, data: {}, isError: false },
    loader: { isLoading: false, loadingMessage: 'Loading...', loaderType: 'default' },
  },
  reducers: {
    showLoader: (state, action) => {
      state.loader.isLoading = true;
      state.loader.loadingMessage = action.payload?.message || 'Loading...';
      state.loader.loaderType = action.payload?.loaderType || 'default';
    },
    hideLoader: state => {
      state.loader.isLoading = false;
      state.loader.loadingMessage = 'Loading...';
      state.loader.loaderType = 'default';
    },
  },
  extraReducers: builder => {
    builder
      .addCase(getHomeCountHit.pending, state => { state.count.isLoading = true; state.count.isError = false; })
      .addCase(getHomeCountHit.fulfilled, (state, action) => { state.count.isLoading = false; state.count.data = action.payload; })
      .addCase(getHomeCountHit.rejected, state => { state.count.isLoading = false; state.count.isError = true; });
  },
});

export const { showLoader, hideLoader } = homeSlice.actions;
export default homeSlice.reducer;
