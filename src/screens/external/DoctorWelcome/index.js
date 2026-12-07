import React from 'react';
import {
  StyleSheet,
  Text,
  View,
  Image,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import ScreenWrapper from '../../../components/ScreenWrapper';
import { appColors } from '../../../utils/appColors';
import { textScale } from '../../../utils/responsiveStyle';
import { useAppCommonDataProvider } from '../../../navigation/AppCommonDataProvider';
import { AppStorage } from '../../../utils/mmkvStorage';
import { useLocalization } from '../../../providers/LocalizationProvider';

const DoctorWelcome = ({ navigation }) => {
  const { colorScheme } = useAppCommonDataProvider();
  const { t } = useLocalization();

  const handleContinue = async () => {
    // Navigate to main app
    navigation.navigate('TabNavigator');
  };

  return (
    <ScreenWrapper
      statusBarColor={colorScheme === 'light' ? appColors?.white : appColors?.black}
    >
      <ScrollView
        contentContainerStyle={{
          flexGrow: 1,
          backgroundColor:
            colorScheme === 'light' ? appColors?.white : appColors?.black,
          paddingHorizontal: 20,
          paddingTop: 60,
        }}
      >
        {/* Doctor Profile Pictures */}
        <View style={styles.profilePicturesContainer}>
          <View style={styles.profileRow}>
            <View
              style={[styles.profileCircle, { backgroundColor: '#FFB6C1' }]}
            >
              <Text style={styles.profileInitial}>D</Text>
            </View>
            <View
              style={[styles.profileCircle, { backgroundColor: '#DDA0DD' }]}
            >
              <Text style={styles.profileInitial}>M</Text>
            </View>
            <View
              style={[styles.profileCircle, { backgroundColor: '#98FB98' }]}
            >
              <Text style={styles.profileInitial}>S</Text>
            </View>
          </View>
          <View style={styles.profileRow}>
            <View
              style={[styles.profileCircle, { backgroundColor: '#F0E68C' }]}
            >
              <Text style={styles.profileInitial}>A</Text>
            </View>
            <View
              style={[styles.profileCircle, { backgroundColor: '#FFA07A' }]}
            >
              <Text style={styles.profileInitial}>R</Text>
            </View>
          </View>
          <View style={styles.profileRow}>
            <View
              style={[styles.profileCircle, { backgroundColor: '#87CEEB' }]}
            >
              <Text style={styles.profileInitial}>K</Text>
            </View>
            <View
              style={[styles.profileCircle, { backgroundColor: '#D3D3D3' }]}
            >
              <Text style={styles.profileInitial}>L</Text>
            </View>
          </View>
        </View>

        {/* Welcome Message */}
        <View style={styles.welcomeContainer}>
          <Text
            style={[
              styles.welcomeTitle,
              {
                color: colorScheme === 'light' ? 'black' : 'white',
              },
            ]}
          >
            Hey Doc!
          </Text>
          <Text
            style={[
              styles.welcomeSubtitle,
              {
                color: colorScheme === 'light' ? 'black' : 'white',
              },
            ]}
          >
            We're glad to have you.
          </Text>

          <View style={styles.messageContainer}>
            <Text
              style={[
                styles.messageText,
                {
                  color: colorScheme === 'light' ? 'black' : 'white',
                },
              ]}
            >
              You've officially been added to our waitlist and are a priority
              for our team.
            </Text>
            <Text
              style={[
                styles.messageText,
                {
                  color: colorScheme === 'light' ? 'black' : 'white',
                },
              ]}
            >
              An onboarding agent is scheduled to visit you soon at your
              registered clinic for a seamless setup process.
            </Text>
          </View>
        </View>

        {/* Clinic Details */}
        <View style={styles.clinicDetailsContainer}>
          <Text
            style={[
              styles.clinicDetailText,
              {
                color: colorScheme === 'light' ? 'black' : 'white',
              },
            ]}
          >
            <Text style={styles.boldText}>Clinic :</Text> Million Smiles Dental
            Clinic
          </Text>
          <Text
            style={[
              styles.clinicDetailText,
              {
                color: colorScheme === 'light' ? 'black' : 'white',
              },
            ]}
          >
            <Text style={styles.boldText}>Location :</Text> The Landmark
            Building Solapur
          </Text>
        </View>

        {/* Closing Message */}
        <View style={styles.closingContainer}>
          <Text
            style={[
              styles.closingText,
              {
                color: colorScheme === 'light' ? 'black' : 'white',
              },
            ]}
          >
            We truly can't wait for you to join our platform.
          </Text>
          <Text style={styles.teamSignature}>- Team MePay Doctor</Text>
        </View>

        {/* Continue Button */}
        <TouchableOpacity
          style={styles.continueButton}
          onPress={handleContinue}
        >
          <Text style={styles.continueButtonText}>Continue</Text>
        </TouchableOpacity>
      </ScrollView>
    </ScreenWrapper>
  );
};

export default DoctorWelcome;

const styles = StyleSheet.create({
  profilePicturesContainer: {
    alignItems: 'center',
    marginBottom: 40,
  },
  profileRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 10,
  },
  profileCircle: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 8,
  },
  profileInitial: {
    fontSize: textScale(18),
    fontWeight: 'bold',
    color: 'white',
  },
  welcomeContainer: {
    alignItems: 'center',
    marginBottom: 30,
  },
  welcomeTitle: {
    fontSize: textScale(32),
    fontWeight: 'bold',
    marginBottom: 8,
  },
  welcomeSubtitle: {
    fontSize: textScale(24),
    fontWeight: 'bold',
    marginBottom: 20,
  },
  messageContainer: {
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  messageText: {
    fontSize: textScale(16),
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 12,
  },
  clinicDetailsContainer: {
    marginBottom: 30,
    paddingHorizontal: 20,
  },
  clinicDetailText: {
    fontSize: textScale(16),
    marginBottom: 8,
    lineHeight: 22,
  },
  boldText: {
    fontWeight: 'bold',
  },
  closingContainer: {
    alignItems: 'center',
    marginBottom: 40,
    paddingHorizontal: 20,
  },
  closingText: {
    fontSize: textScale(16),
    textAlign: 'center',
    marginBottom: 8,
  },
  teamSignature: {
    fontSize: textScale(16),
    color: '#8B5CF6', // Purple color
    fontWeight: '500',
  },
  continueButton: {
    backgroundColor: '#E5E7EB',
    paddingVertical: 15,
    paddingHorizontal: 30,
    borderRadius: 8,
    alignSelf: 'center',
    marginBottom: 30,
  },
  continueButtonText: {
    fontSize: textScale(16),
    fontWeight: '500',
    color: 'black',
  },
});
