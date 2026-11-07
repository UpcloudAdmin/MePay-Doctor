/**
 * AuthNavigator — screens accessible without authentication.
 */
import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import SignUp from '../screens/external/SignUp';
import Login from '../screens/external/Login';
import Verification from '../screens/external/Verification';
import EnterPhone from '../screens/external/EnterPhone';
import SignSuccess from '../screens/external/SignSuccess';
import DoctorWelcome from '../screens/external/DoctorWelcome';
import ClinicDetails from '../screens/external/Verification/ClinicDetails';
import Waitlist from '../screens/external/Verification/ClinicDetails/waitlist';
import YearCalendar from '../screens/external/YearCalendar';

import TabNavigator from './TabNavigator';

const Stack = createNativeStackNavigator();

const AuthNavigator = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="Login" component={Login} />
    <Stack.Screen name="SignUp" component={SignUp} />
    <Stack.Screen name="Verification" component={Verification} />
    <Stack.Screen name="EnterPhone" component={EnterPhone} />
    <Stack.Screen name="SignSuccess" component={SignSuccess} />
    <Stack.Screen name="WelcomeScreen" component={DoctorWelcome} />
    <Stack.Screen name="ClinicDetails" component={ClinicDetails} />
    <Stack.Screen name="Waitlist" component={Waitlist} />
    <Stack.Screen name="YearCalendar" component={YearCalendar} />
    <Stack.Screen name="TabNavigator" component={TabNavigator} />
  </Stack.Navigator>
);

export default AuthNavigator;
