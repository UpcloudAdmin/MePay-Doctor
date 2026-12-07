import {
  StyleSheet,
  Text,
  View,
  Image,
  ScrollView,
  Animated,
  TouchableOpacity,
} from 'react-native';
import React, { useEffect, useState, useRef, useCallback } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import ScreenWrapper from '../../../../components/ScreenWrapper';
import { appColors } from '../../../../utils/appColors';
import { useAppCommonDataProvider } from '../../../../navigation/AppCommonDataProvider';

import { useSelector, useDispatch } from 'react-redux';
import { getClinicProfileHit } from '../../../../features/clinic/clinicSlice';
import { textScale } from '../../../../utils/responsiveStyle';
import { AppStorage } from '../../../../utils/mmkvStorage';
const Waitlist = ({ navigation, route }) => {
  const { colorScheme } = useAppCommonDataProvider();
  const dispatch = useDispatch();
  const clinicProfileData = useSelector(state => state?.clinic?.clinicProfile?.data || []);

  const [clinicInfo, setClinicInfo] = useState({
    clinicName: route?.params?.clinicName || 'Million Smiles Dental Clinic',
    location: route?.params?.location || 'The Landmark Building Solapur',
  });

  // Animation values
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const centerFloatAnim = useRef(new Animated.Value(0)).current;
  const profileAnims = useRef(
    Array.from({ length: 7 }, () => ({
      scale: new Animated.Value(0),
      opacity: new Animated.Value(0),
      translateY: new Animated.Value(30),
      pulseScale: new Animated.Value(1),
    })),
  ).current;

  const startAnimations = useCallback(() => {
    // Center image appears first (index 6)
    Animated.sequence([
      Animated.delay(300),
      Animated.parallel([
        Animated.spring(profileAnims[6].scale, {
          toValue: 1,
          tension: 80,
          friction: 6,
          useNativeDriver: true,
        }),
        Animated.timing(profileAnims[6].opacity, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(profileAnims[6].translateY, {
          toValue: 0,
          duration: 800,
          useNativeDriver: true,
        }),
      ]),
    ]).start();

    // Surrounding images appear in sequence
    const surroundingIndices = [1, 2, 3, 4, 5, 0]; // Skip center image (index 6)
    surroundingIndices.forEach((index, sequenceIndex) => {
      Animated.sequence([
        Animated.delay(800 + sequenceIndex * 150),
        Animated.parallel([
          Animated.spring(profileAnims[index].scale, {
            toValue: 1,
            tension: 100,
            friction: 8,
            useNativeDriver: true,
          }),
          Animated.timing(profileAnims[index].opacity, {
            toValue: 1,
            duration: 600,
            useNativeDriver: true,
          }),
          Animated.timing(profileAnims[index].translateY, {
            toValue: 0,
            duration: 600,
            useNativeDriver: true,
          }),
        ]),
      ]).start();
    });

    // Welcome text fade in
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 1000,
      delay: 2000,
      useNativeDriver: true,
    }).start();

    // Clinic info slide up
    Animated.parallel([
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 800,
        delay: 2800,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 800,
        delay: 2800,
        useNativeDriver: true,
      }),
    ]).start();

    // Team signature pulse animation
    const pulseAnimation = () => {
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.05,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
      ]).start(() => {
        setTimeout(pulseAnimation, 3000);
      });
    };

    setTimeout(pulseAnimation, 4000);

    // Center image floating animation
    const floatingAnimation = () => {
      Animated.sequence([
        Animated.timing(centerFloatAnim, {
          toValue: -3,
          duration: 1500,
          useNativeDriver: true,
        }),
        Animated.timing(centerFloatAnim, {
          toValue: 0,
          duration: 1500,
          useNativeDriver: true,
        }),
      ]).start(() => {
        setTimeout(floatingAnimation, 500);
      });
    };

    setTimeout(floatingAnimation, 1500);

    // Continuous pulse animation for all profile pictures
    profileAnims.forEach((anim, index) => {
      const profilePulseAnimation = () => {
        Animated.sequence([
          Animated.timing(anim.pulseScale, {
            toValue: 1.1,
            duration: 2000,
            useNativeDriver: true,
          }),
          Animated.timing(anim.pulseScale, {
            toValue: 1,
            duration: 2000,
            useNativeDriver: true,
          }),
        ]).start(() => {
          setTimeout(profilePulseAnimation, 1000);
        });
      };

      // Start pulse animation after the profile appears
      setTimeout(profilePulseAnimation, 1000 + index * 200);
    });
  }, [
    profileAnims,
    fadeAnim,
    slideAnim,
    scaleAnim,
    pulseAnim,
    centerFloatAnim,
  ]);

  useEffect(() => {
    dispatch(getClinicProfileHit());
  }, [dispatch]);

  useEffect(() => {
    const fetchClinicInfo = async () => {
      if (route?.params?.clinicName) {
        setClinicInfo({
          clinicName: route.params.clinicName,
          location: route.params.location || route.params.clinicAddress || '',
        });
        return;
      }
      try {
        const clinic = Array.isArray(clinicProfileData) ? clinicProfileData[0] : null;
        if (clinic) {
          const name = clinic.name || clinic.clinicName || '';
          const addressObj = clinic.address;
          const loc = typeof addressObj === 'object'
            ? [addressObj.floorBuilding, addressObj.address || addressObj.landmark, addressObj.city].filter(Boolean).join(', ')
            : addressObj || clinic.location || '';
          if (name) {
            setClinicInfo(prev => ({
              clinicName: name,
              location: loc || prev.location,
            }));
          }
        }
      } catch (error) {
        console.error('Error fetching clinic info:', error);
      }
    };
    fetchClinicInfo();

    // Reset all animation values to initial state
    const resetAnimations = () => {
      fadeAnim.setValue(0);
      slideAnim.setValue(50);
      scaleAnim.setValue(0.8);
      pulseAnim.setValue(1);
      centerFloatAnim.setValue(0);

      profileAnims.forEach(anim => {
        anim.scale.setValue(0);
        anim.opacity.setValue(0);
        anim.translateY.setValue(30);
        anim.pulseScale.setValue(1);
      });
    };

    // Reset animations first
    resetAnimations();

    // Start animations after a brief delay to ensure reset is complete
    const animationTimeout = setTimeout(() => {
      startAnimations();
    }, 100);

    // Cleanup function to stop animations when component unmounts
    return () => {
      clearTimeout(animationTimeout);
      // Stop all animations
      fadeAnim.stopAnimation();
      slideAnim.stopAnimation();
      scaleAnim.stopAnimation();
      pulseAnim.stopAnimation();
      centerFloatAnim.stopAnimation();
      profileAnims.forEach(anim => {
        anim.scale.stopAnimation();
        anim.opacity.stopAnimation();
        anim.translateY.stopAnimation();
        anim.pulseScale.stopAnimation();
      });
    };
  }, [
    startAnimations,
    fadeAnim,
    slideAnim,
    scaleAnim,
    pulseAnim,
    centerFloatAnim,
    profileAnims,
  ]);

  // Restart animations every time the screen comes into focus
  useFocusEffect(
    useCallback(() => {
      // Reset all animation values to initial state
      const resetAnimations = () => {
        fadeAnim.setValue(0);
        slideAnim.setValue(50);
        scaleAnim.setValue(0.8);
        pulseAnim.setValue(1);
        centerFloatAnim.setValue(0);

        profileAnims.forEach(anim => {
          anim.scale.setValue(0);
          anim.opacity.setValue(0);
          anim.translateY.setValue(30);
          anim.pulseScale.setValue(1);
        });
      };

      // Reset animations first
      resetAnimations();

      // Start animations after a brief delay
      const animationTimeout = setTimeout(() => {
        startAnimations();
      }, 100);

      return () => {
        clearTimeout(animationTimeout);
      };
    }, [
      startAnimations,
      fadeAnim,
      slideAnim,
      scaleAnim,
      pulseAnim,
      centerFloatAnim,
      profileAnims,
    ]),
  );

  const dynamicStyles = {
    titleText: {
      ...styles.titleText,
      color: colorScheme === 'light' ? '#000' : '#fff',
    },
    subtitleText: {
      ...styles.subtitleText,
      color: colorScheme === 'light' ? '#000' : '#fff',
    },
    clinicInfoText: {
      ...styles.clinicInfoText,
      color: colorScheme === 'light' ? '#000' : '#fff',
    },
    clinicLabel: {
      ...styles.clinicLabel,
      color: colorScheme === 'light' ? '#000' : '#fff',
    },
    teamText: {
      ...styles.teamText,
      color: colorScheme === 'light' ? '#8B5CF6' : '#A78BFA',
    },
  };

  // Profile pictures arranged in proper circular formation with center image
  const profilePictures = [
    {
      id: 1,
      source: require('../../../../assests/images/profile1.png'),
      position: { left: '8%', top: '12%' }, // Top-left
    },
    {
      id: 2,
      source: require('../../../../assests/images/profile1.png'),
      position: { left: '40%', top: '4%' }, // Top-center
    },
    {
      id: 3,
      source: require('../../../../assests/images/profile1.png'),
      position: { left: '78%', top: '12%' }, // Top-right
    },
    {
      id: 4,
      source: require('../../../../assests/images/profile1.png'),
      position: { left: '78%', top: '60%' }, // Right-center
    },
    {
      id: 5,
      source: require('../../../../assests/images/profile1.png'),
      position: { left: '44%', top: '90%' }, // Bottom-center
    },
    {
      id: 6,
      source: require('../../../../assests/images/profile1.png'),
      position: { left: '8%', top: '60%' }, // Left-center
    },
    {
      id: 7,
      source: require('../../../../assests/images/profile1.png'),
      position: { left: '44%', top: '50%' }, // Center image
    },
  ];

  return (
    <ScreenWrapper
      statusBarColor={colorScheme === 'light' ? appColors?.white : appColors?.black}
    >
      <ScrollView
        contentContainerStyle={styles.scrollViewContent}
        style={[
          styles.scrollViewStyle,
          {
            backgroundColor:
              colorScheme === 'light' ? appColors?.white : appColors?.black,
          },
        ]}
      >
        {/* Profile Pictures Section */}
        <View style={styles.profilePicturesContainer}>
          {profilePictures.map((profile, index) => (
            <Animated.View
              key={profile.id}
              style={[
                styles.profileCircle,
                {
                  left: profile.position.left,
                  top: profile.position.top,
                  transform: [
                    {
                      scale: Animated.multiply(
                        profileAnims[index].scale,
                        profileAnims[index].pulseScale,
                      ),
                    },
                    {
                      translateY:
                        index === 6
                          ? Animated.add(
                              profileAnims[index].translateY,
                              centerFloatAnim,
                            )
                          : profileAnims[index].translateY,
                    },
                  ],
                  opacity: profileAnims[index].opacity,
                },
              ]}
            >
              <Image
                source={profile.source}
                style={styles.profileImage}
                resizeMode="cover"
                onError={() => {
                  console.log(`Failed to load profile image ${profile.id}`);
                }}
                defaultSource={require('../../../../assests/images/profileIcon.png')}
              />
            </Animated.View>
          ))}
        </View>

        {/* Welcome Message Section */}
        <Animated.View
          style={[
            styles.welcomeContainer,
            {
              opacity: fadeAnim,
              transform: [
                {
                  translateY: fadeAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [20, 0],
                  }),
                },
              ],
            },
          ]}
        >
          <Text style={dynamicStyles.titleText}>Hey Doc!</Text>
          <Text style={[dynamicStyles.titleText, styles.gladText]}>
            We're glad to have you.
          </Text>

          <View style={styles.messageContainer}>
            <Text style={dynamicStyles.subtitleText}>
              You've officially been added to our waitlist and are a priority
              for our team.
            </Text>
            <Text style={dynamicStyles.subtitleText}>
              An onboarding agent is scheduled to visit you soon at your
              registered clinic for a seamless setup process.
            </Text>
          </View>
        </Animated.View>

        {/* Clinic Information Section */}
        <Animated.View
          style={[
            styles.clinicInfoContainer,
            {
              opacity: slideAnim.interpolate({
                inputRange: [0, 50],
                outputRange: [1, 0],
              }),
              transform: [{ translateY: slideAnim }, { scale: scaleAnim }],
            },
          ]}
        >
          <View style={styles.clinicInfoRow}>
            <Text style={dynamicStyles.clinicLabel}>Clinic :</Text>
            <Text style={dynamicStyles.clinicInfoText}>
              {clinicInfo.clinicName}
            </Text>
          </View>
          <View style={styles.clinicInfoRow}>
            <Text style={dynamicStyles.clinicLabel}>Location :</Text>
            <Text style={dynamicStyles.clinicInfoText}>
              {clinicInfo.location}
            </Text>
          </View>
        </Animated.View>

        {/* Closing Message */}
        <Animated.View
          style={[
            styles.closingContainer,
            {
              opacity: fadeAnim,
              transform: [{ scale: pulseAnim }],
            },
          ]}
        >
          <Text style={dynamicStyles.subtitleText}>
            We truly can't wait for you to join our platform.
          </Text>
          <Animated.Text
            style={[
              dynamicStyles.teamText,
              {
                transform: [{ scale: pulseAnim }],
              },
            ]}
          >
            - Team MePay Doctor
          </Animated.Text>

          {/* Back Button */}
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.navigate('Login')}
            activeOpacity={0.7}
          >
            <Text style={styles.backButtonText}>← Back to Clinic Details</Text>
          </TouchableOpacity>
        </Animated.View>
      </ScrollView>
    </ScreenWrapper>
  );
};

export default Waitlist;

const styles = StyleSheet.create({
  scrollViewContent: {
    paddingBottom: 40,
    paddingHorizontal: 20,
  },
  scrollViewStyle: {
    flex: 1,
  },
  profilePicturesContainer: {
    height: 250,
    position: 'relative',
    marginTop: 20,
    marginBottom: 30,
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
  },
  profileCircle: {
    position: 'absolute',
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#f8f9fa',
    overflow: 'hidden',
    borderWidth: 3,
    borderColor: '#fff',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 8,
  },
  profileImage: {
    width: '100%',
    height: '100%',
  },
  welcomeContainer: {
    alignItems: 'center',
    marginTop: 20,
    paddingHorizontal: 20,
  },
  titleText: {
    fontSize: textScale(36),
    fontWeight: 'bold',
    textAlign: 'center',
    color: '#000',
  },
  gladText: {
    fontSize: textScale(28),
    fontWeight: 'bold',
    marginTop: 4,
    color: '#000',
  },
  subtitleText: {
    fontSize: textScale(15),
    fontWeight: '400',
    textAlign: 'center',
    lineHeight: 22,
    marginTop: 12,
    color: '#000',
  },
  messageContainer: {
    marginTop: 16,
    alignItems: 'center',
  },
  clinicInfoContainer: {
    marginTop: 30,
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  clinicInfoRow: {
    flexDirection: 'row',
    marginBottom: 8,
    alignItems: 'flex-start',
    justifyContent: 'center',
    width: '100%',
  },
  clinicLabel: {
    fontSize: textScale(15),
    fontWeight: 'bold',
    marginRight: 8,
    color: '#000',
  },
  clinicInfoText: {
    fontSize: textScale(15),
    fontWeight: '400',
    flex: 1,
    lineHeight: 20,
    color: '#000',
  },
  closingContainer: {
    alignItems: 'center',
    marginTop: 30,
    paddingHorizontal: 20,
  },
  teamText: {
    fontSize: textScale(15),
    fontWeight: '400',
    marginTop: 6,
    color: '#8B5CF6',
  },
  backButton: {
    marginTop: 30,
    paddingVertical: 12,
    paddingHorizontal: 24,
    backgroundColor: '#8B5CF6',
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#8B5CF6',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  backButtonText: {
    color: 'white',
    fontSize: textScale(16),
    fontWeight: '600',
  },
});
