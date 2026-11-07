/**
 * AppNavigator — screens accessible after authentication.
 */
import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import TabNavigator from './TabNavigator';
import PersonalProfile from '../screens/internal/PersonalProfile';
import SelectYear from '../screens/internal/PersonalProfile/SelectYear';
import SelectCollege from '../screens/internal/PersonalProfile/SelectCollege';
import SelectSpecial from '../screens/internal/PersonalProfile/SelectSpecial';
import SelectDegree from '../screens/internal/PersonalProfile/selectDegree';
import SelectStream from '../screens/internal/PersonalProfile/SelectStream';
import MembershipSelect from '../screens/internal/PersonalProfile/MemberShipSelect';
import Qualification from '../screens/internal/PersonalProfile/Qualification';
import WriteAddress from '../screens/internal/PersonalProfile/writeAddress';
import DoctorCardshare from '../screens/internal/PersonalProfile/DoctorCardshare';
import ClinicProfile from '../screens/internal/ClinicProfile';
import ClinicService from '../screens/internal/ClinicProfile/ClinicService';
import ClinicIssue from '../screens/internal/ClinicProfile/ClinicIssue';
import VerificationDoc from '../screens/internal/Verification';
import ServicesScreen from '../screens/internal/ServicesScreen';
import AddBankAccount from '../screens/internal/AddBankAccount';
import BankAccounts from '../screens/internal/BankAccounts';
import WorkingHours from '../screens/internal/WorkingHoura';
import WorkingHoursList from '../screens/internal/WorkingHoursList';
import WeekelyCalendar from '../screens/internal/WeekelyCalendar/WeekelyCalendar';
import YearCalendar from '../screens/external/YearCalendar';
import SettingScreen from '../screens/internal/Setting';
import ThemeChange from '../screens/internal/Setting/ThemeChange';
import Account from '../screens/internal/Setting/Account';
import LanguageSelector from '../screens/internal/Setting/LanguageSelector';
import ReviewPrompt from '../screens/internal/Setting/ReviewPrompt';
import VideoCall from '../screens/internal/VideoCall/VideoCall';
import ClinicPhotoPicker from '../screens/internal/ClinicPhotoPicker';
import Target from '../screens/internal/Target';
import AllowancePoints from '../screens/internal/AllowancePoints';
import AllowancePointsDetail from '../screens/internal/AllowancePoints/AllowancePointsDetail';
import TotalAppointments from '../screens/internal/TotalAppointments';
import TotalEarnings from '../screens/internal/TotalEarnings';
import RemainingPay from '../screens/internal/RemainingPay';
import DisplayProfile from '../screens/internal/DisplayProfile';
import HolidaySelector from '../screens/internal/HolidaySelector';
import RequestAgent from '../screens/internal/RequestAgent';

const Stack = createNativeStackNavigator();

const AppNavigator = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="TabNavigator" component={TabNavigator} />
    {/* Profile */}
    <Stack.Screen name="PersonalProfile" component={PersonalProfile} />
    <Stack.Screen name="SelectStream" component={SelectStream} />
    <Stack.Screen name="SelectYear" component={SelectYear} />
    <Stack.Screen name="SelectDegree" component={SelectDegree} />
    <Stack.Screen name="SelectCollege" component={SelectCollege} />
    <Stack.Screen name="SelectSpecial" component={SelectSpecial} />
    <Stack.Screen name="MembershipSelect" component={MembershipSelect} />
    <Stack.Screen name="Qualification" component={Qualification} />
    <Stack.Screen name="WriteAddress" component={WriteAddress} />
    <Stack.Screen name="DoctorCardshare" component={DoctorCardshare} />
    <Stack.Screen name="DisplayProfile" component={DisplayProfile} />
    <Stack.Screen name="RequestAgent" component={RequestAgent} />
    {/* Clinic */}
    <Stack.Screen name="ClinicProfile" component={ClinicProfile} />
    <Stack.Screen name="ClinicService" component={ClinicService} />
    <Stack.Screen name="ClinicIssue" component={ClinicIssue} />
    <Stack.Screen name="ClinicPhotoPicker" component={ClinicPhotoPicker} />
    <Stack.Screen name="VerificationDoc" component={VerificationDoc} />
    {/* Services & Finance */}
    <Stack.Screen name="ServicesScreen" component={ServicesScreen} />
    <Stack.Screen name="AddBankAccount" component={AddBankAccount} />
    <Stack.Screen name="BankAccounts" component={BankAccounts} />
    <Stack.Screen name="Target" component={Target} />
    <Stack.Screen name="AllowancePoints" component={AllowancePoints} />
    <Stack.Screen name="AllowancePointsDetail" component={AllowancePointsDetail} />
    <Stack.Screen name="TotalAppointments" component={TotalAppointments} />
    <Stack.Screen name="TotalEarnings" component={TotalEarnings} />
    <Stack.Screen name="RemainingPay" component={RemainingPay} />
    {/* Calendar */}
    <Stack.Screen name="WeekelyCalendar" component={WeekelyCalendar} />
    <Stack.Screen name="YearCalendar" component={YearCalendar} />
    <Stack.Screen name="HolidaySelector" component={HolidaySelector} />
    {/* Working Hours */}
    <Stack.Screen name="WorkingHours" component={WorkingHours} />
    <Stack.Screen name="WorkingHoursList" component={WorkingHoursList} />
    {/* Settings */}
    <Stack.Screen name="SettingScreen" component={SettingScreen} />
    <Stack.Screen name="ThemeChange" component={ThemeChange} />
    <Stack.Screen name="Account" component={Account} />
    <Stack.Screen name="LanguageSelector" component={LanguageSelector} />
    <Stack.Screen name="ReviewPrompt" component={ReviewPrompt} />
    <Stack.Screen name="VideoCall" component={VideoCall} />
  </Stack.Navigator>
);

export default AppNavigator;
