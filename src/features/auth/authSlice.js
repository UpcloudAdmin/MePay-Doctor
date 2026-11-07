/**
 * Auth Feature Slice
 * Consolidates: LoginReducer, SignupReducer, VerifyOtpReducer, ResendOtpReducer
 */
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { getPostMethod, getApiMethod } from '../../utils/commonFunction';
import { AppStorage } from '../../utils/mmkvStorage';
import CustomMessage from '../../utils/CustomMessage';

// ─── Thunks ───────────────────────────────────────────────

export const loginHit = createAsyncThunk('auth/login', async data => {
  try {
    const response = await getPostMethod('/auth/signin', data);
    return response;
  } catch (err) {
    return {
      status: 'error',
      message:
        err?.response?.data?.message || err?.message || 'Network error occurred',
      error: err,
    };
  }
});

export const SignupHit = createAsyncThunk('auth/signup', async data => {
  try {
    const response = await getPostMethod('/auth/signup', data);
    if (response?.status === 'success') {
      CustomMessage(response?.status, 'info');
    } else {
      CustomMessage(response?.message, 'danger');
    }
    return response;
  } catch (err) {
    throw new Error();
  }
});

export const verifyOtpHit = createAsyncThunk('auth/verifyOtp', async data => {
  try {
    const response = await getPostMethod('/auth/verify-otp', data);
    return response;
  } catch (err) {
    throw new Error();
  }
});

export const getResendOtpHit = createAsyncThunk('auth/resendOtp', async () => {
  const response = await getApiMethod('/auth/resend-otp');
  if (response?.status === 200) {
    CustomMessage(response?.message || 'OTP resent successfully', 'success');
  }
  return response;
});

// ─── Slice ────────────────────────────────────────────────

const asyncState = { isLoading: false, data: {}, isError: false };

const buildAsyncCases = (builder, thunk) => {
  builder
    .addCase(thunk.pending, state => {
      state.isLoading = true;
      state.isError = false;
    })
    .addCase(thunk.fulfilled, (state, action) => {
      state.isLoading = false;
      state.data = action.payload;
    })
    .addCase(thunk.rejected, state => {
      state.isLoading = false;
      state.isError = true;
    });
};

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    login: { ...asyncState },
    signup: { ...asyncState },
    verify: { ...asyncState },
    resend: { isLoading: false, data: [], isError: false },
  },
  reducers: {
    clearAuthState: state => {
      state.login = { ...asyncState };
      state.signup = { ...asyncState };
      state.verify = { ...asyncState };
    },
  },
  extraReducers: builder => {
    // Login
    builder
      .addCase(loginHit.pending, state => {
        state.login.isLoading = true;
        state.login.isError = false;
      })
      .addCase(loginHit.fulfilled, (state, action) => {
        state.login.isLoading = false;
        state.login.data = action.payload;
        state.login.isError = action.payload?.status === 'error';
      })
      .addCase(loginHit.rejected, (state, action) => {
        state.login.isLoading = false;
        state.login.isError = true;
        state.login.data = {
          status: 'error',
          message: action.error?.message || 'An unexpected error occurred',
        };
      });

    // Signup
    builder
      .addCase(SignupHit.pending, state => { state.signup.isLoading = true; })
      .addCase(SignupHit.fulfilled, (state, action) => {
        state.signup.isLoading = false;
        state.signup.data = action.payload;
      })
      .addCase(SignupHit.rejected, state => {
        state.signup.isLoading = false;
        state.signup.isError = true;
      });

    // Verify OTP
    builder
      .addCase(verifyOtpHit.pending, state => { state.verify.isLoading = true; })
      .addCase(verifyOtpHit.fulfilled, (state, action) => {
        state.verify.isLoading = false;
        state.verify.data = action.payload;
      })
      .addCase(verifyOtpHit.rejected, state => {
        state.verify.isLoading = false;
        state.verify.isError = true;
      });

    // Resend OTP
    builder
      .addCase(getResendOtpHit.pending, state => { state.resend.isLoading = true; })
      .addCase(getResendOtpHit.fulfilled, (state, action) => {
        state.resend.isLoading = false;
        state.resend.data = action.payload;
      })
      .addCase(getResendOtpHit.rejected, state => {
        state.resend.isLoading = false;
        state.resend.isError = true;
      });
  },
});

export const { clearAuthState } = authSlice.actions;
export default authSlice.reducer;
