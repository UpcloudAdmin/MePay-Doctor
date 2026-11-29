/**
 * Clinic Feature Slice
 * Consolidates: ClinicDetailsReducer, GetClinicProfileReducer, SubmitClinicProfileReducer,
 *               GetclinicName, Clinic, ClinicWorking
 */
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { getPostMethod, getApiMethod, putMethod, getPostMethodDocument } from '../../utils/commonFunction';
import CustomMessage from '../../utils/CustomMessage';
import { updateContactHit } from '../profile/profileSlice';
import { API_ENDPOINTS } from '../../services/api/endpoints';
export { updateContactHit };

// ─── Thunks ───────────────────────────────────────────────

export const add_clinicHit = createAsyncThunk('clinic/addClinic', async (data, { rejectWithValue }) => {
  try {
    const response = await getPostMethod('/doctor/add-clinic', data);
    const isSuccess =
      (response?.status === 'success' || response?.statusCode === 200 || response?.status === 200) &&
      response?.statusCode !== 400 &&
      response?.statusCode !== 401 &&
      response?.statusCode !== 500;

    if (isSuccess) {
      CustomMessage(response?.message || 'Clinic added successfully!', 'success');
      return response;
    } else {
      const errorMsg = response?.data?.message || response?.message || 'Failed to add clinic';
      CustomMessage(errorMsg, 'danger');
      return rejectWithValue(errorMsg);
    }
  } catch (err) {
    const errorMsg = err?.response?.data?.message || err?.message || 'Failed to add clinic';
    CustomMessage(errorMsg, 'danger');
    return rejectWithValue(errorMsg);
  }
});

export const getClinicProfileHit = createAsyncThunk('clinic/getProfile', async (options = {}) => {
  const response = await getApiMethod('/doctor/get-clinic-profile', options);
  console.log('🌐 GET /doctor/get-clinic-profile Response:', JSON.stringify(response, null, 2));
  return response?.data || response;
});

export const SubmitClinicProfileHit = createAsyncThunk('clinic/submitProfile', async (data, { rejectWithValue }) => {
  try {
    const response = await putMethod('/doctor/submit-clinic-profile', data);
    const isSuccess =
      (response?.status === 'success' || response?.statusCode === 200 || response?.status === 200) &&
      response?.statusCode !== 400 &&
      response?.statusCode !== 401 &&
      response?.statusCode !== 500;

    if (isSuccess) {
      CustomMessage(response?.message || 'Clinic profile saved successfully!', 'success');
      return response;
    } else {
      const errorMsg = response?.data?.message || response?.message || 'Failed to save clinic profile';
      CustomMessage(errorMsg, 'danger');
      return rejectWithValue(errorMsg);
    }
  } catch (err) {
    const errorMsg = err?.response?.data?.message || err?.message || 'Failed to save clinic profile';
    CustomMessage(errorMsg, 'danger');
    return rejectWithValue(errorMsg);
  }
});

export const getClinicNameHit = createAsyncThunk(
  'clinic/getName',
  async (_, { rejectWithValue }) => {
    try {
      const response = await getApiMethod('/doctor/get-clinic');
      if (response?.status === 'success' || response?.data) {
        return response.data || response;
      }
      return rejectWithValue(response?.message || 'Failed to fetch clinic data');
    } catch (err) {
      return rejectWithValue(
        err?.response?.data?.message || err?.message || 'Network error occurred',
      );
    }
  },
);

export const clinicWorking = createAsyncThunk('clinic/setWorkingDays', async (body, { rejectWithValue }) => {
  try {
    const response = await getPostMethod('/doctor/clinic-working-days', body?.data, false);
    const isSuccess =
      (response?.status === 'success' || response?.statusCode === 200 || response?.status === 200) &&
      response?.statusCode !== 400 &&
      response?.statusCode !== 401 &&
      response?.statusCode !== 500;

    if (isSuccess) {
      const defaultSuccessMsg =
        body?.data?.dayType === 'Holiday'
          ? 'Holiday declared successfully!'
          : body?.data?.dayType === 'EmergencyDeclared'
          ? 'Emergency mode is activated'
          : body?.data?.dayType === 'EmergencyStopped'
          ? 'Emergency mode is deactivated'
          : 'Working days updated successfully!';
      CustomMessage(response?.message || defaultSuccessMsg, 'success');
      body?.refData && body?.refData.current?.close && body?.refData.current.close();
      return response;
    } else {
      const errorMsg = response?.data?.message || response?.message || 'Failed to update working days';
      CustomMessage(errorMsg, 'danger');
      return rejectWithValue(errorMsg);
    }
  } catch (err) {
    const errorMsg = err?.response?.data?.message || err?.message || 'Failed to update working days';
    CustomMessage(errorMsg, 'danger');
    return rejectWithValue(errorMsg);
  }
});

export const uploadClinicPhotosHit = createAsyncThunk(
  'clinic/uploadPhotos',
  async (formData, { rejectWithValue }) => {
    try {
      const response = await getPostMethodDocument(API_ENDPOINTS.CLINIC_PHOTOS_UPLOAD, formData);
      let parsed = response;
      if (typeof response === 'string') {
        if (response.includes('413 Request Entity Too Large') || response.includes('Too Large')) {
          CustomMessage('Image files are too large. Please pick smaller photos.', 'danger');
          return rejectWithValue('413 Request Entity Too Large');
        }
        try {
          parsed = JSON.parse(response);
        } catch (e) {
          CustomMessage('Server error during upload. Please try again.', 'danger');
          return rejectWithValue('Upload failed: Server error');
        }
      }
      if (parsed?.status === 'success' || parsed?.data || parsed?.message) {
        CustomMessage(parsed?.message || 'Clinic photos uploaded successfully!', 'success');
        return parsed;
      }
      CustomMessage(parsed?.message || 'Upload failed', 'danger');
      return rejectWithValue(parsed?.message || 'Upload failed');
    } catch (err) {
      CustomMessage(err?.message || 'Upload failed', 'danger');
      return rejectWithValue(err?.message || 'Upload failed');
    }
  },
);

// ─── Slice ────────────────────────────────────────────────

const clinicSlice = createSlice({
  name: 'clinic',
  initialState: {
    selectedClinic: null,        // local selection (from old Clinic.js)
    addClinic: { isLoading: false, data: {}, isError: false },
    clinicProfile: { isLoading: true, data: [], isError: false },
    submitClinicProfile: { isLoading: false, data: {}, isError: false },
    clinicName: {
      isLoading: false,
      data: [],
      selectedClinic: null,
      isError: false,
      errorMessage: null,
    },
    workingDays: { isLoading: false, data: {}, isError: false },
    uploadPhotos: { isLoading: false, data: {}, isError: false },
  },
  reducers: {
    setSelectedClinic: (state, action) => {
      state.selectedClinic = action.payload;
    },
    setClinicNameData: (state, action) => {
      state.clinicName.selectedClinic = action.payload;
    },
    clearClinicError: state => {
      state.clinicName.isError = false;
      state.clinicName.errorMessage = null;
    },
  },
  extraReducers: builder => {
    // addClinic
    builder
      .addCase(add_clinicHit.pending, state => { state.addClinic.isLoading = true; })
      .addCase(add_clinicHit.fulfilled, (state, action) => { state.addClinic.isLoading = false; state.addClinic.data = action.payload; })
      .addCase(add_clinicHit.rejected, state => { state.addClinic.isLoading = false; state.addClinic.isError = true; });

    // clinicProfile
    builder
      .addCase(getClinicProfileHit.pending, state => { state.clinicProfile.isLoading = true; })
      .addCase(getClinicProfileHit.fulfilled, (state, action) => { state.clinicProfile.isLoading = false; state.clinicProfile.data = action.payload; })
      .addCase(getClinicProfileHit.rejected, state => { state.clinicProfile.isLoading = false; state.clinicProfile.isError = true; });

    // submitClinicProfile
    builder
      .addCase(SubmitClinicProfileHit.pending, state => { state.submitClinicProfile.isLoading = true; })
      .addCase(SubmitClinicProfileHit.fulfilled, (state, action) => { state.submitClinicProfile.isLoading = false; state.submitClinicProfile.data = action.payload; })
      .addCase(SubmitClinicProfileHit.rejected, state => { state.submitClinicProfile.isLoading = false; state.submitClinicProfile.isError = true; });

    // clinicName
    builder
      .addCase(getClinicNameHit.pending, state => { state.clinicName.isLoading = true; state.clinicName.isError = false; state.clinicName.errorMessage = null; })
      .addCase(getClinicNameHit.fulfilled, (state, action) => {
        state.clinicName.isLoading = false;
        state.clinicName.isError = false;
        state.clinicName.data = action.payload?.clinicData || action.payload;
        state.clinicName.errorMessage = null;
      })
      .addCase(getClinicNameHit.rejected, (state, action) => {
        state.clinicName.isLoading = false;
        state.clinicName.isError = true;
        state.clinicName.errorMessage = action.payload || 'Failed to fetch clinic data';
      });

    // workingDays
    builder
      .addCase(clinicWorking.pending, state => { state.workingDays.isLoading = true; })
      .addCase(clinicWorking.fulfilled, (state, action) => { state.workingDays.isLoading = false; state.workingDays.data = action.payload; })
      .addCase(clinicWorking.rejected, state => { state.workingDays.isLoading = false; state.workingDays.isError = true; });

    // uploadPhotos
    builder
      .addCase(uploadClinicPhotosHit.pending, state => {
        if (!state.uploadPhotos) {
          state.uploadPhotos = { isLoading: false, data: {}, isError: false };
        }
        state.uploadPhotos.isLoading = true;
      })
      .addCase(uploadClinicPhotosHit.fulfilled, (state, action) => {
        if (!state.uploadPhotos) {
          state.uploadPhotos = { isLoading: false, data: {}, isError: false };
        }
        state.uploadPhotos.isLoading = false;
        state.uploadPhotos.data = action.payload;
      })
      .addCase(uploadClinicPhotosHit.rejected, state => {
        if (!state.uploadPhotos) {
          state.uploadPhotos = { isLoading: false, data: {}, isError: false };
        }
        state.uploadPhotos.isLoading = false;
        state.uploadPhotos.isError = true;
      });
  },
});

export const { setSelectedClinic, setClinicNameData, clearClinicError } = clinicSlice.actions;
export const setClinicData = setSelectedClinic;
export const clearError = clearClinicError;
export default clinicSlice.reducer;
