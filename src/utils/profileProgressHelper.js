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
