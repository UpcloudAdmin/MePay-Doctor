export const calculatePersonalProfileProgress = (data) => {
    if (!data) return 0;

    const profile = Array.isArray(data) ? data[0] : data;
    if (!profile || !profile.user) return 0;

    const fields = [
        profile?.name?.firstName,
        profile?.name?.lastName,
        profile?.email,
        profile?.mobileNumber,
        // profile?.dob, // DOB might be optional or inside other object
        profile?.gender,
        profile?.address?.addressLine1,
        profile?.address?.city,
        profile?.address?.state,
        profile?.address?.pincode,
        // profile?.qualification // Assuming qualification is an array or object, might need specific check
        profile?.experience,
        profile?.about,
        profile?.registrationNumber
    ];

    // Specific checks for nested or array fields
    let filledCount = 0;
    let totalFields = fields.length;

    fields.forEach(field => {
        if (field && field.toString().trim().length > 0) {
            filledCount++;
        }
    });

    // Check for profile image if available in data
    // if (profile.profileImage) {
    //   totalFields++;
    //   filledCount++;
    // }

    // Check qualification array if it exists
    if (profile.qualification && Array.isArray(profile.qualification) && profile.qualification.length > 0) {
        filledCount++;
    }
    totalFields++; // Add qualification to total count

    return Math.round((filledCount / totalFields) * 100);
};

export const calculateClinicProfileProgress = (data) => {
    if (!data) return 0;

    // If data is an array (clinic list), we might want to calculate for the first one or average
    // Assuming single clinic object for calculation context or the selected clinic

    const clinic = Array.isArray(data) ? data[0] : data;
    if (!clinic) return 0;

    const fields = [
        clinic?.clinicName,
        clinic?.clinicAddress,
        clinic?.clinicValidation, // Assuming validation status might count
        clinic?.averagePatientsPerDay,
        clinic?.consultationFee,
    ];

    let filledCount = 0;
    let totalFields = fields.length;

    fields.forEach(field => {
        if (field && field.toString().trim().length > 0) {
            filledCount++;
        }
    });

    // Check arrays
    if (clinic?.clinicServices && clinic.clinicServices.length > 0) {
        filledCount++;
    }
    totalFields++;

    if (clinic?.clinicIssue && clinic.clinicIssue.length > 0) {
        filledCount++;
    }
    totalFields++;

    if (clinic?.holidays && clinic.holidays.length > 0) {
        filledCount++;
    }
    totalFields++;

    if (clinic?.clinicContact) {
        if ((clinic?.clinicContact?.mobile && clinic?.clinicContact?.mobile.length > 0) ||
            (clinic?.clinicContact?.landline && clinic?.clinicContact?.landline.length > 0)) {
            filledCount++;
        }
    }
    totalFields++;

    return Math.round((filledCount / totalFields) * 100);
};

// ─── Personal profile completion (single source of truth) ───────────────
// Used by both the Profile list and the Personal Profile header so the two
// percentages always match.

const isFilled = (v) => {
    if (Array.isArray(v)) return v.length > 0;
    if (v === undefined || v === null) return false;
    return String(v).trim().length > 0;
};

const isValidDate = (v) => {
    if (!isFilled(v) && !(v instanceof Date)) return false;
    const d = v instanceof Date ? v : new Date(v);
    return !isNaN(d.getTime());
};

/**
 * Converts the raw get-profile API response into the same shape the
 * Personal Profile screen keeps in its local `profileData` state.
 */
export const normalizeProfileForProgress = (raw) => {
    const p = (Array.isArray(raw) ? raw[0] : raw) || {};
    const dp = p?.doctorProfile || {};

    let firstName = "";
    let lastName = "";
    const nameObj = p?.name || p?.user?.name || dp?.name;
    if (nameObj && typeof nameObj === "object") {
        firstName = nameObj.firstName || nameObj.first || "";
        lastName = nameObj.lastName || nameObj.last || "";
    } else if (typeof nameObj === "string" && nameObj.trim()) {
        const parts = nameObj.trim().split(/\s+/);
        firstName = parts[0] || "";
        lastName = parts.slice(1).join(" ");
    }
    firstName = firstName || p?.firstName || p?.first || p?.user?.firstName || p?.user?.first || dp?.firstName || "";
    lastName = lastName || p?.lastName || p?.last || p?.user?.lastName || p?.user?.last || dp?.lastName || "";

    const rawExp = p?.experience ?? dp?.experience ?? dp?.yearsOfExperience ?? p?.yearsOfExperience;
    const address =
        (p?.address && typeof p.address === "object" ? p.address : null) ||
        (dp?.address && typeof dp.address === "object" ? dp.address : null) ||
        {};

    const streamDetails =
        (Array.isArray(p?.streamDetails) && p.streamDetails.length > 0 && p.streamDetails) ||
        p?.stream || dp?.stream || "";

    const speciality =
        (Array.isArray(p?.specialityDetails) && p.specialityDetails.length > 0 && p.specialityDetails) ||
        p?.speciality || [];

    const degreeDetails =
        (Array.isArray(p?.degreeDetails) && p.degreeDetails.length > 0 && p.degreeDetails) ||
        (Array.isArray(dp?.education) && dp.education.length > 0 && dp.education) ||
        dp?.degree || p?.educationDetails || p?.education || [];

    const professionalMembership =
        p?.professionalMembershipDetails || p?.membershipDetails || p?.professionalMembership ||
        p?.memberships || dp?.professionalMembership || dp?.membershipDetails || [];

    return {
        firstName,
        lastName,
        email: p?.user?.email || p?.email || dp?.email || "",
        dob: dp?.dob || p?.dob || p?.user?.dob || "",
        about: dp?.about || p?.about || "",
        experience: rawExp !== undefined && rawExp !== null ? String(rawExp) : "",
        gender: dp?.gender || p?.gender || p?.user?.gender || "",
        streamDetails,
        speciality,
        address: {
            state: address?.state || p?.state || "",
            city: address?.city || p?.city || "",
            homeAddress: address?.homeAddress || address?.address || (typeof p?.address === "string" ? p.address : "") || "",
        },
        personalContactNumber: String(p?.mobile || p?.user?.mobile || p?.personalContactNumber || ""),
        degreeDetails,
        professionalMembership,
    };
};

/**
 * @param profile  object in the Personal Profile `profileData` shape
 *                 (use normalizeProfileForProgress for raw API data)
 * @param extra    { educationList, specialtyList, membershipList } from redux/context
 * @returns integer 0-100
 */
export const calculatePersonalProfilePercentage = (profile = {}, extra = {}) => {
    const p = profile || {};
    const { educationList, specialtyList, membershipList, hasDegree, hasMembership } = extra;

    const fields = [
        isFilled(p.firstName),
        isFilled(p.lastName),
        isFilled(p.email),
        isValidDate(p.dob),
        isFilled(p.about),
        isFilled(p.experience),
        isFilled(p.gender),
        isFilled(p.streamDetails),
        isFilled(p.speciality) || isFilled(specialtyList),
        Boolean(p.address?.state || p.address?.city || p.address?.homeAddress || p.address?.address),
        isFilled(p.personalContactNumber),
        Boolean(hasDegree) || isFilled(p.degreeDetails) || isFilled(educationList),
        Boolean(hasMembership) || isFilled(p.professionalMembership) || isFilled(membershipList),
    ];

    const filledCount = fields.filter(Boolean).length;
    return Math.round((filledCount / fields.length) * 100);
};
