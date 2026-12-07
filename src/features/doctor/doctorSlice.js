/**
 * Doctor Feature Slice
 * Consolidates: GetDoctorCard, SetSpecialtyList
 */
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { getApiMethod } from '../../utils/commonFunction';

export const getDoctorsCardHit = createAsyncThunk('doctor/getCard', async (_, { rejectWithValue }) => {
  try {
    const response = await getApiMethod('/doctor/doctors-card', { showGlobalLoader: false });
    return response?.data || response || {};
  } catch (error) {
    return rejectWithValue(error?.response?.data || error?.message || 'Failed to fetch doctor card');
  }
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
          const { editIndex, ...entry } = action.payload;
          // Editing an entry from the Qualification screen replaces that entry
          if (Number.isInteger(editIndex) && editIndex >= 0 && editIndex < state.educationList.length) {
            state.educationList[editIndex] = entry;
          } else {
            // A new entry with the same degree and college as an existing one updates it;
            // same degree at a different college is a separate entry.
            const norm = (v) => String(v || "").trim().toLowerCase();
            const sameAs = (item) =>
              entry.degreeId && entry.collegeId
                ? item?.degreeId === entry.degreeId && item?.collegeId === entry.collegeId
                : norm(item?.degree) === norm(entry.degree) && norm(item?.name) === norm(entry.name);
            const index = state.educationList.findIndex(sameAs);
            if (index === -1) state.educationList.push(entry);
            else state.educationList[index] = entry;
          }
        }
      }
    },
  },
  extraReducers: builder => {
    builder
      .addCase(getDoctorsCardHit.pending, state => {
        if (!state.card) state.card = {};
        state.card.isLoading = true;
      })
      .addCase(getDoctorsCardHit.fulfilled, (state, action) => {
        if (!state.card) state.card = {};
        state.card.isLoading = false;
        state.card.data = action.payload || {};
      })
      .addCase(getDoctorsCardHit.rejected, state => {
        if (!state.card) state.card = {};
        state.card.isLoading = false;
        state.card.isError = true;
      });
  },
});

export const { updateProfileDraft, addSpecialty, addMembership, addEducation } = doctorSlice.actions;
export default doctorSlice.reducer;
