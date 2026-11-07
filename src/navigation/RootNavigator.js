/**
 * RootNavigator — decides whether to show Auth or App navigator
 * based on authentication state.
 *
 * Replaces the old StackNavigator.js (115-line monolith).
 */
import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import AuthInitializer from '../components/AuthInitializer';
import AuthNavigator from './AuthNavigator';
import AppNavigator from './AppNavigator';

const Stack = createNativeStackNavigator();

const RootNavigator = () => (
  <AuthInitializer>
    {({ isAuthenticated }) => (
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {isAuthenticated ? (
          <Stack.Screen name="App" component={AppNavigator} />
        ) : (
          <Stack.Screen name="Auth" component={AuthNavigator} />
        )}
      </Stack.Navigator>
    )}
  </AuthInitializer>
);

export default RootNavigator;
