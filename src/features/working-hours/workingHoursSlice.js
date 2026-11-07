/**
 * Working Hours Feature Slice
 * Consolidates: Todaysworkinghour
 */
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { getApiMethod } from '../../utils/commonFunction';

import moment from 'moment';

export const todaysWorkingHourCallHit = createAsyncThunk(
  'workingHours/todays',
  async (params) => {
    let clinicId = typeof params === 'string' ? params : params?.clinicId;
    let dateStr = typeof params === 'object' && params?.date ? params.date : moment().format('YYYY-MM-DD');

    let endpoint = '/doctor/get-working-hours';
    const queryParams = [];
    if (clinicId) queryParams.push(`clinicId=${clinicId}`);
    if (dateStr) queryParams.push(`date=${dateStr}`);
    if (queryParams.length > 0) endpoint += `?${queryParams.join('&')}`;

    const response = await getApiMethod(endpoint, { showGlobalLoader: false });
    return response?.data || response;
  },
);

const workingHoursSlice = createSlice({
  name: 'workingHours',
  initialState: {
    todays: { isLoading: true, data: [], isError: false },
  },
  reducers: {},
  extraReducers: builder => {
    builder
      .addCase(todaysWorkingHourCallHit.pending, state => { state.todays.isLoading = true; })
      .addCase(todaysWorkingHourCallHit.fulfilled, (state, action) => { state.todays.isLoading = false; state.todays.data = action.payload; })
      .addCase(todaysWorkingHourCallHit.rejected, state => { state.todays.isLoading = false; state.todays.isError = true; });
  },
});

export default workingHoursSlice.reducer;
