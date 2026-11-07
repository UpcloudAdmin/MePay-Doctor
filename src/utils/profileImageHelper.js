import { imagePath } from "./imagePath";

/**
 * Get profile photo from Redux store data
 * Handles both array and object data structures
 * @param {Object|Array} getProfileData - Profile data from Redux store (store.getProfile.data)
 * @returns {string|null} Profile photo URL or null
 */
export const getProfilePhoto = (getProfileData) => {
  if (
    !getProfileData ||
    (typeof getProfileData === "object" &&
      Object.keys(getProfileData).length === 0)
  ) {
    return null;
  }

  try {
    // Handle array structure directly
    if (Array.isArray(getProfileData)) {
      const photo = getProfileData?.[0]?.doctorProfile?.profilePhoto;
      if (photo) return photo;
    }

    // Handle object with data property that might be an array
    if (getProfileData?.data) {
      if (Array.isArray(getProfileData.data)) {
        const photo = getProfileData.data?.[0]?.doctorProfile?.profilePhoto;
        if (photo) return photo;
      }
      // If data is an object, check if it has doctorProfile directly
      const photo = getProfileData.data?.doctorProfile?.profilePhoto;
      if (photo) return photo;
    }

    // Handle direct object structure with doctorProfile
    if (getProfileData?.doctorProfile) {
      const photo = getProfileData.doctorProfile?.profilePhoto;
      if (photo) return photo;
    }

    // Try nested paths that might exist
    const photo =
      getProfileData?.[0]?.doctorProfile?.profilePhoto ||
      getProfileData?.doctorProfile?.[0]?.profilePhoto ||
      getProfileData?.profilePhoto ||
      (Array.isArray(getProfileData?.doctorProfile)
        ? getProfileData.doctorProfile?.[0]?.profilePhoto
        : null);

    if (photo) return photo;
  } catch (error) {
    console.error("Error getting profile photo:", error);
    return null;
  }

  return null;
};

/**
 * Get profile image source for React Native Image component
 * @param {Object|Array} getProfileData - Profile data from Redux store (store.getProfile.data)
 * @returns {Object} Image source object - either { uri: profilePhoto } or imagePath.demoProfile
 */
export const getProfileImageSource = (getProfileData) => {
  try {
    const profilePhoto = getProfilePhoto(getProfileData);

    if (
      profilePhoto &&
      typeof profilePhoto === "string" &&
      profilePhoto.trim() !== ""
    ) {
      return { uri: profilePhoto };
    }
  } catch (error) {
    console.error("Error getting profile image source:", error);
  }

  return imagePath.demoProfile;
};
