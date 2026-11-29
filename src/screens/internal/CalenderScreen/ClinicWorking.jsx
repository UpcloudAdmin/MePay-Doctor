import React, { useState, useEffect, useMemo } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import RBSheet from 'react-native-raw-bottom-sheet';
import { textScale } from '../../../utils/responsiveStyle';
import SessionModal from '../WorkingHoura/SessionModal';
import moment from 'moment';
import { useDispatch, useSelector } from 'react-redux';
import { clinicWorking } from '../../../features/clinic/clinicSlice';
import { getApiMethod } from '../../../utils/commonFunction';
import { AppStorage } from '../../../utils/mmkvStorage';

const formatTimeToHHmmss = (timeVal) => {
  if (!timeVal) return null;
  if (timeVal instanceof Date) {
    return moment(timeVal).format('HH:mm:ss');
  }
  if (typeof timeVal === 'string') {
    const trimmed = timeVal.trim();
    if (/^\d{2}:\d{2}:\d{2}$/.test(trimmed)) {
      return trimmed;
    }
    const m = moment(trimmed, [
      'hh:mm A',
      'HH:mm:ss',
      'HH:mm',
      'h:mm A',
      'H:mm:ss',
      'h:mm:ss',
    ]);
    if (m.isValid()) {
      return m.format('HH:mm:ss');
    }
  }
  return null;
};

const formatTimeForDisplay = (timeVal, defaultVal = '09:00 AM') => {
  if (!timeVal) return defaultVal;
  if (timeVal instanceof Date) {
    return moment(timeVal).format('hh:mm A');
  }
  if (typeof timeVal === 'string') {
    const trimmed = timeVal.trim();
    const m = moment(trimmed, [
      'hh:mm A',
      'HH:mm:ss',
      'HH:mm',
      'h:mm A',
      'H:mm:ss',
      'h:mm:ss',
    ]);
    if (m.isValid()) {
      return m.format('hh:mm A');
    }
    return trimmed;
  }
  return defaultVal;
};

const ClinicWorking = (props) => {
  const {
    refData,
    refDataEmergency,
    refDataCalender,
    clinicChangeItem,
    selectedDate,
    onSuccess,
    onDeclareEmergency,
  } = props;

  const dispatch = useDispatch();
  const clinicProfileState = useSelector(
    (state) => state?.clinic?.clinicProfile || state?.getClinicProfile || {}
  );
  const clinicProfileData = clinicProfileState?.data;

  // Local state
  const [workHours, setWorkHours] = useState({});
  const [selectedSessions, setSelectedSessions] = useState({});
  const [isFullDay, setIsFullDay] = useState(true);
  const [loadingHours, setLoadingHours] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingSessionKey, setEditingSessionKey] = useState('session1');

  // Load sessions whenever selectedDate or clinicChangeItem changes
  useEffect(() => {
    let isCancelled = false;

    const loadHours = async () => {
      const activeClinicId =
        clinicChangeItem?.id ||
        clinicChangeItem?._id ||
        (await AppStorage.getSelectedClinicId());
      const dateStr = selectedDate || moment().format('YYYY-MM-DD');

      if (!activeClinicId) return;

      setLoadingHours(true);
      try {
        let loaded = {};

        // 1. Try to fetch working hours from API for this date
        try {
          const res = await getApiMethod(
            `/doctor/get-working-hours?clinicId=${activeClinicId}&date=${dateStr}`,
            { showGlobalLoader: false }
          );

          if (res && (res.status === 'success' || res.data)) {
            const data = res.data;
            if (Array.isArray(data) && data.length > 0) {
              data.slice(0, 3).forEach((sData, idx) => {
                const sKey = `session${idx + 1}`;
                const keys = Object.keys(sData);
                if (keys.length > 0) {
                  loaded[sKey] = sData[keys[0]];
                } else if (sData.start || sData.startTime) {
                  loaded[sKey] = sData;
                }
              });
            } else if (typeof data === 'object' && data !== null) {
              const dayLower = moment(dateStr, 'YYYY-MM-DD')
                .format('dddd')
                .toLowerCase();
              const dayHours = data.workingHours
                ? data.workingHours[dayLower]
                : data[dayLower] || data;
              if (dayHours && typeof dayHours === 'object') {
                if (dayHours.session1 && (dayHours.session1.start || dayHours.session1.startTime)) {
                  loaded.session1 = dayHours.session1;
                }
                if (dayHours.session2 && (dayHours.session2.start || dayHours.session2.startTime)) {
                  loaded.session2 = dayHours.session2;
                }
                if (dayHours.session3 && (dayHours.session3.start || dayHours.session3.startTime)) {
                  loaded.session3 = dayHours.session3;
                }
              }
            }
          }
        } catch (apiErr) {
          console.log('Error fetching get-working-hours for holiday:', apiErr?.message);
        }

        // 2. Fallback to clinicProfile from Redux
        if (!loaded.session1 && !loaded.session2 && !loaded.session3) {
          const targetClinic = Array.isArray(clinicProfileData)
            ? clinicProfileData.find(
                (c) =>
                  (c.id && c.id === activeClinicId) ||
                  (c._id && c._id === activeClinicId)
              ) || clinicProfileData[0]
            : clinicProfileData;

          const dayLower = moment(dateStr, 'YYYY-MM-DD')
            .format('dddd')
            .toLowerCase();
          const profHours = targetClinic?.workingHours?.[dayLower];
          if (profHours && typeof profHours === 'object') {
            if (profHours.session1 && (profHours.session1.start || profHours.session1.startTime)) {
              loaded.session1 = profHours.session1;
            }
            if (profHours.session2 && (profHours.session2.start || profHours.session2.startTime)) {
              loaded.session2 = profHours.session2;
            }
            if (profHours.session3 && (profHours.session3.start || profHours.session3.startTime)) {
              loaded.session3 = profHours.session3;
            }
          }
        }

        // 3. Fallback defaults if still no sessions
        if (!loaded.session1 && !loaded.session2 && !loaded.session3) {
          loaded = {
            session1: { start: '11:00:00', end: '13:00:00' },
            session2: { start: '15:00:00', end: '18:00:00' },
            session3: { start: '19:00:00', end: '21:00:00' },
          };
        }

        if (!isCancelled) {
          setWorkHours(loaded);
          // By default, select all available sessions (Full Day)
          const allSel = {};
          if (loaded.session1) allSel.session1 = true;
          if (loaded.session2) allSel.session2 = true;
          if (loaded.session3) allSel.session3 = true;
          setSelectedSessions(allSel);
          setIsFullDay(true);
        }
      } catch (e) {
        console.log('Error loading sessions:', e);
      } finally {
        if (!isCancelled) setLoadingHours(false);
      }
    };

    loadHours();
    return () => {
      isCancelled = true;
    };
  }, [selectedDate, clinicChangeItem, clinicProfileData]);

  // Available sessions in workHours
  const availableSessionKeys = useMemo(() => {
    return ['session1', 'session2', 'session3'].filter((k) => !!workHours[k]);
  }, [workHours]);

  // Toggle Full Day
  const handleToggleFullDay = () => {
    if (isFullDay) {
      setIsFullDay(false);
      setSelectedSessions({});
    } else {
      setIsFullDay(true);
      const allSel = {};
      availableSessionKeys.forEach((k) => {
        allSel[k] = true;
      });
      setSelectedSessions(allSel);
    }
  };

  // Toggle individual session
  const handleToggleSession = (sKey) => {
    setSelectedSessions((prev) => {
      const next = { ...prev, [sKey]: !prev[sKey] };
      const allActive =
        availableSessionKeys.length > 0 &&
        availableSessionKeys.every((k) => !!next[k]);
      setIsFullDay(allActive);
      return next;
    });
  };

  // Open modal to edit session time
  const handleEditTime = (sKey) => {
    setEditingSessionKey(sKey);
    setModalVisible(true);
  };

  // Add another session if fewer than 3
  const handleAddExtraSession = () => {
    if (!workHours.session2) {
      setWorkHours((prev) => ({
        ...prev,
        session2: { start: '15:00:00', end: '18:00:00' },
      }));
      setSelectedSessions((prev) => ({ ...prev, session2: true }));
    } else if (!workHours.session3) {
      setWorkHours((prev) => ({
        ...prev,
        session3: { start: '19:00:00', end: '21:00:00' },
      }));
      setSelectedSessions((prev) => ({ ...prev, session3: true }));
    }
  };

  const clinicHolidaysList = useMemo(() => {
    const raw = clinicChangeItem?.holidays || clinicProfileData?.holidays;
    if (Array.isArray(raw)) {
      return raw.map((d) => String(d).trim().toLowerCase());
    }
    if (typeof raw === 'string') {
      return raw.split(',').map((d) => d.trim().toLowerCase());
    }
    return ['thursday', 'saturday'];
  }, [clinicChangeItem?.holidays, clinicProfileData?.holidays]);

  const formattedDate = selectedDate || moment().format('YYYY-MM-DD');
  const dayOfWeek = moment(formattedDate, 'YYYY-MM-DD').format('dddd');
  const isAlreadyClosed =
    dayOfWeek === 'Thursday' ||
    dayOfWeek === 'Saturday' ||
    clinicHolidaysList.includes(dayOfWeek.toLowerCase());

  const isPastDate = useMemo(() => {
    return moment(formattedDate, 'YYYY-MM-DD')
      .startOf('day')
      .isBefore(moment().startOf('day'));
  }, [formattedDate]);

  // Check if at least one session is selected
  const hasSelectedSession = useMemo(() => {
    return (
      (selectedSessions.session1 && !!workHours.session1) ||
      (selectedSessions.session2 && !!workHours.session2) ||
      (selectedSessions.session3 && !!workHours.session3)
    );
  }, [selectedSessions, workHours]);

  // Submit holiday to /doctor/clinic-working-days
  const onUpdate = async () => {
    if (isAlreadyClosed) {
      Alert.alert(
        'Clinic Already Closed',
        `Clinic is already closed on ${dayOfWeek}. You cannot declare a holiday on an off day.`
      );
      return;
    }

    if (isPastDate) {
      Alert.alert(
        'Notice',
        'Cannot declare holiday on past dates.'
      );
      return;
    }

    const s1Selected = !!selectedSessions.session1 && !!workHours.session1;
    const s2Selected = !!selectedSessions.session2 && !!workHours.session2;
    const s3Selected = !!selectedSessions.session3 && !!workHours.session3;

    if (!s1Selected && !s2Selected && !s3Selected) {
      Alert.alert(
        'Selection Error',
        'Please select at least one session or Full Day to declare a holiday.'
      );
      return;
    }

    const activeClinicId =
      clinicChangeItem?.id ||
      clinicChangeItem?._id ||
      (await AppStorage.getSelectedClinicId());

    if (!activeClinicId) {
      Alert.alert('Error', 'Please select a clinic first.');
      return;
    }

    const s1 = s1Selected
      ? {
          startTime:
            formatTimeToHHmmss(
              workHours.session1?.start || workHours.session1?.startTime
            ) || '11:00:00',
          endTime:
            formatTimeToHHmmss(
              workHours.session1?.end || workHours.session1?.endTime
            ) || '13:00:00',
        }
      : null;

    const s2 = s2Selected
      ? {
          startTime:
            formatTimeToHHmmss(
              workHours.session2?.start || workHours.session2?.startTime
            ) || '15:00:00',
          endTime:
            formatTimeToHHmmss(
              workHours.session2?.end || workHours.session2?.endTime
            ) || '18:00:00',
        }
      : null;

    const s3 = s3Selected
      ? {
          startTime:
            formatTimeToHHmmss(
              workHours.session3?.start || workHours.session3?.startTime
            ) || '19:00:00',
          endTime:
            formatTimeToHHmmss(
              workHours.session3?.end || workHours.session3?.endTime
            ) || '21:00:00',
        }
      : null;

    const payload = {
      clinicId: activeClinicId,
      dayType: 'Holiday',
      date: formattedDate,
      session: {
        session1: s1,
        session2: s2,
        session3: s3,
      },
    };

    console.log(
      '🌐 Submitting /doctor/clinic-working-days payload:',
      JSON.stringify(payload, null, 2)
    );

    setSubmitting(true);
    try {
      const res = await dispatch(
        clinicWorking({ data: payload, refData })
      ).unwrap();
      console.log('🌐 /doctor/clinic-working-days response:', res);
      onSuccess && onSuccess();
    } catch (err) {
      console.log('Notice declaring holiday:', err);
      const errorMsg =
        typeof err === 'string'
          ? err
          : err?.message || 'Clinic is already closed on this day';
      Alert.alert('Notice', errorMsg);
    } finally {
      setSubmitting(false);
    }
  };

  const formattedDateTitle = selectedDate
    ? moment(selectedDate, 'YYYY-MM-DD').format('dddd, DD MMMM YYYY')
    : moment().format('dddd, DD MMMM YYYY');

  const isToday = useMemo(() => {
    const d = selectedDate || moment().format('YYYY-MM-DD');
    return moment(d, 'YYYY-MM-DD').isSame(moment(), 'day');
  }, [selectedDate]);

  const handleEmergencyPress = () => {
    Alert.alert(
      'Declare Emergency',
      'All appointments for this day will be cancelled and will not reschedule. Are you sure you want to declare an emergency?',
      [
        {
          text: 'No',
          style: 'cancel',
        },
        {
          text: 'Yes',
          onPress: () => {
            refData?.current?.close();
            if (onDeclareEmergency) {
              onDeclareEmergency();
            }
          },
        },
      ]
    );
  };

  const windowHeight = Dimensions.get('window').height;
  const sheetHeight = Math.min(520, windowHeight * 0.82);

  return (
    <RBSheet
      ref={refData}
      height={sheetHeight}
      openDuration={250}
      customStyles={styles.sheetContainer}
    >
      <View style={styles.container}>
        {/* Header: Cancel & Emergency (Emergency ONLY on current day) */}
        <View style={styles.header}>
          <TouchableOpacity
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            onPress={() => refData?.current?.close()}
          >
            <Text style={styles.cancelText}>Cancel</Text>
          </TouchableOpacity>

          {isToday ? (
            <TouchableOpacity
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              onPress={handleEmergencyPress}
            >
              <Text style={styles.emergencyText}>Emergency</Text>
            </TouchableOpacity>
          ) : (
            <View style={{ width: 60 }} />
          )}
        </View>

        <View style={styles.contentContainer}>
          {/* Clinic Name Selector Card */}
          <View style={styles.clinicInfoContainer}>
            <TouchableOpacity
              activeOpacity={0.7}
              style={{
                justifyContent: 'center',
                alignItems: 'center',
                width: '100%',
              }}
              onPress={() => {
                refData?.current?.close();
                setTimeout(() => {
                  refDataCalender?.current?.open();
                }, 350);
              }}
            >
              <Text numberOfLines={1} style={styles.clinicText}>
                {clinicChangeItem?.clinicName ||
                  clinicChangeItem?.name ||
                  clinicChangeItem?.clinic_name ||
                  'Select Clinic'}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Date Label */}
          <Text style={styles.dateLabel}>{formattedDateTitle}</Text>

          {isAlreadyClosed && (
            <View style={styles.closedWarningBanner}>
              <Text style={styles.closedWarningText}>
                {`⚠️ Clinic is already closed on ${dayOfWeek}.`}
              </Text>
            </View>
          )}

          {/* Session List */}
          <View style={styles.sessionContainer}>
            {loadingHours ? (
              <View style={{ paddingVertical: 20, alignItems: 'center' }}>
                <ActivityIndicator size="small" color="#78B0ED" />
                <Text style={{ marginTop: 8, color: '#7B7E7A', fontSize: 13 }}>
                  Loading session times...
                </Text>
              </View>
            ) : (
              <ScrollView
                style={styles.scrollView}
                contentContainerStyle={{ paddingBottom: 10 }}
                showsVerticalScrollIndicator={false}
              >
                <View style={styles.sessionWrapper}>
                  {/* Full Day Button */}
                  <TouchableOpacity
                    activeOpacity={0.7}
                    onPress={handleToggleFullDay}
                    style={[
                      styles.fullDayContainer,
                      {
                        backgroundColor: isFullDay ? '#78B0ED' : '#C0C0C0',
                      },
                    ]}
                  >
                    <Text style={styles.fullDayText}>Full Day</Text>
                  </TouchableOpacity>

                  {/* Individual Sessions */}
                  {availableSessionKeys.map((sKey, idx) => {
                    const isSelected = !!selectedSessions[sKey];
                    const sData = workHours[sKey] || {};
                    const startTimeStr = formatTimeForDisplay(
                      sData.start || sData.startTime,
                      '11:00 AM'
                    );
                    const endTimeStr = formatTimeForDisplay(
                      sData.end || sData.endTime,
                      '01:00 PM'
                    );
                    const sNumber = idx + 1;

                    return (
                      <View
                        key={sKey}
                        style={[
                          styles.sessionButton,
                          {
                            backgroundColor: isSelected ? '#78B0ED' : '#C0C0C0',
                          },
                        ]}
                      >
                        <TouchableOpacity
                          activeOpacity={0.7}
                          onPress={() => handleToggleSession(sKey)}
                          style={styles.sessionLeftTouchable}
                        >
                          <Text style={styles.sessionText}>
                            {`Session ${sNumber}`}
                          </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                          activeOpacity={0.7}
                          onPress={() => handleEditTime(sKey)}
                          style={styles.timeContainer}
                        >
                          <View style={styles.timeWrapper}>
                            <Text style={styles.timeLabel}>From</Text>
                            <Text style={styles.timeText}>{startTimeStr}</Text>
                          </View>
                          <View style={styles.timeWrapper}>
                            <Text style={styles.timeLabel}>Till</Text>
                            <Text style={styles.timeText}>{endTimeStr}</Text>
                          </View>
                        </TouchableOpacity>
                      </View>
                    );
                  })}

                  {/* Add Session button if fewer than 3 */}
                  {availableSessionKeys.length < 3 && (
                    <TouchableOpacity
                      activeOpacity={0.7}
                      onPress={handleAddExtraSession}
                      style={styles.addSessionButton}
                    >
                      <Text style={styles.addSessionText}>
                        {`+ Add Session ${availableSessionKeys.length + 1}`}
                      </Text>
                    </TouchableOpacity>
                  )}
                </View>
              </ScrollView>
            )}
          </View>

          {/* Declare Holiday Submit Button */}
          <TouchableOpacity
            onPress={onUpdate}
            disabled={
              isAlreadyClosed || isPastDate || !hasSelectedSession || submitting
            }
            activeOpacity={
              !isAlreadyClosed &&
              !isPastDate &&
              hasSelectedSession &&
              !submitting
                ? 0.8
                : 1
            }
            style={[
              styles.declareDayContainer,
              {
                backgroundColor:
                  !isAlreadyClosed &&
                  !isPastDate &&
                  hasSelectedSession &&
                  !submitting
                    ? '#65D24A'
                    : '#C0C0C0',
              },
            ]}
          >
            {submitting ? (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <ActivityIndicator size="small" color="#FFFFFF" />
                <Text style={styles.declareDayText}>Declaring Holiday...</Text>
              </View>
            ) : (
              <Text style={styles.declareDayText}>
                {isAlreadyClosed
                  ? 'Clinic is Already Closed'
                  : isPastDate
                  ? 'Past Date'
                  : 'Declare Holiday'}
              </Text>
            )}
          </TouchableOpacity>
        </View>

        {/* Modal to edit session times */}
        <SessionModal
          isVisible={modalVisible}
          setVisible={() => setModalVisible(false)}
          customCalendar={true}
          sessionNumber={
            editingSessionKey === 'session1'
              ? 1
              : editingSessionKey === 'session2'
              ? 2
              : 3
          }
          initialSession={
            workHours[editingSessionKey]
              ? {
                  start:
                    workHours[editingSessionKey].start ||
                    workHours[editingSessionKey].startTime,
                  end:
                    workHours[editingSessionKey].end ||
                    workHours[editingSessionKey].endTime,
                }
              : null
          }
          setTime={(session) => {
            setWorkHours((prev) => ({
              ...prev,
              [editingSessionKey]: {
                start: session.start,
                end: session.end,
              },
            }));
            setSelectedSessions((prev) => ({
              ...prev,
              [editingSessionKey]: true,
            }));
            setModalVisible(false);
          }}
        />
      </View>
    </RBSheet>
  );
};

export default ClinicWorking;

const styles = StyleSheet.create({
  sheetContainer: {
    container: {
      borderTopLeftRadius: 30,
      borderTopRightRadius: 30,
      backgroundColor: 'white',
      paddingHorizontal: 15,
      paddingTop: 15,
      paddingBottom: 20,
    },
  },
  container: {
    flex: 1,
  },
  header: {
    justifyContent: 'space-between',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingBottom: 10,
  },
  cancelText: {
    color: '#FF3735',
    fontSize: textScale(17),
    fontWeight: '500',
  },
  emergencyText: {
    color: '#D10000',
    fontSize: textScale(17),
    fontWeight: '700',
  },
  contentContainer: {
    flex: 1,
    justifyContent: 'space-between',
  },
  clinicInfoContainer: {
    borderWidth: 0.5,
    marginHorizontal: 10,
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 12,
    borderColor: '#7B7E7A',
    width: 325,
    height: 48,
  },
  clinicText: {
    alignSelf: 'center',
    fontSize: textScale(15),
    color: '#6075BD',
    textAlign: 'center',
    fontWeight: '600',
    width: 300,
  },
  dateLabel: {
    textAlign: 'center',
    color: '#4B5563',
    fontSize: textScale(13),
    fontWeight: '500',
    marginVertical: 6,
  },
  closedWarningBanner: {
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginHorizontal: 15,
    marginBottom: 6,
    alignItems: 'center',
  },
  closedWarningText: {
    color: '#DC2626',
    fontSize: textScale(13),
    fontWeight: '500',
    textAlign: 'center',
  },
  sessionContainer: {
    flex: 1,
    maxHeight: 250,
  },
  scrollView: {
    flex: 1,
  },
  sessionWrapper: {
    alignSelf: 'center',
    width: 325,
  },
  fullDayContainer: {
    height: 50,
    width: 325,
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
    backgroundColor: '#C4C4C4',
    marginBottom: 10,
  },
  fullDayText: {
    fontSize: textScale(19),
    color: 'white',
    fontWeight: '600',
  },
  sessionButton: {
    height: 52,
    width: 325,
    alignSelf: 'center',
    alignItems: 'center',
    borderRadius: 10,
    marginBottom: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
  },
  sessionLeftTouchable: {
    flex: 1,
    justifyContent: 'center',
    height: '100%',
  },
  sessionText: {
    fontSize: textScale(16),
    fontWeight: '600',
    color: 'white',
  },
  timeContainer: {
    justifyContent: 'space-between',
    flexDirection: 'row',
    width: 170,
  },
  timeWrapper: {
    flexDirection: 'column',
    alignItems: 'center',
  },
  timeLabel: {
    fontSize: textScale(12),
    color: '#F0F0F0',
    textAlign: 'center',
  },
  timeText: {
    fontSize: textScale(14),
    fontWeight: '700',
    color: 'white',
    textAlign: 'center',
  },
  addSessionButton: {
    height: 42,
    width: 325,
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#78B0ED',
    borderStyle: 'dashed',
    marginBottom: 10,
  },
  addSessionText: {
    fontSize: textScale(14),
    fontWeight: '600',
    color: '#0074DF',
  },
  declareDayContainer: {
    height: 55,
    width: 325,
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
    backgroundColor: '#C0C0C0',
    marginTop: 8,
    marginBottom: 5,
  },
  declareDayText: {
    fontSize: textScale(20),
    fontWeight: '700',
    color: 'white',
  },
});
