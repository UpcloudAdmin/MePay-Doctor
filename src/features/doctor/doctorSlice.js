/**
 * Doctor Feature Slice
 * Consolidates: GetDoctorCard, SetSpecialtyList
 */
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { getApiMethod } from '../../utils/commonFunction';

export const getDoctorsCardHit = createAsyncThunk('doctor/getCard', async () => {
  const response = await getApiMethod('/doctor/doctors-card');
  return response.data;
});

const doctorSlice = createSlice({
  name: 'doctor',
  initialState: {
    card: { isLoading: true, data: {}, isError: false },
    specialtyList: [],
    membershipList: [],
    educationList: [],
    profileDraft: {},
  },
  reducers: {
    updateProfileDraft: (state, action) => {
      state.profileDraft = {
        ...(state.profileDraft || {}),
        ...action.payload,
      };
    },
    addSpecialty: (state, action) => {
      state.specialtyList = action.payload;
    },
    addMembership: (state, action) => {
      state.membershipList = action.payload;
    },
    addEducation: (state, action) => {
      if (!Array.isArray(state.educationList)) {
        state.educationList = [];
      }
      if (action.payload) {
        if (Array.isArray(action.payload)) {
          state.educationList = action.payload;
        } else {
          const newDeg = String(action.payload?.degree || "").trim().toLowerCase();
          const newName = String(action.payload?.name || "").trim().toLowerCase();
          const newYr = String(action.payload?.year || "").trim().toLowerCase();

          const exists = state.educationList.some(
            (item) =>
              newDeg && String(item?.degree || "").trim().toLowerCase() === newDeg
          );
          if (!exists) {
            state.educationList.push(action.payload);
          } else {
            // Update existing entry with same degree name
            const index = state.educationList.findIndex(
              (item) => String(item?.degree || "").trim().toLowerCase() === newDeg
            );
            if (index !== -1) {
              state.educationList[index] = action.payload;
            }
          }
        }
      }
    },
  },
  extraReducers: builder => {
    builder
      .addCase(getDoctorsCardHit.pending, state => { state.card.isLoading = true; })
      .addCase(getDoctorsCardHit.fulfilled, (state, action) => { state.card.isLoading = false; state.card.data = action.payload; })
      .addCase(getDoctorsCardHit.rejected, state => { state.card.isLoading = false; state.card.isError = true; });
  },
});

export const { updateProfileDraft, addSpecialty, addMembership, addEducation } = doctorSlice.actions;
export default doctorSlice.reducer;
