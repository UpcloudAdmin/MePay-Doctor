/**
 * Lookup Feature Slice
 * Consolidates: GetStreamReducer, GetSpecialityReducer, GetdegreeReducer, GetCollegeReducer
 */
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { getApiMethod, getPostMethod } from '../../utils/commonFunction';

export const getStreamHit = createAsyncThunk('lookup/stream', async () => {
  const response = await getApiMethod('/dropdown/stream', { showGlobalLoader: false });
  return response?.data || response;
});

export const getSpecialityHit = createAsyncThunk('lookup/speciality', async () => {
  const response = await getApiMethod('/dropdown/speciality', { showGlobalLoader: false });
  return response?.data || response;
});

export const getMembershipHit = createAsyncThunk('lookup/membership', async () => {
  const response = await getPostMethod('/general/dropdown', { dropdownCode: 'PROFESSIONAL_MEMBERSHIP' }, false, { showGlobalLoader: false });
  return response?.data?.dropdownData || response?.data || response;
});

export const getDegreeHit = createAsyncThunk('lookup/degree', async id => {
  const response = await getApiMethod(`/dropdown/degree?streamId=${id}`, { showGlobalLoader: false });
  return response?.data || response;
});

export const getCollegeHit = createAsyncThunk('lookup/college', async ({ degreeId, streamId }) => {
  const response = await getApiMethod(`/dropdown/college?degreeId=${degreeId}&streamId=${streamId}`, { showGlobalLoader: false });
  return response?.data || response;
});

export const getStateCityHit = createAsyncThunk('lookup/stateCity', async () => {
  const response = await getApiMethod('/dropdown/state-city', { showGlobalLoader: false });
  return response?.data || response;
});

export const getClinicServicesHit = createAsyncThunk('lookup/clinicServices', async () => {
  const response = await getPostMethod(
    '/general/dropdown',
    { dropdownCode: 'CLINIC_SERVICES_LIST' },
    false,
    { showGlobalLoader: false }
  );
  return response?.data?.dropdownData || response?.data || response?.dropdownData || response;
});

export const getClinicIssuesHit = createAsyncThunk('lookup/clinicIssues', async () => {
  const response = await getPostMethod(
    '/general/dropdown',
    { dropdownCode: 'CLINIC_ISSUES_LIST' },
    false,
    { showGlobalLoader: false }
  );
  return response?.data?.dropdownData || response?.data || response?.dropdownData || response;
});

const asyncState = { isLoading: true, data: {}, isError: false };
const addCases = (builder, thunk, key) => {
  builder
    .addCase(thunk.pending, state => {
      if (!state[key]) {
        state[key] = { ...asyncState };
      }
      state[key].isLoading = true;
    })
    .addCase(thunk.fulfilled, (state, action) => {
      if (!state[key]) {
        state[key] = { ...asyncState };
      }
      state[key].isLoading = false;
      state[key].data = action.payload;
    })
    .addCase(thunk.rejected, state => {
      if (!state[key]) {
        state[key] = { ...asyncState };
      }
      state[key].isLoading = false;
      state[key].isError = true;
    });
};

const lookupSlice = createSlice({
  name: 'lookup',
  initialState: {
    stream: { ...asyncState },
    speciality: { ...asyncState },
    membership: { ...asyncState },
    degree: { ...asyncState },
    college: { ...asyncState },
    stateCity: { ...asyncState },
    clinicServices: { ...asyncState },
    clinicIssues: { ...asyncState },
  },
  reducers: {},
  extraReducers: builder => {
    addCases(builder, getStreamHit, 'stream');
    addCases(builder, getSpecialityHit, 'speciality');
    addCases(builder, getMembershipHit, 'membership');
    addCases(builder, getDegreeHit, 'degree');
    addCases(builder, getCollegeHit, 'college');
    addCases(builder, getStateCityHit, 'stateCity');
    addCases(builder, getClinicServicesHit, 'clinicServices');
    addCases(builder, getClinicIssuesHit, 'clinicIssues');
  },
});

export default lookupSlice.reducer;
