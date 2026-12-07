/**
 * A clinic from /doctor/get-clinic-profile may carry its id as clinicId, _id,
 * id or clinic_id. Use these helpers everywhere a clinic is matched by id.
 */
export const getClinicId = (clinic) =>
  clinic ? clinic.clinicId || clinic._id || clinic.id || clinic.clinic_id || null : null;

export const findClinicById = (list, id) =>
  Array.isArray(list) && id
    ? list.find((c) => String(getClinicId(c)) === String(id) ||
        [c?._id, c?.id, c?.clinicId, c?.clinic_id].some((v) => v && String(v) === String(id))) || null
    : null;
