/**
 * Centralized API endpoints.
 * All API paths are defined here — never hardcode them in slices.
 */
export const API_ENDPOINTS = {
  // Auth
  SIGNIN: '/auth/signin',
  SIGNUP: '/auth/signup',
  VERIFY_OTP: '/auth/verify-otp',
  RESEND_OTP: '/auth/resend-otp',

  // Doctor Profile
  GET_PROFILE: '/doctor/get-profile',
  GET_DISPLAY_PROFILE: '/doctor/get-display-profile',
  SUBMIT_PROFILE: '/doctor/submit-profile',
  UPDATE_CONTACT: '/doctor/update-contact',
  PROFILE_PERCENTAGE: '/doctor/profile-completion-percentage',
  DOCTORS_CARD: '/doctor/doctors-card',
  DISPLAY_PHOTO_UPLOAD: '/doctor/display-photo-upload',
  EDIT_MOBILE_EMAIL_OTP: '/doctor/edit-mobile-email-otp',
  VALIDATE_EDIT_OTP: '/doctor/validate-edit-otp',
  ACCOUNTS_SETTING: '/doctor/accounts-setting',
  QR_CODE: '/doctor/qr-code',

  // Clinic
  ADD_CLINIC: '/doctor/add-clinic',
  GET_CLINIC: '/doctor/get-clinic',
  GET_CLINIC_PROFILE: '/doctor/get-clinic-profile',
  SUBMIT_CLINIC_PROFILE: '/doctor/submit-clinic-profile',
  CLINIC_WORKING_DAYS: '/doctor/clinic-working-days',
  CLINIC_PHOTOS_UPLOAD: '/doctor/clinic-photos-upload',

  // Cashfree / Bank Account
  CASHFREE_ADD_ACCOUNT: '/cashfree/doctor-add-account',
  CASHFREE_GET_ACCOUNT: (clinicId: string) =>
    `/cashfree/doctor-account?clinicId=${clinicId}`,

  // Calendar
  MONTHLY_CALENDAR: (clinicId: string, month: string) =>
    `/doctor/monthly-calender/${clinicId}/${month}`,
  WEEKLY_ACTIVITY: (id: string, date: string) =>
    `/doctor/weekly-calendar-activity/${id}/${date}`,
  WEEKLY_CONFIRMED: (id: string, date: string) =>
    `/doctor/weekly-calendar-confirmed/${id}/${date}`,
  YEARLY_CALENDAR: (id: string) => `/doctor/year-calender/${id}`,
  TODAYS_WORKING_HOUR: (clinicId: string) =>
    `/doctor/todays-working-hour?clinicId=${clinicId}`,

  // Home
  HOME_COUNT: (id: string, date: string) =>
    `/doctor/homescreen-count/${id}/${date}`,

  // Dropdowns / Lookup
  STREAM: '/dropdown/stream',
  SPECIALITY: '/dropdown/speciality',
  DEGREE: (streamId: string) => `/dropdown/degree?streamId=${streamId}`,
  COLLEGE: (degreeId: string, streamId: string) =>
    `/dropdown/college?degreeId=${degreeId}&streamId=${streamId}`,
  STATE_CITY: '/dropdown/state-city',
  CLINIC_SERVICES: '/dropdown/clinic-services',
  CLINIC_ISSUES: '/dropdown/clinic-issues',

  // Sales Agent / Request Agent
  SALES_AGENT_STAGE_ZERO: '/sales-agent/stage-zero',
  REQUEST_AGENT: '/doctor/request-agent',
} as const;
