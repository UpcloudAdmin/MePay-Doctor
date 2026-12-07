import {
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  View,
  FlatList,
  TouchableOpacity,
  Dimensions,
  Linking,
  Platform,
} from 'react-native';
import React, { useEffect, useState, useRef, useMemo, useCallback } from 'react';
import moment from 'moment';
import { appColors } from '../../../utils/appColors';
import { imagePath } from '../../../utils/imagePath';
import ListItems from './ListItems';
import { useAppCommonDataProvider } from '../../../navigation/AppCommonDataProvider';
import { useSelector, useDispatch } from 'react-redux';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import RBSheet from 'react-native-raw-bottom-sheet';
import ImageSelectorModal from '../../../components/ImageSelectorModal';
import CustomMessage from '../../../utils/CustomMessage';
import CustomLoader from '../../../components/customLoader';
import ImagePicker from 'react-native-image-crop-picker';
import { useIsFocused } from '@react-navigation/native';
import { fonts } from '../../../utils/fonts';
import { Dropdown } from 'react-native-element-dropdown';
import { textScale } from '../../../utils/responsiveStyle';
import { AppStorage } from '../../../utils/mmkvStorage';
import {
  getDisplayProfileHit,
  getProfileHit,
  uploadDisplayPhotos,
  resetUploadState,
} from '../../../features/profile/profileSlice';
import { getClinicProfileHit } from '../../../features/clinic/clinicSlice';
import { todaysWorkingHourCallHit } from '../../../features/working-hours/workingHoursSlice';
import { useLocalization } from '../../../providers/LocalizationProvider';
import MapView, { Marker, PROVIDER_DEFAULT } from 'react-native-maps';
const { width: SCREEN_WIDTH } = Dimensions.get('window');
const DisplayProfile = ({ user_id, navigation }) => {
  const dispatch = useDispatch();
  const focus = useIsFocused();
  const insets = useSafeAreaInsets();
  const doctorEducationList = useSelector((state) => state?.doctor?.educationList || []);
  const profileStateData = useSelector((state) => state?.profile?.profile?.data?.data?.[0] || state?.profile?.profile?.data?.[0] || state?.profile?.profile?.data || {});

  const ClinicDetails = useSelector(itm => itm?.clinic?.clinicProfile || itm?.getClinicProfile || {});
  console.log(ClinicDetails, 'ClinicDetailsClinicDetails');
  const bottomSheetRef = useRef();
  const { colorScheme } = useAppCommonDataProvider();
  const isDark = colorScheme === 'dark' || colorScheme === 'justDark';
  const isJustDark = colorScheme === 'justDark';
  const pageBg = isJustDark ? '#000000' : isDark ? appColors?.black || '#212121' : appColors?.white || '#FFFFFF';
  const surfaceBg = isJustDark ? '#121212' : isDark ? '#2C2C2C' : '#FFFFFF';
  const surfaceBorder = isJustDark ? '#262626' : isDark ? '#3A3A3A' : '#E5E7EB';
  const placeholderBg = isJustDark ? '#1A1A1A' : isDark ? '#333333' : '#EAEAEA';
  const { t } = useLocalization();
  const [isFocus, setIsFocus] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [imageClinic, setImageClinic] = useState(null);
  const [changingProfilePhoto, setChangingProfilePhoto] = useState(false);
  const [value, setValue] = useState('0');
  const [maximumHeight, setMaximumHeight] = useState();
  const [profileData, setProfileData] = useState([]);
  const [doctorProfile, setDoctorProfile] = useState({});
  const [clinicProfile, setClinicProfile] = useState({});
  const [clinicProfileIndex, setClinicProfileIndex] = useState(0);
  const [uploadImages, setUploadImages] = useState([]);
  const [selectedDeletePhotoKey, setSelectedDeletePhotoKey] = useState(null);
  const [geocodedCoords, setGeocodedCoords] = useState(null);
  const todaysWorkingHours = useSelector((state) => state?.workingHours?.todays?.data);

  useEffect(() => {
    const cid = clinicProfile?.id || clinicProfile?._id;
    if (cid) {
      dispatch(todaysWorkingHourCallHit(cid));
    }
  }, [clinicProfile?.id, clinicProfile?._id, dispatch]);

  const extractAddressString = useCallback((clinicObj) => {
    if (!clinicObj) return "N/A";
    if (typeof clinicObj?.clinicAddress === "string" && clinicObj.clinicAddress.trim().length > 0) return clinicObj.clinicAddress.trim();
    if (typeof clinicObj?.address === "string" && clinicObj.address.trim().length > 0) return clinicObj.address.trim();
    if (typeof clinicObj?.clinicAddress === "object" && clinicObj?.clinicAddress !== null) {
      return (
        clinicObj.clinicAddress.address ||
        clinicObj.clinicAddress.fullAddress ||
        clinicObj.clinicAddress.homeAddress ||
        "N/A"
      );
    }
    if (typeof clinicObj?.address === "object" && clinicObj?.address !== null) {
      return (
        clinicObj.address.address ||
        clinicObj.address.fullAddress ||
        clinicObj.address.homeAddress ||
        "N/A"
      );
    }
    return "N/A";
  }, []);

  const extractCoords = useCallback((obj) => {
    if (!obj) return null;
    if (Array.isArray(obj) && obj.length >= 2) {
      const v0 = parseFloat(obj[0]);
      const v1 = parseFloat(obj[1]);
      if (!isNaN(v0) && !isNaN(v1) && (v0 !== 0 || v1 !== 0)) {
        if (Math.abs(v0) <= 90 && Math.abs(v1) > 90) {
          return { latitude: v0, longitude: v1 };
        }
        return { latitude: v1, longitude: v0 };
      }
    }
    if (obj.coordinates) {
      const res = extractCoords(obj.coordinates);
      if (res) return res;
    }
    if (obj.location) {
      const res = extractCoords(obj.location);
      if (res) return res;
    }
    const lat = parseFloat(obj.latitude ?? obj.lat);
    const lng = parseFloat(obj.longitude ?? obj.lng);
    if (!isNaN(lat) && !isNaN(lng) && (lat !== 0 || lng !== 0)) {
      return { latitude: lat, longitude: lng };
    }
    return null;
  }, []);

  useEffect(() => {
    const rawCoords =
      extractCoords(clinicProfile) ||
      extractCoords(clinicProfile?.clinicAddress) ||
      extractCoords(clinicProfile?.address);

    if (rawCoords) {
      setGeocodedCoords(rawCoords);
      return;
    }

    const addr = extractAddressString(clinicProfile);
    if (addr && addr !== "N/A" && addr.trim().length > 3) {
      const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(addr)}&limit=1`;
      fetch(url, { headers: { 'User-Agent': 'MePayDoctorApp/1.0' } })
        .then((res) => res.json())
        .then((data) => {
          if (Array.isArray(data) && data.length > 0 && data[0]?.lat && data[0]?.lon) {
            const fetchedLat = parseFloat(data[0].lat);
            const fetchedLng = parseFloat(data[0].lon);
            if (!isNaN(fetchedLat) && !isNaN(fetchedLng)) {
              setGeocodedCoords({ latitude: fetchedLat, longitude: fetchedLng });
            }
          }
        })
        .catch((err) => console.log('Geocoding error:', err));
    }
  }, [clinicProfile, extractCoords, extractAddressString]);

  const formatTimeToAMPM = (time) => {
    if (!time) return "";
    let dateTime;
    if (typeof time === "string") {
      dateTime = moment(time, ["hh:mm A", "HH:mm:ss", "HH:mm"]);
    } else if (time instanceof Date) {
      dateTime = moment(time);
    } else {
      return "";
    }
    if (!dateTime.isValid()) return time;
    return dateTime.format("h:mm A");
  };

  const getWorkingDaysLabel = (clinicObj) => {
    if (clinicObj?.workingDaysLabel) return clinicObj.workingDaysLabel;
    if (clinicObj?.workingDays && typeof clinicObj.workingDays === 'string') return `${clinicObj.workingDays}:`;
    if (Array.isArray(clinicObj?.workingDays) && clinicObj.workingDays.length > 0) {
      return `${clinicObj.workingDays.join(' - ')}:`;
    }

    const h = clinicObj?.holidays;
    let holidaysList = [];
    if (Array.isArray(h)) holidaysList = h.map(d => String(d).trim().toLowerCase());
    else if (typeof h === "string") holidaysList = h.split(",").map(d => String(d).trim().toLowerCase());

    if (holidaysList.length > 0) {
      const allDays = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];
      const openDays = allDays.filter(d => !holidaysList.includes(d));
      if (openDays.length > 0) {
        const firstDay = openDays[0].slice(0, 3).charAt(0).toUpperCase() + openDays[0].slice(1, 3);
        const lastDay = openDays[openDays.length - 1].slice(0, 3).charAt(0).toUpperCase() + openDays[openDays.length - 1].slice(1, 3);
        if (openDays.length === 1) return `${firstDay}:`;
        return `${firstDay} - ${lastDay}:`;
      }
    }

    return "Mon - Sat:";
  };

  const getWorkingHoursText = (clinicObj, todaysData) => {
    if (Array.isArray(todaysData) && todaysData.length > 0) {
      const sessionParts = todaysData
        .map(session => {
          if (typeof session === 'object' && session !== null) {
            const startKey = session.start || session.startTime || session.from || session.session1?.start;
            const endKey = session.end || session.endTime || session.to || session.session1?.end;
            if (startKey && endKey) {
              return `${formatTimeToAMPM(startKey)} - ${formatTimeToAMPM(endKey)}`;
            }
            const s1 = session.session1 || session.session2;
            if (s1?.start && s1?.end) {
              return `${formatTimeToAMPM(s1.start)} - ${formatTimeToAMPM(s1.end)}`;
            }
          }
          if (typeof session === 'string') return session;
          return null;
        })
        .filter(Boolean);
      if (sessionParts.length > 0) {
        return sessionParts.join('\n');
      }
    }
    if (todaysData && typeof todaysData === 'object' && !Array.isArray(todaysData)) {
      const s1 = todaysData.session1 || todaysData.session;
      const s2 = todaysData.session2;
      const parts = [];
      if (s1?.start && s1?.end) parts.push(`${formatTimeToAMPM(s1.start)} - ${formatTimeToAMPM(s1.end)}`);
      if (s2?.start && s2?.end) parts.push(`${formatTimeToAMPM(s2.start)} - ${formatTimeToAMPM(s2.end)}`);
      if (parts.length > 0) return parts.join('\n');
      if (todaysData.timing || todaysData.time || todaysData.workingHours) {
        return todaysData.timing || todaysData.time || todaysData.workingHours;
      }
    }

    if (clinicObj?.workingHoursText) return clinicObj.workingHoursText;
    if (clinicObj?.timing) return clinicObj.timing;
    if (clinicObj?.time) return clinicObj.time;
    if (clinicObj?.workingHours && typeof clinicObj.workingHours === 'string') return clinicObj.workingHours;

    return "12:30 PM - 5:30 PM\n7:00 PM - 10:30 PM";
  };

  const openMapAddress = () => {
    const addressStr = extractAddressString(clinicProfile);
    const coords =
      geocodedCoords ||
      extractCoords(clinicProfile) ||
      extractCoords(clinicProfile?.clinicAddress) ||
      extractCoords(clinicProfile?.address);

    const lat = coords?.latitude;
    const lng = coords?.longitude;

    let mapUrl = '';
    if (lat && lng && !isNaN(lat) && !isNaN(lng) && (lat !== 0 || lng !== 0)) {
      if (Platform.OS === 'ios') {
        mapUrl = addressStr && addressStr !== 'N/A'
          ? `http://maps.apple.com/?ll=${lat},${lng}&q=${encodeURIComponent(addressStr)}`
          : `http://maps.apple.com/?ll=${lat},${lng}&q=${encodeURIComponent(clinicProfile?.clinicName || 'Clinic Location')}`;
      } else {
        mapUrl = addressStr && addressStr !== 'N/A'
          ? `geo:${lat},${lng}?q=${encodeURIComponent(addressStr)}`
          : `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
      }
    } else if (addressStr && addressStr !== 'N/A') {
      if (Platform.OS === 'ios') {
        mapUrl = `http://maps.apple.com/?q=${encodeURIComponent(addressStr)}`;
      } else {
        mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(addressStr)}`;
      }
    }

    if (mapUrl) {
      Linking.openURL(mapUrl).catch(err => {
        console.log('Error opening map app:', err);
        const webUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(addressStr || `${lat},${lng}`)}`;
        Linking.openURL(webUrl).catch(e => console.log('Web fallback failed:', e));
      });
    }
  };

  const getClinicRegion = (clinicObj) => {
    if (geocodedCoords && geocodedCoords.latitude && geocodedCoords.longitude) {
      return {
        latitude: geocodedCoords.latitude,
        longitude: geocodedCoords.longitude,
        latitudeDelta: 0.008,
        longitudeDelta: 0.008,
      };
    }

    const coords =
      extractCoords(clinicObj) ||
      extractCoords(clinicObj?.clinicAddress) ||
      extractCoords(clinicObj?.address);

    let lat = coords?.latitude || 19.0760;
    let lng = coords?.longitude || 72.8777;

    return {
      latitude: lat,
      longitude: lng,
      latitudeDelta: 0.008,
      longitudeDelta: 0.008,
    };
  };


  const getClinicList = useCallback((pData, storeData) => {
    const isNonEmptyArray = arr => Array.isArray(arr) && arr.length > 0;
    const isNonEmptyObj = obj => obj && typeof obj === 'object' && !Array.isArray(obj) && Object.keys(obj).length > 0;

    let pList = [];
    if (isNonEmptyArray(pData?.clinicProfile)) pList = pData.clinicProfile;
    else if (isNonEmptyArray(pData?.clinicProfileDetails)) pList = pData.clinicProfileDetails;
    else if (isNonEmptyArray(pData?.clinics)) pList = pData.clinics;
    else if (isNonEmptyArray(pData?.clinic)) pList = pData.clinic;
    else if (isNonEmptyObj(pData?.clinicProfile)) pList = [pData.clinicProfile];

    let storeList = [];
    if (isNonEmptyArray(storeData?.data)) storeList = storeData.data;
    else if (isNonEmptyArray(storeData?.clinicProfile)) storeList = storeData.clinicProfile;
    else if (isNonEmptyArray(storeData)) storeList = storeData;
    else if (isNonEmptyObj(storeData?.data)) storeList = [storeData.data];
    else if (isNonEmptyObj(storeData) && (storeData.clinicName || storeData.name || storeData.id || storeData._id)) storeList = [storeData];

    if (storeList.length === 0) return pList;
    if (pList.length === 0) return storeList;

    return storeList.map((sItem, index) => {
      const pItem = pList.find(p => (p.id || p._id) && (p.id === sItem.id || p._id === sItem._id || p.id === sItem._id || p._id === sItem.id)) || pList[index] || {};
      const merged = { ...pItem, ...sItem };

      const arrayKeys = [
        'drCabinPhotos', 'doctorCabinPhotos',
        'receptionistPhotos', 'clinicReceptionPhotos',
        'lobbyPhotos', 'clinicLobbyPhotos',
        'servicesPhotos', 'clinicServicesPhotos',
        'othersServicesPhotos', 'clinicOthersServicesPhotos',
        'clinicServicesDetails', 'clinicIssuesDetails', 'clinicServices', 'clinicIssue'
      ];
      
      arrayKeys.forEach(k => {
        if ((!merged[k] || (Array.isArray(merged[k]) && merged[k].length === 0)) && (pItem[k] && Array.isArray(pItem[k]) && pItem[k].length > 0)) {
          merged[k] = pItem[k];
        }
      });
      return merged;
    });
  }, []);

  const clinicList = useMemo(() => {
    return getClinicList(profileData, ClinicDetails);
  }, [profileData, ClinicDetails, getClinicList]);

  useEffect(() => {
    getImages();
    dispatch(getClinicProfileHit());
    dispatch(getProfileHit({ showGlobalLoader: false }));

    dispatch(getDisplayProfileHit()).then(itm => {
      console.log('aaaa', itm);
      const payloadData = itm?.payload;
      const profileDataResponse = Array.isArray(payloadData) ? payloadData[0] : (payloadData?.data || payloadData);
      setProfileData(profileDataResponse);
      setDoctorProfile(profileDataResponse?.doctorProfile || {});
    });
  }, [focus, dispatch]);

  useEffect(() => {
    if (clinicList.length > 0) {
      const idx = clinicProfileIndex < clinicList.length ? clinicProfileIndex : 0;
      const targetClinic = clinicList[idx] || {};
      if (JSON.stringify(clinicProfile) !== JSON.stringify(targetClinic)) {
        setClinicProfile(targetClinic);
      }
      if (value !== String(idx)) {
        setValue(String(idx));
      }
    } else if (Object.keys(clinicProfile).length > 0) {
      setClinicProfile({});
      if (value !== '0') {
        setValue('0');
      }
    }
  }, [clinicProfileIndex, clinicList, clinicProfile, value]);

  const dropDownLabel = clinicList.length > 0
    ? clinicList.map((item, index) => {
        const cName = item?.clinicName || item?.name || `Clinic ${index + 1}`;
        const typeStr = item?.clinicType ? ` (${item.clinicType.charAt(0).toUpperCase() + item.clinicType.slice(1)})` : '';
        const sameNameCount = clinicList.filter(c => (c?.clinicName || c?.name) === (item?.clinicName || item?.name)).length;
        const displayLabel = sameNameCount > 1 ? `${cName}${typeStr || ` #${index + 1}`}` : cName;
        return { label: displayLabel, value: String(index) };
      })
    : [{ label: 'Select Clinic', value: '0' }];
  const getImages = async () => {
    try {
      const getAllImages = await AppStorage.getAllImages();
      console.log('getAllImages:', getAllImages);
      if (Array.isArray(getAllImages)) {
        const validLocal = getAllImages.filter(
          img => img && typeof img === 'string' && img.trim() !== '' && !['esfs', 'dfsfs', 'dsfs', 'dfdsf', 'ffsdf'].includes(img),
        );
        setUploadImages(validLocal);
      }
    } catch (err) {
      console.log('Error reading local saved images:', err);
    }
  };

  const extractClinicPhotos = useCallback(profile => {
    if (!profile || typeof profile !== 'object') return [];
    const list = [];

    const addImg = img => {
      if (!img) return;
      if (typeof img === 'string') {
        const trimmed = img.trim();
        if (
          trimmed !== '' &&
          !['esfs', 'dfsfs', 'dsfs', 'dfdsf', 'ffsdf'].includes(trimmed) &&
          !list.includes(trimmed)
        ) {
          list.push(trimmed);
        }
      } else if (img && typeof img === 'object') {
        const uri = img.uri || img.url || img.path || img.link;
        if (uri && typeof uri === 'string' && uri.trim() !== '' && !list.includes(uri)) {
          list.push(uri);
        }
      }
    };

    const processVal = val => {
      if (!val) return;
      if (Array.isArray(val)) {
        val.forEach(addImg);
      } else if (typeof val === 'object') {
        Object.values(val).forEach(addImg);
      } else {
        addImg(val);
      }
    };

    processVal(profile?.drCabinPhotos);
    processVal(profile?.doctorCabinPhotos);
    processVal(profile?.receptionistPhotos);
    processVal(profile?.clinicReceptionPhotos);
    processVal(profile?.lobbyPhotos);
    processVal(profile?.clinicLobbyPhotos);
    processVal(profile?.servicesPhotos);
    processVal(profile?.clinicServicesPhotos);
    processVal(profile?.othersServicesPhotos);
    processVal(profile?.clinicOthersServicesPhotos);
    processVal(profile?.clinicImages);
    processVal(profile?.clinicPhotos);
    processVal(profile?.photos);
    processVal(profile?.images);
    processVal(profile?.personalCabin);
    processVal(profile?.reception);
    processVal(profile?.lobby);
    processVal(profile?.services1);
    processVal(profile?.services2);
    processVal(profile?.selfiWithBoardUrl);
    processVal(profile?.boardPhotoUrl);
    processVal(profile?.prescriptionSampleUrl);
    processVal(profile?.degreeCertificateUrl);
    processVal(profile?.clinicLogo);

    return list;
  }, []);

  const apiClinicPhotos = useMemo(() => extractClinicPhotos(clinicProfile), [clinicProfile, extractClinicPhotos]);
  const allDisplayClinicPhotos = useMemo(() => {
    if (apiClinicPhotos.length > 0) return apiClinicPhotos;
    return uploadImages;
  }, [apiClinicPhotos, uploadImages]);

  const handleOpenSheet = () => {
    // Reset the flag when opening sheet from cover photo if not called from profile photo
    bottomSheetRef.current?.open();
  };

  const handleOpenCamera = () => {
    bottomSheetRef.current?.close();
    setTimeout(async () => {
      try {
        const image = await ImagePicker.openCamera({
          width: 300,
          height: 400,
          cropping: true,
          mediaType: 'photo',
          quality: 0.8,
        });

        // Auto upload photo (sets both cover and profile photo at once)
        await uploadSinglePhoto(image.path);
        console.log('Camera image selected:', image.path);
      } catch (error) {
        console.log('Error opening camera:', error);
        if (error.code === 'E_PICKER_CANCELLED' || error.message?.includes('User cancelled')) {
          console.log('User cancelled camera');
        } else if (error.code === 'E_PERMISSION_MISSING') {
          console.log('Camera permission denied');
        }
      }
    }, 500);
  };

  const handleOpenLibrary = () => {
    bottomSheetRef.current?.close();
    setTimeout(async () => {
      try {
        const image = await ImagePicker.openPicker({
          width: 300,
          height: 400,
          cropping: true,
          mediaType: 'photo',
          quality: 0.8,
        });

        // Auto upload photo (sets both cover and profile photo at once)
        await uploadSinglePhoto(image.path);
        console.log('Library image selected:', image.path);
      } catch (error) {
        console.log('Error opening library:', error);
        if (error.code === 'E_PICKER_CANCELLED' || error.message?.includes('User cancelled')) {
          console.log('User cancelled library selection');
        } else if (error.code === 'E_PERMISSION_MISSING') {
          console.log('Library permission denied');
        }
      }
    }, 500);
  };
  const handleOpenLibraryClinic = async () => {
    try {
      const image = await ImagePicker.openPicker({
        width: 300,
        height: 400,
        cropping: true,
        mediaType: 'photo',
        quality: 0.8,
      });

      // Set the selected image URI
      setImageClinic(image.path);
      console.log('Clinic image selected:', image.path);
    } catch (error) {
      console.log('Error opening library for clinic:', error);
      if (error.code === 'E_PICKER_CANCELLED') {
        console.log('User cancelled clinic image selection');
      } else if (error.code === 'E_PERMISSION_MISSING') {
        console.log('Library permission denied for clinic image');
      }
    }
  };

  const DeleteImage = (item, index, isClinicProfileImage = false) => {
    Alert.alert(
      'Delete Photo',
      'Are you sure you want to delete this photo?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            if (isClinicProfileImage) {
              setClinicProfile(prev => {
                if (!prev?.clinicImages) return prev;
                const updatedImages = { ...prev.clinicImages };
                const keys = Object.keys(updatedImages);
                if (keys[index]) {
                  delete updatedImages[keys[index]];
                }
                return { ...prev, clinicImages: updatedImages };
              });
            } else {
              setUploadImages(prev => prev.filter((_, i) => i !== index));
            }
            CustomMessage('Photo removed', 'success');
          },
        },
      ],
      { cancelable: true },
    );
  };

  const uploadSinglePhoto = async (imagePath) => {
    if (!imagePath) return;
    setIsUploading(true);
    try {
      const formattedUri = Platform.OS === 'ios'
        ? (imagePath.startsWith('file://') ? imagePath : `file://${imagePath}`)
        : imagePath;

      const formData = new FormData();

      // Append both coverPhoto AND profilePhoto from 1 single image upload
      formData.append('coverPhoto', {
        uri: formattedUri,
        type: 'image/jpeg',
        name: 'coverPhoto.jpg',
      });
      formData.append('profilePhoto', {
        uri: formattedUri,
        type: 'image/jpeg',
        name: 'profilePhoto.jpg',
      });

      console.log(`Uploading photos...`, formattedUri);

      const result = await dispatch(uploadDisplayPhotos(formData));

      if (uploadDisplayPhotos.fulfilled.match(result)) {
        console.log(`Photos uploaded successfully`, result);

        // Refresh the profile data
        const itm = await dispatch(getDisplayProfileHit());
        const payloadData = itm?.payload;
        const profileDataResponse = Array.isArray(payloadData) ? payloadData[0] : (payloadData?.data || payloadData);
        if (profileDataResponse) {
          setProfileData(profileDataResponse);
          setDoctorProfile(profileDataResponse?.doctorProfile || {});
          setClinicProfile(
            profileDataResponse?.clinicProfile?.[clinicProfileIndex] || {},
          );
        }

        // Show success message
        CustomMessage('Photo uploaded successfully!', 'success');

        // Hide BottomSheet after successful upload
        bottomSheetRef.current?.close();
      } else {
        console.log('Upload failed:', result.payload);
        CustomMessage('Failed to upload photo. Please try again.', 'danger');
      }
    } catch (error) {
      console.log('Upload error:', error);
      CustomMessage('An error occurred while uploading photo.', 'danger');
    } finally {
      setIsUploading(false);
      dispatch(resetUploadState());
    }
  };

  const lastScrollY = useRef(0);
  const isTabBarVisible = useRef(true);

  const hideBottomTab = useCallback(() => {
    if (isTabBarVisible.current) {
      isTabBarVisible.current = false;
      try {
        navigation?.setOptions({ tabBarStyle: { display: 'none' } });
      } catch (e) {}
      try {
        navigation?.getParent()?.setOptions({ tabBarStyle: { display: 'none' } });
      } catch (e) {}
    }
  }, [navigation]);

  const showBottomTab = useCallback(() => {
    if (!isTabBarVisible.current) {
      isTabBarVisible.current = true;
      try {
        navigation?.setOptions({ tabBarStyle: undefined });
      } catch (e) {}
      try {
        navigation?.getParent()?.setOptions({ tabBarStyle: undefined });
      } catch (e) {}
    }
  }, [navigation]);

  useEffect(() => {
    return () => {
      isTabBarVisible.current = true;
      try {
        navigation?.setOptions({ tabBarStyle: undefined });
      } catch (e) {}
      try {
        navigation?.getParent()?.setOptions({ tabBarStyle: undefined });
      } catch (e) {}
    };
  }, [navigation]);

  function onScroll(event) {
    const currentY = event.nativeEvent.contentOffset.y;
    const diff = currentY - lastScrollY.current;

    if (Math.abs(diff) < 4) return;

    // User scrolling down page (finger swiping up) -> Hide bottom tab bar
    if (currentY > 30 && diff > 0) {
      hideBottomTab();
    }
    // User scrolling up page (finger swiping down) or near top -> Show bottom tab bar
    else if (diff < -4 || currentY <= 15) {
      showBottomTab();
    }

    lastScrollY.current = currentY;
  }

  const coverPhotoUri =
    (typeof doctorProfile?.coverPhoto === 'string' && doctorProfile?.coverPhoto.includes('http'))
      ? doctorProfile?.coverPhoto
      : (typeof doctorProfile?.profilePhoto === 'string' && doctorProfile?.profilePhoto.includes('http'))
      ? doctorProfile?.profilePhoto
      : null;

  const profilePhotoUri =
    (typeof doctorProfile?.profilePhoto === 'string' && doctorProfile?.profilePhoto.includes('http'))
      ? doctorProfile?.profilePhoto
      : (typeof doctorProfile?.coverPhoto === 'string' && doctorProfile?.coverPhoto.includes('http'))
      ? doctorProfile?.coverPhoto
      : null;

  const hasUploadedPhoto = Boolean(coverPhotoUri || profilePhotoUri);

  return (
    <>
      <CustomLoader visible={isUploading} />
      <ScrollView
        scrollEventThrottle={16}
        onScroll={onScroll}
        showsVerticalScrollIndicator={false}
        style={{ backgroundColor: pageBg }}
        contentContainerStyle={{
          backgroundColor: pageBg,
          paddingBottom: 100,
        }}
      >
      <View style={styles.coverPhotoSection}>
        <TouchableOpacity activeOpacity={1} onPress={() => { setChangingProfilePhoto(false); handleOpenSheet(); }}>
          <View style={styles.mainView}>
            <View style={{ position: 'relative' }}>
              <Image
                style={styles.displayImage}
                source={coverPhotoUri ? { uri: coverPhotoUri } : imagePath.demoProfile}
              />
              {!hasUploadedPhoto && (
                <View style={styles.coverPhotoOverlay}>
                  <Image source={imagePath.cameraPick} style={{ width: 24, height: 24, tintColor: 'white' }} />
                </View>
              )}
            </View>
          </View>
        </TouchableOpacity>
      </View>
      <View
        style={{
          marginTop: 16,
          marginHorizontal: 18,
          flexDirection: 'row',
          alignItems: 'flex-start',
        }}
      >
        <View style={{ alignItems: 'flex-start' }}>
          <Text
            style={{
              fontSize: textScale(16),
              fontWeight: '700',
              marginBottom: 4,
              color: colorScheme === 'light' ? '#000000' : '#FFFFFF',
            }}
          >
            {doctorProfile?.yearsOfExperience || profileData?.yearsOfExperience || '13'}
          </Text>
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => {
              setChangingProfilePhoto(true);
              handleOpenSheet();
            }}
          >
            <View style={[styles.profileImageContainer, { backgroundColor: isDark ? surfaceBg : '#F3F4F6' }]}>
              <Image
                source={profilePhotoUri ? { uri: profilePhotoUri } : imagePath.demoProfile}
                style={styles.profileImage}
              />
              {!hasUploadedPhoto && (
                <View style={styles.profilePhotoOverlay}>
                  <Image source={imagePath.cameraPick} style={{ width: 14, height: 14, tintColor: 'white', alignSelf: 'center' }} />
                </View>
              )}
            </View>
          </TouchableOpacity>
        </View>

        <View style={{ marginLeft: 14, justifyContent: 'flex-start', flex: 1, paddingTop: textScale(18) }}>
          <Text
            style={{
              fontSize: textScale(16.5),
              fontWeight: '700',
              color: colorScheme === 'light' ? '#000000' : '#FFFFFF',
            }}
          >
            {(() => {
              if (typeof profileData?.name === "string" && profileData.name.trim().length > 0) {
                return profileData.name.startsWith("Dr.") ? profileData.name : `Dr. ${profileData.name}`;
              }
              if (typeof doctorProfile?.name === "string" && doctorProfile.name.trim().length > 0) {
                return doctorProfile.name.startsWith("Dr.") ? doctorProfile.name : `Dr. ${doctorProfile.name}`;
              }
              const fn = profileData?.name?.firstName || doctorProfile?.name?.firstName || profileData?.firstName || "";
              const ln = profileData?.name?.lastName || doctorProfile?.name?.lastName || profileData?.lastName || "";
              const fullName = `${fn} ${ln}`.trim();
              if (fullName) {
                return fullName.startsWith("Dr.") ? fullName : `Dr. ${fullName}`;
              }
              return "Dr. Doctor";
            })()}
          </Text>

          <Text
            style={{
              fontSize: textScale(13.5),
              fontWeight: '500',
              marginTop: 3,
              color: colorScheme === 'light' ? '#374151' : '#D1D5DB',
            }}
          >
            {(() => {
              const specs =
                doctorProfile?.specialityDetails ||
                doctorProfile?.speciality ||
                doctorProfile?.specialities ||
                profileData?.doctorProfile?.specialityDetails ||
                profileData?.speciality ||
                [];

              if (Array.isArray(specs) && specs.length > 0) {
                const names = specs
                  .map((item) =>
                    typeof item === "object"
                      ? (item?.name || item?.dropdownName || item?.dropdownValue || item?.label || "")
                      : String(item)
                  )
                  .filter(Boolean);
                if (names.length > 0) return names.join(" - ");
              }
              if (typeof specs === "string" && specs.trim().length > 0) return specs;
              return "N/A";
            })()}
          </Text>

          <View style={{ flexDirection: 'row', marginTop: 4, alignItems: 'center' }}>
            <Text
              style={{
                fontSize: textScale(13),
                fontWeight: '700',
                color: colorScheme === 'light' ? '#000000' : '#FFFFFF',
              }}
            >
              {doctorProfile?.address?.city || doctorProfile?.city || profileData?.address?.city || profileData?.city || 'N/A'}
            </Text>
            <Text style={{ fontSize: textScale(13), fontWeight: '400', color: colorScheme === 'light' ? '#6B7280' : '#A0A0A0', marginHorizontal: 4 }}>|</Text>
            <Text
              style={{
                fontSize: textScale(13),
                fontWeight: '400',
                color: colorScheme === 'light' ? '#374151' : '#D1D5DB',
              }}
            >
              {doctorProfile?.address?.state || doctorProfile?.state || profileData?.address?.state || profileData?.state || 'N/A'}
            </Text>
          </View>
        </View>
      </View>

      <View style={{ marginHorizontal: 18 }}>
        <View style={{ flexDirection: 'row', marginTop: 14, alignItems: 'center' }}>
          <Text
            style={{
              fontSize: textScale(13.5),
              fontWeight: '700',
              color: colorScheme === 'light' ? '#000000' : '#FFFFFF',
            }}
          >
            Phone no :{' '}
          </Text>
          <Text
            style={{
              fontSize: textScale(13.5),
              fontWeight: '400',
              color: colorScheme === 'light' ? '#1F2937' : '#F3F4F6',
              flex: 1,
            }}
          >
            {displayMultipleValue(doctorProfile?.altMobile || [], colorScheme)}
          </Text>
        </View>
        <View style={{ flexDirection: 'row', marginTop: 6, alignItems: 'center' }}>
          <Text
            style={{
              fontSize: textScale(13.5),
              fontWeight: '700',
              color: colorScheme === 'light' ? '#000000' : '#FFFFFF',
            }}
          >
            Unique ID :{' '}
          </Text>
          <Text
            style={{
              fontSize: textScale(13.5),
              fontWeight: '400',
              color: colorScheme === 'light' ? '#1F2937' : '#F3F4F6',
            }}
          >
            {doctorProfile?.id || profileData?.id || 'N/A'}
          </Text>
          <View
            style={{
              width: 15,
              height: 15,
              borderRadius: 8,
              borderWidth: 1.2,
              borderColor: appColors?.pink || '#FF58BF',
              justifyContent: 'center',
              alignItems: 'center',
              marginLeft: 6,
            }}
          >
            <Text
              style={{
                fontSize: textScale(10),
                fontWeight: '700',
                color: appColors?.pink || '#FF58BF',
                lineHeight: 12,
                textAlign: 'center',
              }}
            >
              i
            </Text>
          </View>
        </View>

        <ActivityView colorScheme={colorScheme} />

        <View style={{ marginTop: 26 }}>
          <Text
            style={{
              fontSize: textScale(22),
              fontWeight: '700',
              color:
                colorScheme === 'light' ? '#000000' : '#FFFFFF',
            }}
          >
            Education
          </Text>
          <View style={{ marginTop: 12 }}>
            {(() => {
              const rawList =
                doctorProfile?.degreeDetails ||
                doctorProfile?.educations ||
                doctorProfile?.education ||
                doctorProfile?.qualification ||
                doctorProfile?.qualifications ||
                doctorProfile?.educationDetails ||
                doctorProfile?.degree ||
                profileData?.doctorProfile?.degreeDetails ||
                profileData?.degreeDetails ||
                profileData?.educations ||
                profileData?.education ||
                profileStateData?.doctorProfile?.degreeDetails ||
                profileStateData?.degreeDetails ||
                profileStateData?.educations ||
                profileStateData?.education ||
                [];

              const listToUse = Array.isArray(rawList) && rawList.length > 0 ? rawList : (Array.isArray(doctorEducationList) && doctorEducationList.length > 0 ? doctorEducationList : []);

              if (listToUse.length === 0) {
                return (
                  <Text
                    style={{
                      fontSize: textScale(13.5),
                      color: colorScheme === 'light' ? '#6B7280' : '#A0A0A0',
                      marginTop: 4,
                    }}
                  >
                    No education details available
                  </Text>
                );
              }

              return listToUse.map((item, index) => {
                const degreeName = typeof item === "object"
                  ? (
                      (typeof item?.degree === "object" ? item?.degree?.name : item?.degree) ||
                      item?.degreeName ||
                      item?.deg ||
                      item?.degreeId?.dropdownName ||
                      item?.degreeId?.name ||
                      item?.degreeId?.label ||
                      item?.qualification ||
                      (item?.degree && item?.name ? item?.degree : item?.name) ||
                      ""
                    )
                  : String(item);

                const collegeName = typeof item === "object"
                  ? (
                      (typeof item?.college === "object" ? item?.college?.name : item?.college) ||
                      item?.collegeName ||
                      item?.institution ||
                      item?.university ||
                      item?.collegeId?.dropdownName ||
                      item?.collegeId?.name ||
                      (item?.degree && item?.name ? item?.name : "") ||
                      ""
                    )
                  : "";

                const passingYear = typeof item === "object"
                  ? (item?.yearOfPassing || item?.passingYear || item?.completionYear || item?.year || item?.passing_year || "")
                  : "";

                const streamName = typeof item === "object"
                  ? (item?.stream || item?.streamName || item?.specialization || item?.streamId?.dropdownName || "")
                  : "";

                const isStreamIncluded = streamName && degreeName.toLowerCase().includes(streamName.toLowerCase());
                const displayDegree = !streamName || isStreamIncluded ? degreeName : `${degreeName} (${streamName})`;

                return (
                  <View key={index} style={{ marginBottom: 14 }}>
                    {!!degreeName && (
                      <Text
                        style={{
                          fontSize: textScale(14.5),
                          fontWeight: '700',
                          color: colorScheme === 'light' ? '#000000' : '#FFFFFF',
                          marginBottom: 2,
                        }}
                      >
                        {displayDegree}
                      </Text>
                    )}
                    {!!collegeName && (
                      <Text
                        style={{
                          fontSize: textScale(13),
                          fontWeight: '400',
                          color: colorScheme === 'light' ? '#4B5563' : '#A0A0A0',
                          marginBottom: 2,
                          lineHeight: 18,
                        }}
                      >
                        {collegeName}
                      </Text>
                    )}
                    {!!passingYear && (
                      <Text
                        style={{
                          fontSize: textScale(13),
                          fontWeight: '700',
                          color: colorScheme === 'light' ? '#111827' : '#FFFFFF',
                        }}
                      >
                        {passingYear}
                      </Text>
                    )}
                  </View>
                );
              });
            })()}
          </View>
        </View>

        <View
          style={{
            marginTop: 20,
            flexDirection: 'column',
            width: '100%',
          }}
        >
          <View
            style={{
              flexDirection: 'row',
              width: '100%',
              alignItems: 'center',
            }}
          >
            <View style={{ flexDirection: 'row', flex: 1, alignItems: 'center' }}>
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={handleOpenLibraryClinic}
              >
                <View
                  style={{
                    width: 52,
                    height: 52,
                    borderRadius: 12,
                    overflow: 'hidden',
                    backgroundColor: surfaceBg,
                    borderWidth: 1,
                    borderColor: surfaceBorder,
                    justifyContent: 'center',
                    alignItems: 'center',
                  }}
                >
                  <Image
                    source={
                      imageClinic
                        ? { uri: imageClinic }
                        : (clinicProfile?.clinicLogo ? { uri: clinicProfile?.clinicLogo } : imagePath.healthcare)
                    }
                    style={{
                      width: '85%',
                      height: '85%',
                      resizeMode: 'contain',
                    }}
                  />
                </View>
              </TouchableOpacity>
              <View
                style={{
                  flexDirection: 'column',
                  flex: 1,
                  marginLeft: 14,
                  justifyContent: 'center',
                }}
              >
                <Dropdown
                  style={{
                    width: '100%',
                    minHeight: 32,
                  }}
                  placeholderStyle={styles.placeholderStyle}
                  selectedTextStyle={{
                    color: appColors.pink || '#FF58BF',
                    fontSize: textScale(15),
                    fontWeight: '700',
                  }}
                  inputSearchStyle={[styles.inputSearchStyle, { color: isDark ? '#FFFFFF' : '#000000' }]}
                  iconStyle={styles.iconStyle}
                  containerStyle={{
                    backgroundColor: surfaceBg,
                    borderColor: surfaceBorder,
                    borderRadius: 10,
                  }}
                  itemTextStyle={{ color: isDark ? '#FFFFFF' : '#1F2937' }}
                  activeColor={isDark ? '#3A3A3A' : '#F3F4F6'}
                  iconColor={clinicList.length <= 1 ? 'transparent' : appColors.pink}
                  renderRightIcon={() => (
                    <Image
                      source={imagePath.triangleArrow}
                      style={{
                        width: 10,
                        height: 8,
                        tintColor: appColors.pink || '#FF58BF',
                        resizeMode: 'contain',
                        marginLeft: 6,
                      }}
                    />
                  )}
                  disable={clinicList.length <= 1}
                  data={dropDownLabel}
                  maxHeight={300}
                  labelField="label"
                  valueField="value"
                  placeholder={!isFocus ? 'Select Clinic' : ''}
                  value={String(value ?? '0')}
                  onFocus={() => setIsFocus(true)}
                  onBlur={() => setIsFocus(false)}
                  onChange={item => {
                    const numericIndex = parseInt(item.value, 10) || 0;
                    setValue(String(item.value));
                    setClinicProfileIndex(numericIndex);
                    setIsFocus(false);
                  }}
                />
                <Text
                  style={{
                    fontSize: textScale(15),
                    fontWeight: '700',
                    color: appColors.orange || '#F5A623',
                    marginTop: 2,
                  }}
                >
                  {(() => {
                    const feeVal =
                      clinicProfile?.consultationFee ??
                      clinicProfile?.fee ??
                      clinicProfile?.consultationFees ??
                      clinicProfile?.fees ??
                      clinicProfile?.charges ??
                      doctorProfile?.consultationFee ??
                      profileData?.consultationFee;

                    if (feeVal != null && String(feeVal).trim() !== "") {
                      const digits = String(feeVal).replace(/[^0-9]/g, "");
                      return digits ? `${digits}rs` : `${feeVal}rs`;
                    }
                    return "350rs";
                  })()}
                </Text>
              </View>
            </View>
          </View>

          <View
            style={{
              flexDirection: 'row',
              alignItems: 'flex-start',
              marginTop: 10,
            }}
          >
            <Text
              style={{
                fontSize: textScale(13.5),
                fontWeight: '700',
                marginRight: 6,
                color: colorScheme === 'light' ? '#000000' : '#FFFFFF',
              }}
            >
              Contacts :
            </Text>
            <Text
              style={{
                fontSize: textScale(13),
                fontWeight: '400',
                color: colorScheme === 'light' ? '#1F2937' : '#E5E7EB',
                flex: 1,
                lineHeight: 18,
              }}
            >
              {(() => {
                const mobs =
                  clinicProfile?.clinicContact?.mobile ||
                  clinicProfile?.contact?.mobile ||
                  clinicProfile?.mobile ||
                  clinicProfile?.clinicContactNumber ||
                  doctorProfile?.clinicContactNumber ||
                  (clinicProfile?.contact ? [clinicProfile.contact] : []);
                const lands =
                  clinicProfile?.clinicContact?.landline ||
                  clinicProfile?.contact?.landline ||
                  clinicProfile?.landline ||
                  [];
                const altMobs = doctorProfile?.altMobile || profileData?.altMobile || [];

                const allRaw = [
                  ...(Array.isArray(lands) ? lands : typeof lands === "string" ? [lands] : []),
                  ...(Array.isArray(mobs) ? mobs : typeof mobs === "string" ? [mobs] : []),
                ].filter(Boolean);

                const finalContacts = allRaw.length > 0
                  ? allRaw
                  : (Array.isArray(altMobs) ? altMobs : []).filter(Boolean);

                if (finalContacts.length === 0) return "N/A";
                return finalContacts.join(", ");
              })()}
            </Text>
          </View>
        </View>

        <View style={{ marginTop: 26 }}>
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => navigation.navigate('ClinicPhotoPicker')}
          >
            <Text
              style={{
                fontSize: textScale(22),
                fontWeight: '700',
                color:
                  colorScheme === 'light' ? '#000000' : '#FFFFFF',
              }}
            >
              Clinic Photo
            </Text>
          </TouchableOpacity>
          <View style={{ marginTop: 8 }}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexDirection: 'row' }}>
              {allDisplayClinicPhotos.map((item, index) => {
                const itemKey = `clinic-${index}`;
                const isSelected = selectedDeletePhotoKey === itemKey;
                const rawUri = typeof item === 'string' ? item : item?.uri || item?.url;
                const formattedUri =
                  rawUri && typeof rawUri === 'string'
                    ? Platform.OS === 'android'
                      ? rawUri
                      : rawUri.startsWith('http') || rawUri.startsWith('file://')
                      ? rawUri
                      : `file://${rawUri}`
                    : null;

                return (
                  <View key={itemKey} style={{ position: 'relative', marginRight: 8, marginVertical: 4 }}>
                    <TouchableOpacity
                      activeOpacity={0.8}
                      onPress={() => {
                        setSelectedDeletePhotoKey(prev => (prev === itemKey ? null : itemKey));
                      }}
                      onLongPress={() => {
                        setSelectedDeletePhotoKey(prev => (prev === itemKey ? null : itemKey));
                      }}
                    >
                      <Image
                        style={styles.imageThumbnail}
                        source={formattedUri ? { uri: formattedUri } : imagePath.docProfile}
                      />
                    </TouchableOpacity>

                    {isSelected && (
                      <TouchableOpacity
                        activeOpacity={0.8}
                        onPress={() => {
                          setSelectedDeletePhotoKey(null);
                          DeleteImage(item, index, true);
                        }}
                        style={styles.deleteButton}
                      >
                        <Image style={styles.deleteIcon} source={imagePath.no} />
                      </TouchableOpacity>
                    )}
                  </View>
                );
              })}
            </ScrollView>
          </View>
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={openMapAddress}
          >
            <Text
              style={{
                fontSize: textScale(13.5),
                fontWeight: '700',
                marginTop: 10,
                lineHeight: 19,
                color:
                  colorScheme === 'light'
                    ? '#000000'
                    : '#FFFFFF',
              }}
            >
              {extractAddressString(clinicProfile)}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={openMapAddress}
            style={{
              width: '100%',
              height: 145,
              marginTop: 12,
              borderRadius: 12,
              overflow: 'hidden',
              backgroundColor: placeholderBg,
              position: 'relative',
            }}
          >
            <MapView
              style={{ width: '100%', height: '100%' }}
              region={getClinicRegion(clinicProfile)}
              provider={PROVIDER_DEFAULT}
              scrollEnabled={false}
              zoomEnabled={false}
              pitchEnabled={false}
              rotateEnabled={false}
              pointerEvents="none"
            >
              <Marker
                key={`marker-${getClinicRegion(clinicProfile).latitude}-${getClinicRegion(clinicProfile).longitude}`}
                coordinate={{
                  latitude: getClinicRegion(clinicProfile).latitude,
                  longitude: getClinicRegion(clinicProfile).longitude,
                }}
                title={clinicProfile?.clinicName || clinicProfile?.name || 'Clinic'}
                description={extractAddressString(clinicProfile)}
              >
                <View style={styles.customMarkerContainer}>
                  <View style={styles.customMarkerPin}>
                    <View style={styles.customMarkerInnerCircle} />
                  </View>
                  <View style={styles.customMarkerArrow} />
                </View>
              </Marker>
            </MapView>
            <View
              style={{
                position: 'absolute',
                bottom: 8,
                right: 8,
                backgroundColor: 'rgba(0, 0, 0, 0.65)',
                paddingHorizontal: 8,
                paddingVertical: 4,
                borderRadius: 6,
                flexDirection: 'row',
                alignItems: 'center',
              }}
            >
              <Text style={{ color: '#FFFFFF', fontSize: textScale(10), fontWeight: '600' }}>
                Open Map ↗
              </Text>
            </View>
          </TouchableOpacity>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'flex-start',
              marginTop: 12,
            }}
          >
            <Text
              style={{
                fontSize: textScale(13.5),
                fontWeight: '700',
                marginRight: 6,
                color:
                  colorScheme === 'light'
                    ? '#000000'
                    : '#FFFFFF',
              }}
            >
              {getWorkingDaysLabel(clinicProfile)}
            </Text>
            <Text
              style={{
                fontSize: textScale(13.5),
                fontWeight: '400',
                color:
                  colorScheme === 'light' ? '#1F2937' : '#E5E7EB',
                flex: 1,
                lineHeight: 19,
              }}
            >
              {getWorkingHoursText(clinicProfile, todaysWorkingHours)}
            </Text>
          </View>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              marginTop: 8,
            }}
          >
            <Image source={imagePath.holidayicon} style={{ width: 16, height: 16, marginRight: 6, resizeMode: 'contain' }} />
            <Text
              style={{
                fontSize: textScale(13.5),
                fontWeight: '700',
                color:
                  colorScheme === 'light'
                    ? '#000000'
                    : '#FFFFFF',
              }}
            >
              Holiday :{' '}
            </Text>
            <Text
              style={{
                fontSize: textScale(13.5),
                fontWeight: '400',
                color:
                  colorScheme === 'light' ? '#1F2937' : '#E5E7EB',
                flex: 1,
              }}
            >
              {(() => {
                const h = clinicProfile?.holidays;
                if (!h) return "N/A";

                let rawList = [];
                if (Array.isArray(h)) {
                  rawList = h.map(s => String(s).trim()).filter(Boolean);
                } else if (typeof h === "string") {
                  rawList = h.split(",").map(s => String(s).trim()).filter(Boolean);
                }

                if (rawList.length === 0) return "N/A";

                return rawList.map(s => {
                  const clean = s.toLowerCase();
                  return clean.charAt(0).toUpperCase() + clean.slice(1);
                }).join(", ");
              })()}
            </Text>
          </View>
        </View>
        <View style={{ marginTop: 20 }}>
          <ListItems
            name={'Clinic Services'}
            data={
              clinicProfile?.clinicServicesDetails ||
              clinicProfile?.clinicServices ||
              clinicProfile?.services ||
              []
            }
          />
        </View>

        <View style={{ marginTop: 6 }}>
          <ListItems
            name={'Clinic Issues'}
            data={
              clinicProfile?.clinicIssuesDetails ||
              clinicProfile?.clinicIssueDetails ||
              clinicProfile?.clinicIssue ||
              clinicProfile?.issues ||
              []
            }
          />
        </View>
        <View style={{ marginTop: 6 }}>
          <ListItems
            name={'Membership'}
            data={
              doctorProfile?.professionalMembershipDetails ||
              doctorProfile?.membershipDetails ||
              doctorProfile?.membership ||
              doctorProfile?.memberships ||
              []
            }
          />
        </View>
        <View style={{ marginTop: 10 }}>
          <Text
            style={{
              fontSize: textScale(22),
              fontWeight: '700',
              color:
                colorScheme === 'light' ? '#000000' : '#FFFFFF',
            }}
          >
            About
          </Text>
          <View style={{ flex: 1 }}>
            <Text
              style={{
                fontSize: textScale(13),
                fontWeight: '400',
                lineHeight: 19,
                marginTop: 8,
                color:
                  colorScheme === 'light'
                    ? '#374151'
                    : '#D1D5DB',
              }}
            >
              {doctorProfile?.about || 'No information available'}
            </Text>
          </View>

          <View
            style={{
              borderBottomColor: appColors?.listcolor || '#E5E5EA',
              borderBottomWidth: 0.7,
              marginTop: 15,
              marginBottom: 10,
            }}
          />
          <View
            style={{
              paddingVertical: 14,
              paddingHorizontal: 0,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'flex-start',
              width: '100%',
            }}
          >
            <Image
              source={imagePath.appLogo}
              style={{
                resizeMode: 'contain',
                width: 48,
                height: 48,
              }}
            />
            <View style={{ flexDirection: 'column', marginLeft: 12 }}>
              <Text
                style={{
                  fontSize: textScale(13),
                  fontWeight: '400',
                  color: appColors.loaderColor || '#999999',
                }}
              >
                Supported by
              </Text>
              <Text
                style={{
                  fontSize: textScale(15),
                  fontWeight: '700',
                  marginTop: 2,
                  color:
                    colorScheme === 'light'
                      ? appColors?.black
                      : appColors.white,
                }}
              >
                With Me
              </Text>
            </View>
          </View>
        </View>
        <ImageSelectorModal
          sheetRef={bottomSheetRef}
          onCameraPress={handleOpenCamera}
          onGalleryPress={handleOpenLibrary}
        />
      </View>
    </ScrollView>
    </>
  );
};

export default DisplayProfile;

const ActivityView = ({ colorScheme }) => {
  const isLight = colorScheme === 'light';
  return (
    <View style={{ marginTop: 26 }}>
      <Text
        style={{
          fontSize: textScale(22),
          fontWeight: '700',
          color: isLight ? '#000000' : '#FFFFFF',
        }}
      >
        Activity
      </Text>
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          paddingHorizontal: 16,
          marginTop: 18,
        }}
      >
        <View style={{ alignItems: 'center' }}>
          <Text style={styles.activityTextColor}>776</Text>
          <Image style={{ marginTop: 8 }} source={imagePath.Activitypaper} />
        </View>
        <View style={{ alignItems: 'center' }}>
          <Text style={styles.activityTextColor}>23</Text>
          <Image style={{ marginTop: 8 }} source={imagePath.Activityattach} />
        </View>
        <View style={{ alignItems: 'center' }}>
          <Text style={styles.activityTextColor}>Yes</Text>
          <Image
            style={{ marginTop: 8 }}
            source={imagePath.Activitycomputer}
          />
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: appColors?.white,
  },
  displayImage: {
    width: '100%',
    height: 310,
    resizeMode: 'cover',
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  mainView: {
    width: '100%',
    height: 310,
    resizeMode: 'cover',
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.15,
    shadowRadius: 3.84,
    elevation: 4,
  },
  activityTextColor: {
    fontSize: textScale(22),
    fontWeight: '600',
    color: appColors.pink,
    fontFamily: fonts.SF_Black,
  },
  dropdown: {
    height: 50,
    width: '100%',
  },
  placeholderStyle: {
    fontSize: textScale(15),
    color: appColors?.gray,
  },
  inputSearchStyle: {
    height: 40,
    fontSize: textScale(15),
  },
  scrollView: {
    flex: 1,
  },
  tabBar: {
    height: 50,
    backgroundColor: 'lightblue',
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    padding: 20,
    fontSize: textScale(18),
  },
  iconStyle: {
    width: 40,
    height: 20,
  },
  profileImageContainer: {
    position: 'relative',
    width: 64,
    height: 64,
    borderRadius: 14,
    overflow: 'hidden',
    backgroundColor: '#F3F4F6',
  },
  profileImage: {
    width: 64,
    height: 64,
    borderRadius: 14,
    resizeMode: 'cover',
  },
  checkmarkText: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
  },
  clinicImageContainer: {
    width: 70,
    height: 70,
    borderRadius: 5,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  clinicImage: {
    width: 70,
    height: 70,
    borderRadius: 5,
  },
  imageThumbnail: {
    height: 44,
    width: 44,
    borderRadius: 8,
  },
  deleteButton: {
    position: 'absolute',
    right: 3,
  },
  deleteIcon: {
    height: 20,
    width: 20,
  },
  // Cover Photo Section Styles
  coverPhotoSection: {
    marginBottom: 0,
  },
  sectionLabel: {
    fontSize: textScale(16),
    fontWeight: '600',
    marginHorizontal: 15,
    marginBottom: 8,
  },
  coverPhotoOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    paddingVertical: 8,
    paddingHorizontal: 15,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  overlayText: {
    color: 'white',
    fontSize: textScale(12),
    fontWeight: '500',
    textAlign: 'center',
  },
  // Profile Photo Section Styles
  profilePhotoSection: {
    alignItems: 'center',
  },
  profilePhotoLabel: {
    fontSize: textScale(12),
    fontWeight: '600',
    marginBottom: 5,
    textAlign: 'center',
  },
  profilePhotoOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    paddingVertical: 3,
    borderBottomLeftRadius: 14,
    borderBottomRightRadius: 14,
  },
  profileOverlayText: {
    color: 'white',
    fontSize: textScale(10),
    fontWeight: '500',
    textAlign: 'center',
  },
  customMarkerContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  customMarkerPin: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#FF2D78',
    borderWidth: 2,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.35,
    shadowRadius: 3,
    elevation: 5,
  },
  customMarkerInnerCircle: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#FFFFFF',
  },
  customMarkerArrow: {
    width: 0,
    height: 0,
    borderLeftWidth: 5,
    borderRightWidth: 5,
    borderTopWidth: 6,
    borderStyle: 'solid',
    backgroundColor: 'transparent',
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: '#FF2D78',
    marginTop: -1,
  },
});

const displayMultipleValue = (arrayOfValues, colorScheme) => {
  const isDark = colorScheme === 'dark' || colorScheme === 'justDark';
  const textColor = isDark ? appColors?.white || '#FFFFFF' : '#1F2937';
  if (!arrayOfValues || arrayOfValues.length === 0) {
    return (
      <Text
        style={{
          color: textColor,
          fontWeight: '400',
          fontSize: textScale(13.5),
        }}
      >
        N/A
      </Text>
    );
  }
  return arrayOfValues?.map((item, index) => (
    <React.Fragment key={index}>
      <Text
        style={{
          color: textColor,
          fontWeight: '400',
          fontSize: textScale(13.5),
        }}
      >
        {item}
      </Text>
      {index < arrayOfValues?.length - 1 && <Text style={{ color: textColor, fontSize: textScale(13.5) }}>, </Text>}
    </React.Fragment>
  ));
};
