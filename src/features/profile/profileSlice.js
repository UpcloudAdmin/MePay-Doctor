/**
 * Profile Feature Slice
 * Consolidates: GetProfileReducer, GetDisplayProfileReducer, SubmitProfileReducer,
 *               ProfilePercentage, PhotoUploadReducer
 */
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { getApiMethod, putMethod, getPostMethodDocument, getPostMethod } from '../../utils/commonFunction';
import CustomMessage from '../../utils/CustomMessage';

// ─── Thunks ───────────────────────────────────────────────

export const sendEditMobileEmailOtpHit = createAsyncThunk(
  'profile/sendEditMobileEmailOtp',
  async ({ type, value }, { rejectWithValue }) => {
    try {
      console.log('==========================================');
      console.log('🚀 API ENDPOINT: POST /doctor/edit-mobile-email-otp');
      console.log('📦 API PAYLOAD:', JSON.stringify({ type, value }, null, 2));
      console.log('==========================================');
      const response = await getPostMethod(
        '/doctor/edit-mobile-email-otp',
        { type, value },
        false,
        { showGlobalLoader: false }
      );
      console.log('✅ API RESPONSE:', JSON.stringify(response, null, 2));

      const isSuccess =
        (response?.status === 'success' || response?.statusCode === 200 || response?.status === 200) &&
        response?.statusCode !== 401 &&
        response?.statusCode !== 400 &&
        response?.statusCode !== 404 &&
        response?.statusCode !== 500;

      if (isSuccess) {
        return response;
      }

      const errorMsg = response?.data?.message || response?.message || 'Failed to send OTP';
      CustomMessage(errorMsg, 'danger');
      return rejectWithValue(errorMsg);
    } catch (err) {
      console.log('❌ API ERROR:', err);
      const errorMsg = err?.response?.data?.message || err?.message || 'Failed to send OTP';
      CustomMessage(errorMsg, 'danger');
      return rejectWithValue(errorMsg);
    }
  },
);

export const validateEditOtpHit = createAsyncThunk(
  'profile/validateEditOtp',
  async ({ type, otp }, { rejectWithValue }) => {
    try {
      console.log('==========================================');
      console.log('🚀 API ENDPOINT: PUT /doctor/validate-edit-otp');
      console.log('📦 VERIFY OTP PAYLOAD:', JSON.stringify({ type, otp }, null, 2));
      console.log('==========================================');
      let response = await putMethod(
        '/doctor/validate-edit-otp',
        { type, otp },
        false,
        { showGlobalLoader: false }
      );
      console.log('✅ VERIFY RESPONSE:', JSON.stringify(response, null, 2));

      const isSuccess =
        (response?.status === 'success' || response?.statusCode === 200 || response?.status === 200) &&
        response?.statusCode !== 401 &&
        response?.statusCode !== 400 &&
        response?.statusCode !== 404 &&
        response?.statusCode !== 500;

      if (isSuccess) {
        CustomMessage(
          response?.data?.message ||
            response?.message ||
            `${type === 'mobile' ? 'Mobile number' : 'Email'} updated successfully!`,
          'success'
        );
        return response;
      }

      const errorMsg = response?.data?.message || response?.message || 'Invalid OTP. Please try again.';
      CustomMessage(errorMsg, 'danger');
      return rejectWithValue(errorMsg);
    } catch (err) {
      console.log('❌ VERIFY ERROR:', err);
      const errorMsg = err?.response?.data?.message || err?.message || 'Verification failed';
      CustomMessage(errorMsg, 'danger');
      return rejectWithValue(errorMsg);
    }
  },
);

export const sendEmailOtpHit = createAsyncThunk(
  'profile/sendEmailOtp',
  async (email, { rejectWithValue }) => {
    try {
      console.log('==========================================');
      console.log('🚀 API ENDPOINT: POST /doctor/edit-mobile-email-otp');
      console.log('📦 API PAYLOAD:', JSON.stringify({ type: 'email', value: email }, null, 2));
      console.log('==========================================');
      const response = await getPostMethod(
        '/doctor/edit-mobile-email-otp',
        { type: 'email', value: email },
        false,
        { showGlobalLoader: false }
      );
      console.log('✅ API RESPONSE:', JSON.stringify(response, null, 2));

      const isSuccess =
        (response?.status === 'success' || response?.statusCode === 200 || response?.status === 200) &&
        response?.statusCode !== 401 &&
        response?.statusCode !== 400 &&
        response?.statusCode !== 404 &&
        response?.statusCode !== 500;

      if (isSuccess) {
        CustomMessage(response?.message || 'OTP sent successfully', 'success');
        return response;
      }

      const errorMsg = response?.message || response?.data?.message || 'Failed to send OTP';
      if (!/already your email/i.test(String(errorMsg))) {
        CustomMessage(errorMsg, 'danger');
      }
      return rejectWithValue(errorMsg);
    } catch (err) {
      console.log('❌ API ERROR:', err);
      const errorMsg = err?.response?.data?.message || err?.message || 'Failed to send OTP';
      CustomMessage(errorMsg, 'danger');
      return rejectWithValue(errorMsg);
    }
  },
);

export const verifyEmailOtpHit = createAsyncThunk(
  'profile/verifyEmailOtp',
  async ({ email, otp }, { rejectWithValue }) => {
    try {
      console.log('==========================================');
      console.log('🚀 API ENDPOINT: PUT /doctor/validate-edit-otp');
      console.log('📦 VERIFY OTP PAYLOAD:', JSON.stringify({ type: 'email', otp }, null, 2));
      console.log('==========================================');
      let response = await putMethod(
        '/doctor/validate-edit-otp',
        { type: 'email', otp: otp },
        false,
        { showGlobalLoader: false }
      );
      console.log('✅ VERIFY RESPONSE:', JSON.stringify(response, null, 2));

      const isSuccess =
        (response?.status === 'success' || response?.statusCode === 200 || response?.status === 200) &&
        response?.statusCode !== 401 &&
        response?.statusCode !== 400 &&
        response?.statusCode !== 404 &&
        response?.statusCode !== 500;

      if (isSuccess) {
        CustomMessage(response?.message || 'Email verified successfully!', 'success');
        return response;
      }

      const errorMsg = response?.message || response?.data?.message || 'Invalid OTP. Please try again.';
      CustomMessage(errorMsg, 'danger');
      return rejectWithValue(errorMsg);
    } catch (err) {
      console.log('❌ VERIFY ERROR:', err);
      const errorMsg = err?.response?.data?.message || err?.message || 'Verification failed';
      CustomMessage(errorMsg, 'danger');
      return rejectWithValue(errorMsg);
    }
  },
);

export const getProfileHit = createAsyncThunk(
  'profile/getProfile',
  async (options = {}, { rejectWithValue }) => {
    try {
      let response = await getApiMethod('/doctor/get-profile', options);
      if (!response || (response?.status !== 'success' && !response?.data)) {
        const fallbackRes = await getApiMethod('/doctor/get-display-profile', options);
        if (fallbackRes && (fallbackRes?.status === 'success' || fallbackRes?.data)) {
          response = fallbackRes;
        }
      }
      if (response === null) return {};
      const hasSuccess = response?.status === 'success';
      const hasData = response?.data !== undefined && response?.data !== null;
      if (hasSuccess && hasData) return response.data;
      if (hasSuccess && !hasData) return {};
      if (response?.data) return response.data;
      const errMsg =
        typeof response === 'string'
          ? response
          : response?.message || response?.data?.message || '';
      if (errMsg && (errMsg.includes('toObject') || errMsg.includes('null'))) {
        return {};
      }
      return rejectWithValue(errMsg || 'Failed to fetch profile');
    } catch (error) {
      try {
        const fallbackRes = await getApiMethod('/doctor/get-display-profile', options);
        if (fallbackRes?.data) return fallbackRes.data;
      } catch (e) {}
      const errMsg = error?.message || '';
      if (errMsg && (errMsg.includes('toObject') || errMsg.includes('null'))) {
        return {};
      }
      return rejectWithValue(errMsg || 'Network error');
    }
  },
);

export const getDisplayProfileHit = createAsyncThunk(
  'profile/getDisplayProfile',
  async () => {
    const response = await getApiMethod('/doctor/get-display-profile');
    return response.data;
  },
);

export const SubmitProfileHit = createAsyncThunk(
  'profile/submitProfile',
  async (data, { rejectWithValue }) => {
    try {
      console.log('==========================================');
      console.log('🚀 API ENDPOINT: PUT /doctor/submit-profile');
      console.log('📦 API PAYLOAD:', JSON.stringify(data, null, 2));
      console.log('==========================================');
      const response = await putMethod('/doctor/submit-profile', data);
      console.log('✅ API RESPONSE:', JSON.stringify(response, null, 2));
      if (response?.status === 'success') {
        CustomMessage(response?.message || 'Profile updated successfully!', 'success');
        return response;
      } else {
        // putMethod returns the server's error body ({ status, statusCode, message }) as-is
        const errorMsg =
          response?.message || response?.data?.message || response?.error || 'Failed to update profile';
        console.log('❌ SUBMIT PROFILE ERROR:', JSON.stringify(response, null, 2));
        CustomMessage(errorMsg, 'danger');
        return rejectWithValue({ message: errorMsg, response });
      }
    } catch (err) {
      const errorMsg = err?.response?.data?.message || err?.message || 'Failed to update profile';
      return rejectWithValue({ message: errorMsg });
    }
  },
);

export const updateContactHit = createAsyncThunk(
  'profile/updateContact',
  async (rawPayload, { rejectWithValue }) => {
    // silent: true -> no success / error popups (used for background syncs)
    const { silent = false, ...payload } = rawPayload || {};
    try {
      console.log('==========================================');
      console.log('🚀 API ENDPOINT: PUT /doctor/update-contact');
      console.log('📦 UPDATE CONTACT API PAYLOAD:', JSON.stringify(payload, null, 2));
      console.log('==========================================');
      const response = await putMethod('/doctor/update-contact', payload);
      console.log('✅ UPDATE CONTACT API RESPONSE:', JSON.stringify(response, null, 2));

      const isSuccess =
        (response?.status === 'success' || response?.statusCode === 200 || response?.status === 200) &&
        response?.statusCode !== 401 &&
        response?.statusCode !== 400 &&
        response?.statusCode !== 404 &&
        response?.statusCode !== 500;

      if (isSuccess) {
        if (!silent) CustomMessage(response?.message || 'Contact updated successfully!', 'success');
        return response;
      }

      const errorMsg = response?.message || response?.data?.message || 'Failed to update contact';
      if (!silent) CustomMessage(errorMsg, 'danger');
      return rejectWithValue(errorMsg);
    } catch (err) {
      console.log('❌ UPDATE CONTACT API ERROR:', err);
      const errorMsg = err?.response?.data?.message || err?.message || 'Failed to update contact';
      if (!silent) CustomMessage(errorMsg, 'danger');
      return rejectWithValue(errorMsg);
    }
  },
);

export const ProfilePercentage = createAsyncThunk(
  'profile/percentage',
  async (options = {}, { rejectWithValue }) => {
    try {
      const response = await getApiMethod('/doctor/profile-completion-percentage', options);
      if (
        !response ||
        response?.isAxiosError ||
        response instanceof Error ||
        (response?.statusCode && response.statusCode >= 400) ||
        response?.status === 'fail' ||
        response?.status === 'error'
      ) {
        return rejectWithValue(response?.message || 'Failed to fetch profile completion percentage');
      }
      return response?.data ?? response;
    } catch (error) {
      return rejectWithValue(error?.response?.data?.message || error?.message || 'Failed to fetch profile completion percentage');
    }
  },
);

export const uploadDisplayPhotos = createAsyncThunk(
  'profile/uploadPhotos',
  async (formData, { rejectWithValue }) => {
    try {
      const response = await getPostMethodDocument('/doctor/display-photo-upload', formData);
      const parsed = typeof response === 'string' ? JSON.parse(response) : response;
      if (parsed?.status === 'success' || parsed?.data || parsed?.message) {
        return parsed;
      }
      return rejectWithValue(parsed?.message || 'Upload failed');
    } catch (error) {
      return rejectWithValue(error?.message || 'Upload failed');
    }
  },
);

export const getAccountsSettingHit = createAsyncThunk(
  'profile/getAccountsSetting',
  async (options = {}, { rejectWithValue }) => {
    try {
      console.log('==========================================');
      console.log('🚀 API ENDPOINT: GET /doctor/accounts-setting');
      console.log('==========================================');
      const response = await getApiMethod('/doctor/accounts-setting', options);
      console.log('✅ ACCOUNTS SETTING API RESPONSE:', JSON.stringify(response, null, 2));

      if (response?.status === 'success' || response?.statusCode === 200) {
        return response?.data || response;
      }
      if (response?.data) {
        return response.data;
      }
      return response || {};
    } catch (error) {
      console.log('❌ ACCOUNTS SETTING API ERROR:', error);
      const errMsg =
        error?.response?.data?.message ||
        error?.message ||
        'Failed to fetch accounts setting';
      return rejectWithValue(errMsg);
    }
  },
);

export const getDoctorQRCodeHit = createAsyncThunk(
  'profile/getDoctorQRCode',
  async (options = {}, { rejectWithValue }) => {
    try {
      console.log('==========================================');
      console.log('🚀 API ENDPOINT: GET /doctor/qr-code');
      console.log('==========================================');
      const response = await getApiMethod('/doctor/qr-code', options);
      console.log('✅ DOCTOR QR CODE API RESPONSE:', JSON.stringify(response, null, 2));

      if (
        !response ||
        response?.isAxiosError ||
        response instanceof Error ||
        (response?.statusCode && response.statusCode >= 400) ||
        response?.status === 'fail' ||
        response?.status === 'error'
      ) {
        const errMsg =
          response?.message ||
          response?.data?.message ||
          'Failed to fetch QR code';
        return rejectWithValue(errMsg);
      }

      if (response?.status === 'success' || response?.statusCode === 200) {
        return response?.data || response;
      }
      if (response?.data) {
        return response.data;
      }
      const errMsg =
        response?.message ||
        response?.data?.message ||
        'Failed to fetch QR code';
      return rejectWithValue(errMsg);
    } catch (error) {
      console.log('❌ DOCTOR QR CODE API ERROR:', error);
      const errMsg =
        error?.response?.data?.message ||
        error?.message ||
        'Failed to fetch QR code';
      return rejectWithValue(errMsg);
    }
  },
);

export const getSalesAgentStageZeroHit = createAsyncThunk(
  'profile/getSalesAgentStageZero',
  async (options = {}, { rejectWithValue }) => {
    try {
      console.log('==========================================');
      console.log('🚀 API ENDPOINT: GET /doctor/request-agent');
      console.log('==========================================');
      let response = await getApiMethod('/doctor/request-agent', options);

      const isOk =
        response &&
        !response.isAxiosError &&
        !(response instanceof Error) &&
        response.statusCode !== 404 &&
        response.statusCode !== 400 &&
        response.statusCode !== 401 &&
        response.statusCode !== 500 &&
        (response.status === 'success' || response.statusCode === 200 || response.data);

      if (!isOk) {
        console.log('GET /doctor/request-agent returned error/null, trying /doctor/sales-agent/stage-zero...');
        const fallbackRes = await getApiMethod('/doctor/sales-agent/stage-zero', options);
        if (
          fallbackRes &&
          !fallbackRes.isAxiosError &&
          !(fallbackRes instanceof Error) &&
          fallbackRes.statusCode !== 404 &&
          fallbackRes.statusCode !== 401 &&
          (fallbackRes.status === 'success' || fallbackRes.statusCode === 200 || fallbackRes.data)
        ) {
          response = fallbackRes;
        }
      }
      console.log('✅ SALES AGENT STAGE ZERO API RESPONSE:', JSON.stringify(response, null, 2));

      if (response?.status === 'success' || response?.statusCode === 200 || response?.status === 200) {
        return response?.data || response;
      }
      if (response?.data) {
        return response.data;
      }
      return response || {};
    } catch (error) {
      console.log('Sales agent stage zero API notice (safe fallback):', error?.message || error);
      return {};
    }
  },
);

// ─── Slice ────────────────────────────────────────────────

const profileSlice = createSlice({
  name: 'profile',
  initialState: {
    profile: { isLoading: true, data: {}, isError: false },
    accountsSetting: { isLoading: false, data: {}, isError: false },
    qrCode: { isLoading: false, data: null, isError: false, errorMessage: null },
    salesAgentStageZero: { isLoading: false, data: null, isError: false },
    displayProfile: { isLoading: true, data: {}, isError: false },
    submit: { isLoading: false, data: {}, isError: false },
    updateContact: { isLoading: false, data: {}, isError: false },
    percentage: { isLoading: true, data: {}, isError: false },
    photoUpload: {
      isLoading: false,
      isSuccess: false,
      isError: false,
      errorMessage: null,
      uploadResponse: null,
    },
  },
  reducers: {
    resetUploadState: state => {
      state.photoUpload = {
        isLoading: false,
        isSuccess: false,
        isError: false,
        errorMessage: null,
        uploadResponse: null,
      };
    },
  },
  extraReducers: builder => {
    // accountsSetting
    builder
      .addCase(getAccountsSettingHit.pending, state => {
        if (!state.accountsSetting) {
          state.accountsSetting = { isLoading: true, data: {}, isError: false };
        } else {
          state.accountsSetting.isLoading = true;
          state.accountsSetting.isError = false;
        }
      })
      .addCase(getAccountsSettingHit.fulfilled, (state, action) => {
        if (!state.accountsSetting) {
          state.accountsSetting = { isLoading: false, data: action.payload, isError: false };
        } else {
          state.accountsSetting.isLoading = false;
          state.accountsSetting.data = action.payload;
          state.accountsSetting.isError = false;
        }
      })
      .addCase(getAccountsSettingHit.rejected, state => {
        if (!state.accountsSetting) {
          state.accountsSetting = { isLoading: false, data: {}, isError: true };
        } else {
          state.accountsSetting.isLoading = false;
          state.accountsSetting.isError = true;
        }
      })
      .addCase(validateEditOtpHit.fulfilled, (state, action) => {
        const type = action.meta?.arg?.type;
        if (!state.accountsSetting) {
          state.accountsSetting = { isLoading: false, data: {}, isError: false };
        }
        if (!state.accountsSetting.data) {
          state.accountsSetting.data = {};
        }
        if (!state.accountsSetting.data.verified) {
          state.accountsSetting.data.verified = {};
        }
        if (type === 'mobile') {
          state.accountsSetting.data.verified.mobile = true;
        } else if (type === 'email') {
          state.accountsSetting.data.verified.email = true;
        }
      })
      .addCase(verifyEmailOtpHit.fulfilled, (state, action) => {
        const verifiedEmail = action.meta?.arg?.email;
        if (!state.accountsSetting) {
          state.accountsSetting = { isLoading: false, data: {}, isError: false };
        }
        if (!state.accountsSetting.data) {
          state.accountsSetting.data = {};
        }
        if (!state.accountsSetting.data.verified) {
          state.accountsSetting.data.verified = {};
        }
        state.accountsSetting.data.verified.email = true;
        if (verifiedEmail) {
          state.accountsSetting.data.email = verifiedEmail;
        }
        const profileData = state.profile?.data;
        const target = Array.isArray(profileData) ? profileData[0] : profileData;
        if (target && typeof target === 'object') {
          if (!target.verified || typeof target.verified !== 'object') {
            target.verified = {};
          }
          target.verified.email = true;
          if (verifiedEmail) {
            target.email = verifiedEmail;
          }
        }
      });

    // getProfile
    builder
      .addCase(getProfileHit.pending, state => { state.profile.isLoading = true; state.profile.isError = false; })
      .addCase(getProfileHit.fulfilled, (state, action) => { state.profile.isLoading = false; state.profile.data = action.payload; state.profile.isError = false; })
      .addCase(getProfileHit.rejected, state => { state.profile.isLoading = false; state.profile.isError = true; });

    // displayProfile
    builder
      .addCase(getDisplayProfileHit.pending, state => { state.displayProfile.isLoading = true; })
      .addCase(getDisplayProfileHit.fulfilled, (state, action) => { state.displayProfile.isLoading = false; state.displayProfile.data = action.payload; })
      .addCase(getDisplayProfileHit.rejected, state => { state.displayProfile.isLoading = false; state.displayProfile.isError = true; });

    // submitProfile
    builder
      .addCase(SubmitProfileHit.pending, state => { state.submit.isLoading = true; })
      .addCase(SubmitProfileHit.fulfilled, (state, action) => { state.submit.isLoading = false; state.submit.data = action.payload; })
      .addCase(SubmitProfileHit.rejected, state => { state.submit.isLoading = false; state.submit.isError = true; });

    // updateContact
    builder
      .addCase(updateContactHit.pending, state => { state.updateContact.isLoading = true; state.updateContact.isError = false; })
      .addCase(updateContactHit.fulfilled, (state, action) => { state.updateContact.isLoading = false; state.updateContact.data = action.payload; state.updateContact.isError = false; })
      .addCase(updateContactHit.rejected, state => { state.updateContact.isLoading = false; state.updateContact.isError = true; });

    // percentage
    builder
      .addCase(ProfilePercentage.pending, state => { state.percentage.isLoading = true; })
      .addCase(ProfilePercentage.fulfilled, (state, action) => { state.percentage.isLoading = false; state.percentage.data = action.payload; })
      .addCase(ProfilePercentage.rejected, state => { state.percentage.isLoading = false; state.percentage.isError = true; });

    // photoUpload
    builder
      .addCase(uploadDisplayPhotos.pending, state => { state.photoUpload.isLoading = true; state.photoUpload.isError = false; state.photoUpload.isSuccess = false; })
      .addCase(uploadDisplayPhotos.fulfilled, (state, action) => { state.photoUpload.isLoading = false; state.photoUpload.isSuccess = true; state.photoUpload.uploadResponse = action.payload; })
      .addCase(uploadDisplayPhotos.rejected, (state, action) => { state.photoUpload.isLoading = false; state.photoUpload.isError = true; state.photoUpload.errorMessage = action.error.message || 'Upload failed'; });

    // qrCode
    builder
      .addCase(getDoctorQRCodeHit.pending, state => {
        if (!state.qrCode) {
          state.qrCode = { isLoading: true, data: null, isError: false, errorMessage: null };
        } else {
          state.qrCode.isLoading = true;
          state.qrCode.isError = false;
          state.qrCode.errorMessage = null;
        }
      })
      .addCase(getDoctorQRCodeHit.fulfilled, (state, action) => {
        if (!state.qrCode) {
          state.qrCode = { isLoading: false, data: action.payload, isError: false, errorMessage: null };
        } else {
          state.qrCode.isLoading = false;
          state.qrCode.data = action.payload;
          state.qrCode.isError = false;
          state.qrCode.errorMessage = null;
        }
      })
      .addCase(getDoctorQRCodeHit.rejected, (state, action) => {
        if (!state.qrCode) {
          state.qrCode = { isLoading: false, data: null, isError: true, errorMessage: action.payload };
        } else {
          state.qrCode.isLoading = false;
          state.qrCode.isError = true;
          state.qrCode.errorMessage = action.payload;
        }
      });

    // salesAgentStageZero
    builder
      .addCase(getSalesAgentStageZeroHit.pending, state => {
        if (!state.salesAgentStageZero) {
          state.salesAgentStageZero = { isLoading: true, data: null, isError: false };
        } else {
          state.salesAgentStageZero.isLoading = true;
          state.salesAgentStageZero.isError = false;
        }
      })
      .addCase(getSalesAgentStageZeroHit.fulfilled, (state, action) => {
        if (!state.salesAgentStageZero) {
          state.salesAgentStageZero = { isLoading: false, data: action.payload, isError: false };
        } else {
          state.salesAgentStageZero.isLoading = false;
          state.salesAgentStageZero.data = action.payload;
          state.salesAgentStageZero.isError = false;
        }
      })
      .addCase(getSalesAgentStageZeroHit.rejected, state => {
        if (!state.salesAgentStageZero) {
          state.salesAgentStageZero = { isLoading: false, data: null, isError: true };
        } else {
          state.salesAgentStageZero.isLoading = false;
          state.salesAgentStageZero.isError = true;
        }
      });
  },
});

export const { resetUploadState } = profileSlice.actions;
export default profileSlice.reducer;
