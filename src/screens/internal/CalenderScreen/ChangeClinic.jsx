import {
  Dimensions,
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  FlatList,
} from 'react-native';
import React, { useMemo } from 'react';
import RBSheet from 'react-native-raw-bottom-sheet';
import LinearGradient from 'react-native-linear-gradient';
import { textScale } from '../../../utils/responsiveStyle';
import { setClinicData } from '../../../features/clinic/clinicSlice';
import { useDispatch } from 'react-redux';

const ChangeClinic = props => {
  const {
    refDataCalender,
    selectData,
    selIdx,
    getClinicData,
    refData,
    refAddSession,
    refSession,
    clinicChangeItem,
  } = props;
  const dispatch = useDispatch();

  const clinicData = useMemo(() => {
    if (!getClinicData) return [];
    if (Array.isArray(getClinicData)) return getClinicData;
    if (getClinicData.clinicData && Array.isArray(getClinicData.clinicData)) {
      return getClinicData.clinicData;
    }
    return [];
  }, [getClinicData]);

  // Size the sheet to its content: header (Done) + one row per clinic + bottom safe area.
  // Capped at 60% of the screen; beyond that the list scrolls.
  const sheetHeight = useMemo(() => {
    const count = clinicData?.length || 0;
    const HEADER = 16 + 24 + 16; // paddingTop + Done row + marginBottom
    const ROW = 64 + 20; // item height + gap
    const FOOTER = 8 + 20 + 34; // list padding + container paddingBottom + home indicator
    const content = HEADER + Math.max(count, 1) * ROW + FOOTER;
    return Math.min(content, Math.round(Dimensions.get('window').height * 0.6));
  }, [clinicData?.length]);

  const renderItem = ({ item, index }) => {
    if (!item) return null;
    const name =
      item?.clinicName ||
      item?.name ||
      item?.clinic_name ||
      item?.hospitalName ||
      '';

    if (!name) return null;

    const isSelected =
      (selIdx !== undefined && selIdx !== -1 && index === selIdx) ||
      (clinicChangeItem &&
        ((item?.id && clinicChangeItem?.id && item.id === clinicChangeItem.id) ||
         (item?._id && clinicChangeItem?._id && item._id === clinicChangeItem._id)));

    return (
      <TouchableOpacity
        onPress={() => {
          selectData(index, item);
          refDataCalender?.current?.close();
          dispatch(setClinicData(item));
          if (refAddSession?.current) {
            setTimeout(() => {
              refAddSession?.current?.open();
            }, 350);
          } else if (refSession?.current) {
            setTimeout(() => {
              refSession?.current?.open();
            }, 350);
          } else if (refData?.current) {
            setTimeout(() => {
              refData?.current?.open();
            }, 350);
          }
        }}
        activeOpacity={0.8}
      >
        <View
          style={[
            styles.itemContainer,
            isSelected
              ? styles.selectedItemContainer
              : styles.unselectedItemContainer,
          ]}
        >
          <Text
            numberOfLines={4}
            style={[
              styles.itemText,
              isSelected
                ? styles.selectedItemText
                : styles.unselectedItemText,
            ]}
          >
            {name}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <RBSheet
      ref={refDataCalender}
      height={sheetHeight}
      openDuration={250}
      customStyles={{
        container: styles.sheetContainer,
      }}
    >
      <LinearGradient
        colors={['#FFFFFF', '#FFFFFF', '#F2FCF5', '#E2F7EB']}
        locations={[0, 0.45, 0.85, 1]}
        style={styles.gradientContainer}
      >
        <View style={styles.mainContainer}>
          <View style={styles.headerContainer}>
            <TouchableOpacity
              onPress={() => refDataCalender?.current?.close()}
              hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
            >
              <Text style={styles.doneText}>Done</Text>
            </TouchableOpacity>
          </View>
          {clinicData.length > 0 ? (
            <FlatList
              data={clinicData}
              contentContainerStyle={styles.listContentContainer}
              renderItem={renderItem}
              keyExtractor={(item, index) =>
                item?.id || item?._id || index.toString()
              }
              showsVerticalScrollIndicator={false}
            />
          ) : (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>No clinics available</Text>
            </View>
          )}
        </View>
      </LinearGradient>
    </RBSheet>
  );
};

export default ChangeClinic;

const styles = StyleSheet.create({
  sheetContainer: {
    borderTopLeftRadius: 36,
    borderTopRightRadius: 36,
    backgroundColor: '#FFFFFF',
    overflow: 'hidden',
  },
  gradientContainer: {
    flex: 1,
  },
  mainContainer: {
    flex: 1,
    paddingTop: 16,
    paddingHorizontal: 22,
    paddingBottom: 20,
  },
  headerContainer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    marginBottom: 16,
  },
  doneText: {
    fontWeight: '400',
    fontSize: textScale(18),
    color: '#0A84FF',
  },
  listContentContainer: {
    paddingVertical: 8,
    gap: 20,
  },
  itemContainer: {
    marginHorizontal: 4,
    paddingVertical: 20,
    paddingHorizontal: 20,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  selectedItemContainer: {
    borderWidth: 0,
    backgroundColor: '#FF7074',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.16,
    shadowRadius: 10,
    elevation: 6,
  },
  unselectedItemContainer: {
    borderWidth: 1.2,
    borderColor: '#000000',
    backgroundColor: '#FFFFFF',
  },
  itemText: {
    fontSize: textScale(17),
    textAlign: 'center',
    lineHeight: 24,
  },
  selectedItemText: {
    fontWeight: '700',
    color: '#FFFFFF',
  },
  unselectedItemText: {
    fontWeight: '400',
    color: '#000000',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    fontSize: textScale(18),
    color: '#666',
    textAlign: 'center',
  },
});





