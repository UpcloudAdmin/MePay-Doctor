import {
  Alert,
  FlatList,
  Image,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import React, { useCallback, useState } from 'react';
import ScreenWrapper from '../../../components/ScreenWrapper';
import { imagePath } from '../../../utils/imagePath';
import { appColors } from '../../../utils/appColors';
import { useFocusEffect } from '@react-navigation/native';
import { useAppCommonDataProvider } from '../../../navigation/AppCommonDataProvider';
import { textScale } from '../../../utils/responsiveStyle';
import { useSelector, useDispatch } from 'react-redux';
import { getMembershipHit } from '../../../features/lookup/lookupSlice';
import { addMembership } from '../../../features/doctor/doctorSlice';
import RightButton from '../../../components/RightButton/RightButton';

import { useLocalization } from '../../../providers/LocalizationProvider';

interface NavigationProp {
  navigate: (screen: string, params?: any) => void;
  goBack: () => void;
}

const MembershipSelect = ({ navigation }: { navigation: NavigationProp }) => {
  const { t } = useLocalization();
  const { setMembership, memberShip, colorScheme } = useAppCommonDataProvider();
  const dispatch = useDispatch();
  // Memberships the Personal Profile screen passed in (dispatch(addMembership(...)) before navigating)
  const reduxMembershipList = useSelector((state: any) => state?.doctor?.membershipList || []);

  const toName = (m: any): string => {
    if (m && typeof m === 'object') {
      return String(m?.name || m?.label || m?.value || m?.title || '').trim();
    }
    return m === undefined || m === null ? '' : String(m).trim();
  };

  // Start with everything already selected (redux first, context as fallback) so
  // picking a new one adds to the list instead of replacing it.
  const [selectedList, setSelectedList] = useState<string[]>(() => {
    const source =
      Array.isArray(reduxMembershipList) && reduxMembershipList.length > 0
        ? reduxMembershipList
        : Array.isArray(memberShip)
        ? memberShip
        : [];
    return Array.from(new Set(source.map(toName))).filter(Boolean);
  });
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [changes, setChanges] = useState(false);

  // Redux state for Professional Memberships
  const membershipState = useSelector(
    (state: any) => state?.lookup?.membership || state?.membership || {},
  );

  useFocusEffect(
    useCallback(() => {
      dispatch(getMembershipHit() as any);
    }, [dispatch]),
  );


  const getMembershipCandidates = (): any[] => {
    const candidates = [
      membershipState,
      membershipState?.data,
      membershipState?.data?.dropdownData,
      membershipState?.dropdownData,
      membershipState?.data?.data,
      membershipState?.data?.dropdownValues,
      membershipState?.data?.values,
      membershipState?.data?.options,
      membershipState?.data?.result,
      membershipState?.payload,
    ];

    for (const cand of candidates) {
      if (Array.isArray(cand) && cand.length > 0) {
        return cand;
      }
    }
    return [];
  };

  // Filter available memberships based on search query and already selected items
  const getAvailableMemberships = () => {
    const rawData = getMembershipCandidates();

    const available: { label: string; value: string }[] = [];
    const seenNames = new Set<string>();
    const query = searchQuery.toLowerCase().trim();

    for (let i = 0; i < rawData.length; i++) {
      const item = rawData[i];
      let name = '';
      if (typeof item === 'string') {
        name = item;
      } else if (typeof item === 'object' && item !== null) {
        name =
          item?.name ||
          item?.value ||
          item?.label ||
          item?.dropdownValue ||
          item?.dropdownName ||
          item?.text ||
          item?.title ||
          item?._id ||
          '';
      }

      const cleanName = name ? String(name).trim() : '';

      if (cleanName && !selectedList.includes(cleanName) && !seenNames.has(cleanName)) {
        if (!query || cleanName.toLowerCase().includes(query)) {
          seenNames.add(cleanName);
          available.push({
            label: cleanName,
            value: cleanName,
          });
        }
      }
    }
    return available;
  };

  const handleBackPress = () => {
    if (changes) {
      Alert.alert(
        'Alert',
        'Do you want to save changes?',
        [
          {
            text: 'Cancel',
            onPress: () => navigation?.goBack(),
            style: 'cancel',
          },
          {
            text: 'OK',
            onPress: () => {
              handleSave();
            },
          },
        ],
        { cancelable: false },
      );
    } else {
      navigation?.goBack();
    }
  };

  const handleSave = () => {
    const idByName = new Map<string, string>();
    const registerItems = (items: any[]) => {
      if (!Array.isArray(items)) return;
      items.forEach((item) => {
        if (!item || typeof item !== 'object') return;
        const name = toName(item);
        const id = item?.id || item?._id || item?.dropdownId;
        if (name && id) {
          idByName.set(name.toLowerCase(), String(id).trim());
        }
      });
    };

    registerItems(reduxMembershipList);
    registerItems(memberShip);
    registerItems(getMembershipCandidates());

    // Keep { id, name } objects when an ID is known so PersonalProfile can send ObjectIds reliably.
    const resolvedSelection = selectedList.map((name) => {
      const cleanName = String(name).trim();
      const matchedId = idByName.get(cleanName.toLowerCase());
      return matchedId ? { id: matchedId, name: cleanName } : cleanName;
    });

    dispatch(addMembership(resolvedSelection));
    if (setMembership && typeof setMembership === 'function') {
      (setMembership as (val: any) => void)(resolvedSelection);
    }
    navigation?.goBack();
  };

  const availableData = getAvailableMemberships();

  return (
    <ScreenWrapper
      statusBarColor={
        colorScheme === 'light'
          ? appColors?.white
          : colorScheme === 'dark'
          ? appColors?.black
          : colorScheme === 'justDark'
          ? appColors?.black
          : appColors?.white
      }
    >
      <View
        style={[
          styles.container,
          {
            backgroundColor:
              colorScheme === 'light'
                ? appColors?.white
                : colorScheme === 'dark'
                ? appColors?.black
                : colorScheme === 'justDark'
                ? appColors?.black
                : appColors?.white,
          },
        ]}
      >
        <View style={styles.headerContainer}>
          <TouchableOpacity style={styles.backButton} onPress={handleBackPress}>
            <Image
              source={imagePath.back}
              style={{
                width: 24,
                height: 24,
                resizeMode: 'contain',
                tintColor:
                  colorScheme === 'light'
                    ? 'black'
                    : colorScheme === 'dark'
                    ? appColors?.white
                    : colorScheme === 'justDark'
                    ? appColors?.white
                    : 'black',
              }}
            />
            <Text
              style={[
                styles.headerText,
                {
                  color:
                    colorScheme === 'light'
                      ? appColors?.black
                      : colorScheme === 'dark'
                      ? appColors?.white
                      : colorScheme === 'justDark'
                      ? appColors?.white
                      : appColors?.black,
                },
              ]}
            >
              {t('translation.professionalMembership') || 'Professional Memberships'}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.contentContainer}>
          <View
            style={[
              styles.searchContainer,
              {
                backgroundColor:
                  colorScheme === 'light'
                    ? appColors?.searchBarColor
                    : colorScheme === 'dark'
                    ? 'transparent'
                    : colorScheme === 'justDark'
                    ? 'transparent'
                    : appColors?.searchBarColor,
                borderWidth:
                  colorScheme === 'light'
                    ? 0
                    : colorScheme === 'dark'
                    ? 1
                    : colorScheme === 'justDark'
                    ? 1
                    : 1,
                borderColor:
                  colorScheme === 'light'
                    ? 'transparent'
                    : colorScheme === 'dark'
                    ? appColors?.loaderColor
                    : colorScheme === 'justDark'
                    ? appColors?.loaderColor
                    : 'transparent',
              },
            ]}
          >
            <Image
              source={imagePath.search}
              style={{
                tintColor:
                  colorScheme === 'light'
                    ? appColors?.loaderColor
                    : colorScheme === 'dark'
                    ? appColors?.loaderColor
                    : colorScheme === 'justDark'
                    ? appColors?.loaderColor
                    : appColors?.loaderColor,
              }}
            />
            <TextInput
              style={[
                styles.searchInput,
                {
                  color:
                    colorScheme === 'light'
                      ? appColors?.black
                      : colorScheme === 'dark'
                      ? appColors?.white
                      : colorScheme === 'justDark'
                      ? appColors?.white
                      : appColors?.black,
                },
              ]}
              placeholder="Search your professional membership"
              placeholderTextColor={
                colorScheme === 'light'
                  ? appColors?.darkGray
                  : colorScheme === 'dark'
                  ? appColors?.loaderColor
                  : colorScheme === 'justDark'
                  ? appColors?.loaderColor
                  : appColors?.darkGray
              }
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>

          <View style={styles.listContainer}>
            {/* Selected Memberships */}
            {selectedList && selectedList.length > 0 && (
              <View style={styles.selectedSection}>
                <FlatList
                  style={styles.selectedListContainer}
                  showsVerticalScrollIndicator={false}
                  showsHorizontalScrollIndicator={false}
                  data={selectedList}
                  keyExtractor={(item, index) => `selected-${item}-${index}`}
                  renderItem={({ item }) => {
                    return (
                      <TouchableOpacity
                        onPress={() => {
                          setChanges(true);
                          setSelectedList(prev => prev.filter(itm => itm !== item));
                        }}
                        style={styles.selectedItem}
                      >
                        <Text
                          style={[
                            styles.selectedItemText,
                            {
                              color:
                                colorScheme === 'light'
                                  ? appColors?.specialityColor
                                  : colorScheme === 'dark'
                                  ? appColors?.white
                                  : colorScheme === 'justDark'
                                  ? appColors?.white
                                  : appColors?.specialityColor,
                            },
                          ]}
                        >
                          {item}
                        </Text>
                        <Image source={imagePath.no} />
                      </TouchableOpacity>
                    );
                  }}
                />
              </View>
            )}

            {/* Divider */}
            {selectedList && selectedList.length > 0 && (
              <View
                style={[
                  styles.divider,
                  {
                    borderBottomColor:
                      colorScheme === 'light'
                        ? 'black'
                        : colorScheme === 'dark'
                        ? appColors?.white
                        : colorScheme === 'justDark'
                        ? appColors?.white
                        : 'black',
                  },
                ]}
              />
            )}

            {/* Available Memberships */}
            <View style={styles.availableSection}>
              <FlatList
                showsVerticalScrollIndicator={false}
                showsHorizontalScrollIndicator={false}
                data={availableData}
                keyExtractor={(item, index) => `available-${item?.value || 'item'}-${index}`}
                renderItem={({ item }) => {
                  return (
                    <TouchableOpacity
                      onPress={() => {
                        setChanges(true);
                        setSelectedList(prev =>
                          prev.includes(item?.value) ? prev : [...prev, item?.value],
                        );
                      }}
                      style={[
                        styles.availableItem,
                        {
                          borderBottomColor:
                            colorScheme === 'light'
                              ? '#E5E7EB'
                              : colorScheme === 'dark'
                              ? appColors?.loaderColor
                              : colorScheme === 'justDark'
                              ? appColors?.loaderColor
                              : '#E5E7EB',
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.availableItemText,
                          {
                            color:
                              colorScheme === 'light'
                                ? 'black'
                                : colorScheme === 'dark'
                                ? appColors?.white
                                : colorScheme === 'justDark'
                                ? appColors?.white
                                : 'black',
                          },
                        ]}
                      >
                        {item?.value}
                      </Text>
                    </TouchableOpacity>
                  );
                }}
              />
            </View>
          </View>
        </View>

        {/* Save button shown at bottom when items are selected */}
        {((selectedList && selectedList.length > 0) || changes) && (
          <View style={styles.saveButtonContainer}>
            <RightButton title="Save" onPress={handleSave} backgroundColor="#22C55E" />
          </View>
        )}
      </View>
    </ScreenWrapper>
  );
};

export default MembershipSelect;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
    paddingHorizontal: 25,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  headerText: {
    fontSize: textScale(26),
    fontWeight: '700',
    marginLeft: 10,
    lineHeight: 34,
  },
  contentContainer: {
    paddingTop: 16,
    padding: 25,
    flex: 1,
  },
  searchContainer: {
    height: 40,
    borderRadius: 7,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    marginBottom: 10,
  },
  searchInput: {
    height: 40,
    flex: 1,
    paddingLeft: 8,
    fontSize: textScale(15),
    fontWeight: '400',
  },
  listContainer: {
    flex: 1,
  },
  selectedSection: {
    maxHeight: 180,
  },
  selectedListContainer: {
    paddingVertical: 10,
  },
  selectedItem: {
    marginTop: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
  },
  selectedItemText: {
    fontSize: textScale(15),
    fontWeight: '600',
    width: '80%',
  },
  divider: {
    borderBottomWidth: 0.7,
    width: '100%',
    marginVertical: 10,
  },
  availableSection: {
    flex: 1,
  },
  availableItem: {
    borderBottomWidth: 1,
    paddingVertical: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
  },
  availableItemText: {
    fontSize: textScale(15),
    fontWeight: '500',
  },
  saveButtonContainer: {
    paddingHorizontal: 25,
    paddingBottom: 25,
    paddingTop: 10,
  },
});
