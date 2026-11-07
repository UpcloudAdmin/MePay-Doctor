/**
 * Calendar Feature Slice
 * Consolidates: GetMonthlyCalReducer, GetWeeklyCalActivityReducer,
 *               GetWeeklyCalConfirmedReducer, GetYearlyCalReducer, GetCalColorCodesReducer
 */
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { getApiMethod } from '../../utils/commonFunction';

// ─── Thunks ───────────────────────────────────────────────

export const getMonthlyCalHit = createAsyncThunk(
  'calendar/monthly',
  async ({ clinicId, month }) => {
    const response = await getApiMethod(`/doctor/monthly-calender/${clinicId}/${month}`);
    return response.data;
  },
);

export const getWeeklyCalActivityHit = createAsyncThunk(
  'calendar/weeklyActivity',
  async ({ id, date }) => {
    const response = await getApiMethod(`/doctor/weekly-calendar-activity/${id}/${date}`);
    return response.data;
  },
);

export const getWeeklyCalConfirmedHit = createAsyncThunk(
  'calendar/weeklyConfirmed',
  async ({ id, date }) => {
    const response = await getApiMethod(`/doctor/weekly-calendar-confirmed/${id}/${date}`);
    return response.data;
  },
);

export const getYearlyCalHit = createAsyncThunk('calendar/yearly', async id => {
  const response = await getApiMethod(`/doctor/year-calender/${id}`);
  return response.data;
});

export const getCalColorCodesHit = createAsyncThunk('calendar/colorCodes', async () => {
  const response = await getApiMethod('/doctor/get-clinic-profile');
  return response.data;
});

// ─── Slice ────────────────────────────────────────────────

const asyncState = { isLoading: true, data: {}, isError: false };
const listState = { isLoading: true, data: [], isError: false };

const addCases = (builder, thunk, key) => {
  builder
    .addCase(thunk.pending, state => { state[key].isLoading = true; })
    .addCase(thunk.fulfilled, (state, action) => { state[key].isLoading = false; state[key].data = action.payload; })
    .addCase(thunk.rejected, state => { state[key].isLoading = false; state[key].isError = true; });
};

const calendarSlice = createSlice({
  name: 'calendar',
  initialState: {
    monthly: { ...listState },
    weeklyActivity: { ...asyncState },
    weeklyConfirmed: { ...asyncState },
    yearly: { ...asyncState },
    colorCodes: { ...listState },
  },
  reducers: {},
  extraReducers: builder => {
    addCases(builder, getMonthlyCalHit, 'monthly');
    addCases(builder, getWeeklyCalActivityHit, 'weeklyActivity');
    addCases(builder, getWeeklyCalConfirmedHit, 'weeklyConfirmed');
    addCases(builder, getYearlyCalHit, 'yearly');
    addCases(builder, getCalColorCodesHit, 'colorCodes');
  },
});

export default calendarSlice.reducer;
