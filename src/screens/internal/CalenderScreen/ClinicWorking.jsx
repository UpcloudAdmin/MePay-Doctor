import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ScrollView,
  Alert,
} from 'react-native';
import React from 'react';
import RBSheet from 'react-native-raw-bottom-sheet';
import { textScale } from '../../../utils/responsiveStyle';
import SessionModal from '../WorkingHoura/SessionModal';
import moment from 'moment';
import { useDispatch } from 'react-redux';
import { clinicWorking } from '../../../features/clinic/clinicSlice';

const ClinicWorking = props => {
  const {
    refData,
    setSessionType,
    refDataEmergency,
    setVisible,
    setWorkHours,
    workHours,
    visible,
    sessionType,
    isFullDay,
    setIsFullDay,
    refDataCalender,
    clinicChangeItem,
    onToggle,
  } = props;
  const dispatch = useDispatch();
  const onUpdate = () => {
    if (isFullDay) {
      if (!workHours.session1?.end || !workHours.session2?.end) {
        Alert.alert('Select both sessions');
        return;
      }
    }

    console.log('workHours');

    let data = {
      clinicId: '666092421b342287f3567df9',
      dayType: 'Holiday',
      date: '2024-08-29',
      session: {
        session1: {
          startTime: `${moment(workHours.session1?.start).format('HH:mm')}:00`,
          endTime: `${moment(workHours.session1?.end).format('HH:mm')}:00`,
        },
        session2: {
          startTime: `${moment(workHours.session2?.start).format('HH:mm')}:00`,
          endTime: `${moment(workHours.session2?.end).format('HH:mm')}:00`,
        },
      },
    };
    let body = {
      data,
      refData: refData,
    };

    dispatch(clinicWorking(body));
  };
  return (
    <RBSheet
      ref={refData}
      height={410}
      openDuration={250}
      customStyles={styles.sheetContainer}
    >
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.cancelText}>Cancel</Text>

          <TouchableOpacity
            onPress={() => {
              // refData.current.close();
              setTimeout(() => {
                refDataEmergency.current.open();
              }, 1000);
            }}
          >
            <Text style={styles.emergencyText}>Emergency</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.contentContainer}>
          <View style={styles.clinicInfoContainer}>
            <TouchableOpacity
              activeOpacity={0.7}
              style={{
                justifyContent: 'center',
                alignItems: 'center',
              }}
              onPress={() => {
                refData?.current.close();
                setTimeout(() => {
                  refDataCalender.current.open();
                }, 500);
              }}
            >
              <Text style={styles.clinicText}>
                {clinicChangeItem?.clinicName}
              </Text>
            </TouchableOpacity>
          </View>
          <View style={styles.sessionContainer}>
            <SessionModal
              isVisible={visible}
              setVisible={() => setVisible(false)}
              customCalendar={true}
              setTime={session => {
                setWorkHours(prev => ({
                  ...prev,
                  [sessionType]: session,
                }));
                setVisible(false);
              }}
            />
            <ScrollView style={styles.scrollView}>
              <View style={styles.sessionWrapper}>
                <TouchableOpacity
                  activeOpacity={0.7}
                  onPress={() => setIsFullDay(!isFullDay)}
                  style={[
                    styles.fullDayContainer,
                    {
                      backgroundColor: isFullDay ? '#78B0ED' : '#C0C0C0',
                    },
                  ]}
                >
                  <Text style={styles.fullDayText}>Full Day</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => {
                    setVisible(true);
                    setSessionType('session1');
                  }}
                  style={[
                    styles.sessionButton,
                    {
                      backgroundColor: workHours.session1?.start
                        ? '#78B0ED'
                        : '#C0C0C0',
                    },
                  ]}
                >
                  <Text style={styles.sessionText}>Session 1</Text>
                  <View style={styles.timeContainer}>
                    <View style={styles.timeWrapper}>
                      <Text style={styles.timeLabel}>From</Text>
                      <Text style={styles.timeText}>
                        {workHours.session1?.start
                          ? moment(workHours.session1?.start).format('hh:mm A')
                          : '09:00 PM'}
                      </Text>
                    </View>
                    <View style={styles.timeWrapper}>
                      <Text style={styles.timeLabel}>Till</Text>
                      <Text style={styles.timeText}>
                        {workHours.session1?.end
                          ? moment(workHours.session1?.end).format('hh:mm A')
                          : '09:00 PM'}
                      </Text>
                    </View>
                  </View>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => {
                    setVisible(true);
                    setSessionType('session2');
                  }}
                  style={[
                    styles.sessionButton,
                    {
                      backgroundColor: workHours.session2?.start
                        ? '#78B0ED'
                        : '#C0C0C0',
                    },
                  ]}
                >
                  <Text style={styles.sessionText}>Session 2</Text>
                  <View style={styles.timeContainer}>
                    <View style={styles.timeWrapper}>
                      <Text style={styles.timeLabel}>From</Text>
                      <Text style={styles.timeText}>
                        {workHours.session2?.start
                          ? moment(workHours.session2?.start).format('hh:mm A')
                          : '09:00 PM'}
                      </Text>
                    </View>
                    <View style={styles.timeWrapper}>
                      <Text style={styles.timeLabel}>Till</Text>
                      <Text style={styles.timeText}>
                        {workHours.session2?.end
                          ? moment(workHours.session2?.end).format('hh:mm A')
                          : '09:00 PM'}
                      </Text>
                    </View>
                  </View>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
          <TouchableOpacity
            onPress={onUpdate}
            style={[
              styles.declareDayContainer,
              {
                backgroundColor:
                  workHours.session2?.start && workHours.session1?.start
                    ? '#78B0ED'
                    : '#C0C0C0',
              },
            ]}
          >
            <Text style={styles.declareDayText}>Declare Working Day</Text>
          </TouchableOpacity>
        </View>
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
    },
  },
  container: {
    marginTop: 20,
  },
  header: {
    justifyContent: 'space-between',
    flexDirection: 'row',
    marginHorizontal: 10,
  },
  cancelText: {
    color: 'red',
    fontSize: textScale(17),
    fontWeight: '400',
  },
  emergencyText: {
    color: '#1F7E9E',
    fontSize: textScale(20),
  },
  contentContainer: {
    justifyContent: 'space-between',
    height: 250,
    marginTop: 20,
  },
  clinicInfoContainer: {
    borderWidth: 0.3,
    marginHorizontal: 20,
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 5,
    borderRadius: 10,
    borderColor: '#7B7E7A',
    marginBottom: 20,
    width: 325,
    height: 50,
  },
  clinicText: {
    alignSelf: 'center',
    fontSize: textScale(15),
    color: '#6075BD',
    textAlign: 'center',
    fontWeight: '500',
    width: 300,
  },
  sessionContainer: {
    marginBottom: 20,
  },
  scrollView: {
    marginBottom: -20,
  },
  sessionWrapper: {
    alignSelf: 'center',
    flex: 1,
  },
  fullDayContainer: {
    height: 52,
    width: 325,
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
    backgroundColor: '#C4C4C4',
    marginBottom: 10,
  },
  fullDayText: {
    fontSize: textScale(20),
    color: 'white',
  },
  sessionButton: {
    height: 52,
    width: 325,
    alignSelf: 'center',
    alignItems: 'center',
    borderRadius: 10,
    marginBottom: 10,
    flexDirection: 'row',
  },
  sessionText: {
    fontSize: textScale(15),
    fontWeight: '600',
    color: 'white',
    width: 100,
    marginLeft: 10,
  },
  timeContainer: {
    justifyContent: 'space-between',
    flexDirection: 'row',
    width: 180,
  },
  timeWrapper: {
    flexDirection: 'column',
  },
  timeLabel: {
    fontSize: textScale(18),
    color: '#454545',
    textAlign: 'center',
  },
  timeText: {
    fontSize: textScale(15),
    fontWeight: '600',
    color: 'white',
    textAlign: 'center',
  },
  declareDayContainer: {
    height: 57,
    width: 325,
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
    backgroundColor: '#C0C0C0',
  },
  declareDayText: {
    fontSize: textScale(21),
    fontWeight: '700',
    color: 'white',
  },
});
