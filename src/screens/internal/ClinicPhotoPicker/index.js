import {
  ActionSheetIOS,
  Alert,
  Platform,
  SafeAreaView,
  Text,
  TouchableOpacity,
  View,
  Image,
  ScrollView,
  FlatList,
  ActivityIndicator,
} from 'react-native';
import React, { useState, useEffect, useRef } from 'react';
import RNFS from 'react-native-fs';
import { launchCamera, launchImageLibrary } from 'react-native-image-picker';
import { imagePath } from '../../../utils/imagePath';
import { styles, CARD_WIDTH } from './styles';
import { AppStorage } from '../../../utils/mmkvStorage';
import { useDispatch, useSelector } from 'react-redux';
import { uploadClinicPhotosHit, getClinicProfileHit } from '../../../features/clinic/clinicSlice';
import { getDisplayProfileHit } from '../../../features/profile/profileSlice';
import CustomMessage from '../../../utils/CustomMessage';

const verifyFileExists = async filePath => {
  if (!filePath || typeof filePath !== 'string') return false;
  const cleanPath =
    Platform.OS === 'android'
      ? filePath
      : filePath.startsWith('file://')
      ? filePath.replace('file://', '')
      : filePath;
  try {
    return await RNFS.exists(cleanPath);
  } catch (e) {
    return false;
  }
};

const ClinicPhotoPicker = ({ route, navigation }) => {
  const dispatch = useDispatch();
  const flatListRef = useRef(null);
  const [index, setIndex] = useState(0);
  const [imageUri0, setImageUri0] = useState('');
  const [imageUri1, setImageUri1] = useState('');
  const [imageUri2, setImageUri2] = useState('');
  const [imageUri3, setImageUri3] = useState('');
  const [imageUri4, setImageUri4] = useState('');
  const [imageUri5, setImageUri5] = useState('');
  const [imageObj0, setImageObj0] = useState(null);
  const [imageObj1, setImageObj1] = useState(null);
  const [imageObj2, setImageObj2] = useState(null);
  const [imageObj3, setImageObj3] = useState(null);
  const [imageObj4, setImageObj4] = useState(null);
  const [imageObj5, setImageObj5] = useState(null);
  const [isUploading, setIsUploading] = useState(false);

  const clinicProfileState = useSelector(
    state => state?.clinic?.clinicProfile || state?.getClinicProfile || {},
  );
  const clinicData = clinicProfileState?.data || clinicProfileState;
  const reduxClinicId =
    clinicData?._id ||
    clinicData?.id ||
    (Array.isArray(clinicData) && (clinicData[0]?._id || clinicData[0]?.id));

  const profileStateData = useSelector(
    state => state?.profile?.profile?.data?.data?.[0] || state?.profile?.profile?.data?.[0] || state?.profile?.profile?.data || {},
  );

  const checkValidUri = uri =>
    Boolean(
      uri &&
      typeof uri === 'string' &&
      uri.trim() !== '' &&
      !['esfs', 'dfsfs', 'dsfs', 'dfdsf', 'ffsdf', 'null', 'undefined'].includes(uri) &&
      (uri.startsWith('/') ||
        uri.startsWith('file://') ||
        uri.startsWith('http') ||
        uri.startsWith('content://'))
    );

  const getPhotoFromApi = (obj, keys, itemIndex = 0) => {
    if (!obj || typeof obj !== 'object') return null;
    for (const key of keys) {
      const val = obj[key];
      if (Array.isArray(val) && val.length > itemIndex) {
        const target = val[itemIndex];
        if (typeof target === 'string' && target.trim() !== '') return target;
        if (target && typeof target === 'object' && (target.uri || target.url)) return target.uri || target.url;
      } else if (typeof val === 'string' && val.trim() !== '' && itemIndex === 0) {
        return val;
      }
    }
    return null;
  };

  useEffect(() => {
    const loadSavedImages = async () => {
      try {
        const saved = await AppStorage.getAllImages();
        const activeClinic =
          (Array.isArray(clinicData) ? clinicData[0] : clinicData) ||
          (Array.isArray(profileStateData?.clinicProfile) ? profileStateData.clinicProfile[0] : profileStateData?.clinicProfile) ||
          {};

        const checkAndSet = async (savedUri, apiPhotoKeys, itemIndex, setter) => {
          if (checkValidUri(savedUri)) {
            const exists = await verifyFileExists(savedUri);
            if (exists) {
              setter(savedUri);
              return;
            }
          }
          const apiPhoto = getPhotoFromApi(activeClinic, apiPhotoKeys, itemIndex);
          if (apiPhoto && checkValidUri(apiPhoto)) {
            setter(apiPhoto);
          }
        };

        await checkAndSet(saved?.[0], ['drCabinPhotos', 'doctorCabinPhotos', 'personalCabin'], 0, setImageUri0);
        await checkAndSet(saved?.[1], ['receptionistPhotos', 'clinicReceptionPhotos', 'reception'], 0, setImageUri1);
        await checkAndSet(saved?.[2], ['lobbyPhotos', 'clinicLobbyPhotos', 'lobby'], 0, setImageUri2);
        await checkAndSet(saved?.[3], ['servicesPhotos', 'clinicServicesPhotos', 'services1'], 0, setImageUri3);
        await checkAndSet(saved?.[4], ['servicesPhotos', 'clinicServicesPhotos', 'services2'], 1, setImageUri4);
        await checkAndSet(saved?.[5], ['othersServicesPhotos', 'clinicOthersServicesPhotos'], 0, setImageUri5);
      } catch (err) {
        console.log('Error loading saved images:', err);
      }
    };
    loadSavedImages();
  }, [clinicData, profileStateData]);

  const slides = [
    { key: 'one', image: imageUri0, title: 'Personal\nCabin', placeholder: imagePath.placeholderCabin, keyName: 'doctorCabinPhotos' },
    { key: 'two', image: imageUri1, title: 'Reception', placeholder: imagePath.placeholderReception, keyName: 'clinicReceptionPhotos' },
    { key: 'three', image: imageUri2, title: 'Lobby', placeholder: imagePath.placeholderLobby, keyName: 'clinicLobbyPhotos' },
    { key: 'four', image: imageUri3, title: 'Services 1', placeholder: imagePath.placeholderCabin2, keyName: 'clinicServicesPhotos' },
    { key: 'five', image: imageUri4, title: 'Services 2', placeholder: imagePath.placeholderReception, keyName: 'clinicServicesPhotos' },
    { key: 'six', image: imageUri5, title: 'Other Services', placeholder: imagePath.placeholderLobby, keyName: 'clinicOthersServicesPhotos' },
  ];

  const updateImageUri = (uri, asset) => {
    if (!uri) return;
    const formattedUri =
      Platform.OS === 'android' ? uri : uri.replace('file://', '');
    const imgObj = {
      uri: uri,
      type: asset?.type || 'image/jpeg',
      name: asset?.fileName || `clinic_photo_${index + 1}.jpg`,
    };

    if (index === 0) {
      setImageUri0(formattedUri);
      setImageObj0(imgObj);
    } else if (index === 1) {
      setImageUri1(formattedUri);
      setImageObj1(imgObj);
    } else if (index === 2) {
      setImageUri2(formattedUri);
      setImageObj2(imgObj);
    } else if (index === 3) {
      setImageUri3(formattedUri);
      setImageObj3(imgObj);
    } else if (index === 4) {
      setImageUri4(formattedUri);
      setImageObj4(imgObj);
    } else if (index === 5) {
      setImageUri5(formattedUri);
      setImageObj5(imgObj);
    }

    const updatedImages = [
      index === 0 ? formattedUri : imageUri0,
      index === 1 ? formattedUri : imageUri1,
      index === 2 ? formattedUri : imageUri2,
      index === 3 ? formattedUri : imageUri3,
      index === 4 ? formattedUri : imageUri4,
      index === 5 ? formattedUri : imageUri5,
    ];
    AppStorage.setAllImages(updatedImages);
  };

  const showImagePickerOptions = () => {
    if (Platform.OS === 'ios') {
      ActionSheetIOS.showActionSheetWithOptions(
        {
          title: 'Choose action',
          options: ['Click Photo', 'Choose', 'Cancel'],
          cancelButtonIndex: 2,
        },
        buttonIndex => {
          if (buttonIndex === 0) {
            setTimeout(() => {
              getImageCamera();
            }, 300);
          } else if (buttonIndex === 1) {
            setTimeout(() => {
              openGallery();
            }, 300);
          }
        },
      );
    } else {
      Alert.alert(
        'Choose action',
        '',
        [
          {
            text: 'Click Photo',
            onPress: () => {
              setTimeout(() => {
                getImageCamera();
              }, 100);
            },
          },
          {
            text: 'Choose',
            onPress: () => {
              setTimeout(() => {
                openGallery();
              }, 100);
            },
          },
          { text: 'Cancel', style: 'cancel' },
        ],
        { cancelable: true },
      );
    }
  };

  const getImageCamera = () => {
    const options = {
      mediaType: 'photo',
      maxWidth: 600,
      maxHeight: 600,
      quality: 0.5,
      storageOptions: {
        skipBackup: true,
        path: 'images',
        noData: true,
        maxHeight: 600,
        maxWidth: 600,
        quality: 0.5,
      },
    };
    try {
      launchCamera(options, res => {
        if (res.didCancel) return;
        if (res.errorCode || res.error) {
          if (
            res.errorCode === 'camera_unavailable' ||
            res.error?.includes?.('camera_unavailable')
          ) {
            Alert.alert(
              'Camera Unavailable',
              'Camera is not available on this device or simulator. Would you like to select a photo from your gallery instead?',
              [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Open Gallery', onPress: () => openGallery() },
              ],
            );
            return;
          }
          if (res.errorCode === 'permission') {
            Alert.alert(
              'Permission Required',
              'Camera permission is required to take photos.',
            );
            return;
          }
          return;
        }
        const asset = res?.assets?.[0];
        const uri = asset?.uri || res?.uri;
        if (uri) updateImageUri(uri, asset);
      });
    } catch (err) {
      console.log('launchCamera exception:', err);
    }
  };

  const openGallery = () => {
    const options = {
      mediaType: 'photo',
      maxWidth: 600,
      maxHeight: 600,
      quality: 0.5,
    };
    try {
      launchImageLibrary(options, res => {
        if (res.didCancel || res.errorCode || res.error) return;
        const asset = res?.assets?.[0];
        const uri = asset?.uri || res?.uri;
        if (uri) updateImageUri(uri, asset);
      });
    } catch (err) {
      console.log('launchImageLibrary exception:', err);
    }
  };

  const handleUploadApi = async () => {
    try {
      setIsUploading(true);
      const selectedClinicId =
        route?.params?.clinicId ||
        reduxClinicId ||
        (await AppStorage.getSelectedClinicId());

      const formData = new FormData();
      let validFileCount = 0;

      const appendFile = async (keyName, imgObj, uri, defaultName) => {
        const fileUri = imgObj?.uri || uri;
        if (checkValidUri(fileUri)) {
          if (fileUri.startsWith('/') || fileUri.startsWith('file://') || fileUri.startsWith('content://')) {
            const exists = await verifyFileExists(fileUri);
            if (exists) {
              formData.append(keyName, {
                uri:
                  Platform.OS === 'android'
                    ? fileUri
                    : fileUri.startsWith('file://')
                    ? fileUri
                    : `file://${fileUri}`,
                type: imgObj?.type || 'image/jpeg',
                name: imgObj?.name || imgObj?.fileName || defaultName,
              });
              validFileCount++;
            }
          }
        }
      };

      await appendFile('doctorCabinPhotos', imageObj0, imageUri0, 'doctorCabin.jpg');
      await appendFile('drCabinPhotos', imageObj0, imageUri0, 'doctorCabin.jpg');
      await appendFile('clinicReceptionPhotos', imageObj1, imageUri1, 'clinicReception.jpg');
      await appendFile('receptionistPhotos', imageObj1, imageUri1, 'receptionist.jpg');
      await appendFile('clinicLobbyPhotos', imageObj2, imageUri2, 'clinicLobby.jpg');
      await appendFile('lobbyPhotos', imageObj2, imageUri2, 'lobby.jpg');
      await appendFile('clinicServicesPhotos', imageObj3, imageUri3, 'clinicServices1.jpg');
      await appendFile('servicesPhotos', imageObj3, imageUri3, 'services1.jpg');
      await appendFile('clinicServicesPhotos', imageObj4, imageUri4, 'clinicServices2.jpg');
      await appendFile('servicesPhotos', imageObj4, imageUri4, 'services2.jpg');
      await appendFile('clinicOthersServicesPhotos', imageObj5, imageUri5, 'clinicOthersServices.jpg');
      await appendFile('othersServicesPhotos', imageObj5, imageUri5, 'othersServices.jpg');

      if (validFileCount === 0) {
        setIsUploading(false);
        CustomMessage('Please click or choose at least one photo to upload.', 'danger');
        return;
      }

      if (selectedClinicId) {
        formData.append('clinicId', selectedClinicId);
      }

      const result = await dispatch(uploadClinicPhotosHit(formData)).unwrap();
      setIsUploading(false);
      if (result?.status === 'success' || result?.data || result?.message) {
        dispatch(getClinicProfileHit());
        dispatch(getDisplayProfileHit());
        navigation?.goBack();
      }
    } catch (err) {
      setIsUploading(false);
      console.log('Error uploading clinic photos:', err);
    }
  };

  const scrollToCard = (i) => {
    setIndex(i);
    try {
      flatListRef.current?.scrollToIndex({ index: i, animated: true });
    } catch (e) {
      console.log('Scroll error:', e);
    }
  };

  const onScroll = (event) => {
    const x = event.nativeEvent.contentOffset.x;
    const cardStep = CARD_WIDTH + 16;
    const computedIndex = Math.round(x / cardStep);
    if (computedIndex !== index && computedIndex >= 0 && computedIndex < slides.length) {
      setIndex(computedIndex);
    }
  };

  const renderCard = ({ item, index: itemIdx }) => {
    const currentUri =
      itemIdx === 0
        ? imageUri0
        : itemIdx === 1
        ? imageUri1
        : itemIdx === 2
        ? imageUri2
        : itemIdx === 3
        ? imageUri3
        : itemIdx === 4
        ? imageUri4
        : imageUri5;

    const isValidImage = checkValidUri(currentUri);
    const defaultPlaceholder = item.placeholder || imagePath.cameraPick;

    return (
      <View style={styles.card}>
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={showImagePickerOptions}
          style={styles.subCard}
        >
          {isValidImage ? (
            <Image
              source={{
                uri:
                  Platform.OS === 'android'
                    ? currentUri
                    : currentUri.startsWith('file://') || currentUri.startsWith('http')
                    ? currentUri
                    : `file://${currentUri}`,
              }}
              style={styles.previewImage}
              resizeMode="cover"
            />
          ) : (
            <Image
              source={defaultPlaceholder}
              style={styles.placeholderImageStyle}
              resizeMode={item.placeholder === imagePath.placeholderLobby ? 'cover' : 'contain'}
            />
          )}
        </TouchableOpacity>

        <View style={styles.cardBottomRow}>
          <Text style={styles.cardTitle}>{item.title}</Text>
          <TouchableOpacity
            activeOpacity={0.8}
            style={styles.cameraBtn}
            onPress={showImagePickerOptions}
          >
            <Image source={imagePath.cameraIcon} style={styles.cameraIcon} resizeMode="contain" />
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={{ flex: 1 }}>
        {/* Header Section */}
        <View style={styles.headerContainer}>
          <TouchableOpacity activeOpacity={0.8} onPress={() => navigation?.goBack()}>
            <Text style={styles.selectText}>Select</Text>
            <Text style={styles.uploadTitle}>Upload</Text>
          </TouchableOpacity>
          <TouchableOpacity disabled={isUploading} onPress={handleUploadApi}>
            <Text style={styles.uploadTextBtn}>
              {isUploading ? 'Uploading...' : 'Upload'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Header Pagination Dots */}
        <View style={styles.dotsContainer}>
          {slides.map((_, i) => (
            <TouchableOpacity key={i} onPress={() => scrollToCard(i)}>
              <View style={index === i ? styles.activeDot : styles.inactiveDot} />
            </TouchableOpacity>
          ))}
        </View>

        {/* Carousel Container */}
        <View style={styles.carouselWrapper}>
          <FlatList
            ref={flatListRef}
            data={slides}
            renderItem={renderCard}
            keyExtractor={item => item.key}
            horizontal
            showsHorizontalScrollIndicator={false}
            snapToInterval={CARD_WIDTH + 16}
            decelerationRate="fast"
            onScroll={onScroll}
            scrollEventThrottle={16}
            contentContainerStyle={styles.listContent}
          />
        </View>

        {/* Upload Submit Button on Last Slide */}
        {index === slides.length - 1 && (
          <TouchableOpacity
            style={styles.submitBtn}
            disabled={isUploading}
            onPress={handleUploadApi}
          >
            {isUploading ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <Text style={styles.submitBtnText}>Upload Clinic Photos</Text>
            )}
          </TouchableOpacity>
        )}

        {/* Bottom Category Indicator Navigation */}
        <View style={styles.footerWrapper}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.footerNavContent}
          >
            {slides.map((item, i) => (
              <TouchableOpacity
                key={i}
                activeOpacity={0.8}
                onPress={() => scrollToCard(i)}
                style={styles.footerItemContainer}
              >
                <View
                  style={[
                    styles.circle,
                    { backgroundColor: index === i ? '#2B2521' : '#9E9182' },
                  ]}
                />
                <Text
                  style={[
                    styles.footerText,
                    { color: index === i ? '#2B2521' : '#9E9182' },
                  ]}
                >
                  {item.title.replace('\n', ' ')}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      </View>
    </SafeAreaView>
  );
};

export default ClinicPhotoPicker;
