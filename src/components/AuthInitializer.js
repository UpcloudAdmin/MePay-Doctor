import React, { useEffect, useState } from 'react';
import { AppStorage, key, storage } from '../utils/mmkvStorage';
import CustomLoader from './customLoader';

const AuthInitializer = ({ children }) => {
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    // Initial check on mount
    checkAuthStatus();

    // Subscribe to MMKV token changes so that when any auth screen
    // saves a token (AppStorage.setToken), we immediately re-evaluate
    // without relying on a cross-navigator navigate("TabNavigator") call.
    const listener = storage.addOnValueChangedListener((changedKey) => {
      if (changedKey === key.TOKEN) {
        const token = storage.getString(key.TOKEN);
        const authenticated = !!(token && token.trim() !== '');
        console.log(
          'AuthInitializer: token key changed, isAuthenticated =',
          authenticated,
        );
        setIsAuthenticated(authenticated);
        // If we were still loading, clear the loader now
        setIsLoading(false);
      }
    });

    return () => {
      listener.remove();
    };
  }, []);

  const checkAuthStatus = async () => {
    try {
      const token = await AppStorage.getToken();
      console.log('Checking auth status, token:', token);

      const authenticated = !!(token && token.trim() !== '');
      setIsAuthenticated(authenticated);

      if (authenticated) {
        console.log('User is authenticated, token found');
      } else {
        console.log('No token found, user needs to login');
      }
    } catch (error) {
      console.error('Error checking auth status:', error);
      setIsAuthenticated(false);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return <CustomLoader visible={true} />;
  }

  // Pass authentication status to children
  return children({ isAuthenticated });
};

export default AuthInitializer;
