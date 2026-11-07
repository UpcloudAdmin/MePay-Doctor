import { combineReducers } from '@reduxjs/toolkit';
import authReducer from '../../features/auth/authSlice';
import profileReducer from '../../features/profile/profileSlice';
import clinicReducer from '../../features/clinic/clinicSlice';
import calendarReducer from '../../features/calendar/calendarSlice';
import doctorReducer from '../../features/doctor/doctorSlice';
import homeReducer from '../../features/home/homeSlice';
import workingHoursReducer from '../../features/working-hours/workingHoursSlice';
import lookupReducer from '../../features/lookup/lookupSlice';

/**
 * Root reducer — composed from feature slices.
 *
 * State shape:
 *   auth       → login, signup, verify, resend
 *   profile    → profile, displayProfile, submit, percentage, photoUpload
 *   clinic     → selectedClinic, addClinic, clinicProfile, submitClinicProfile, clinicName, workingDays
 *   calendar   → monthly, weeklyActivity, weeklyConfirmed, yearly, colorCodes
 *   doctor     → card, specialtyList
 *   home       → count, loader
 *   workingHours → todays
 *   lookup     → stream, speciality, degree, college
 */
const rootReducer = combineReducers({
  auth: authReducer,
  profile: profileReducer,
  clinic: clinicReducer,
  calendar: calendarReducer,
  doctor: doctorReducer,
  home: homeReducer,
  workingHours: workingHoursReducer,
  lookup: lookupReducer,
});

export default rootReducer;
