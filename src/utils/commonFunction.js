import axios from 'axios';
import { BASEURL } from './constants';
import { AppStorage } from './mmkvStorage';
import FCMTokenHelper from './fcmTokenHelper';
import { store as SHOPstore } from '../app/store';
import { showLoader, hideLoader } from '../features/home/homeSlice';
import { logoutUser } from './logoutHelper';

const isAuthUrl = (url) => {
  if (!url) return false;
  const lowerUrl = String(url).toLowerCase();
  return (
    lowerUrl.includes('/auth/signin') ||
    lowerUrl.includes('/auth/verify-otp') ||
    lowerUrl.includes('/auth/signup') ||
    lowerUrl.includes('/user/requestotp') ||
    lowerUrl.includes('sales-agent') ||
    lowerUrl.includes('request-agent')
  );
};

const handle401Check = (url, status, data) => {
  if (isAuthUrl(url)) return;

  const is401Status = status === 401 || data?.statusCode === 401 || data?.status === 401;
  const msg = (typeof data === 'string' ? data : (data?.message || data?.error || '')).toLowerCase();
  const isUnauthorizedMsg =
    msg.includes('user not found') ||
    msg.includes('jwt expired') ||
    msg.includes('token expired') ||
    msg.includes('invalid token') ||
    (msg.includes('unauthorized') && !msg.includes('role'));

  if (is401Status || isUnauthorizedMsg) {
    console.warn(`[AutoLogout] 401 / Unauthorized detected on ${url}. Auto logging out...`);
    logoutUser();
  }
};

// Utility to get the token safely from all potential sources
const getToken = async () => {
  let token = await AppStorage.getToken();

  if (!token) {
    token = (await AppStorage.getKey('TOKEN')) || (await AppStorage.getKey('token'));
  }

  if (!token) {
    try {
      const info = await AppStorage.getInfo();
      if (info && typeof info === 'object') {
        token = info.token || info.accessToken || info.jwt || info.data?.token;
      }
    } catch (e) {
      console.log('Error reading info from storage:', e);
    }
  }

  // Fallback to Redux store if AppStorage is empty
  if (!token) {
    try {
      const state = SHOPstore?.getState?.();
      token =
        state?.auth?.verify?.data?.token ||
        state?.auth?.verify?.data?.data?.token ||
        state?.auth?.login?.data?.token ||
        state?.auth?.login?.data?.data?.token ||
        state?.auth?.token ||
        state?.verify?.data?.token ||
        state?.login?.data?.token ||
        '';
    } catch (e) {
      console.log('Error reading token from store:', e);
    }
  }

  if (!token || token === 'null' || token === 'undefined') {
    console.log('⚠️ [getToken] No authorization token found in AppStorage or Redux store!');
    return '';
  }

  const cleanToken = String(token).replace(/^Bearer\s+/i, '').trim();
  return `Bearer ${cleanToken}`;
};

export const getApiMethod = async (url, options = {}) => {
  const showGlobalLoader = typeof options === 'object' && options !== null ? (options.showGlobalLoader ?? true) : true;
  try {
    if (showGlobalLoader) {
      SHOPstore.dispatch(showLoader({ message: 'Loading...' }));
    }

    const token = await getToken();
    const res = await axios.get(BASEURL + url, {
      timeout: 10000,
      headers: {
        Authorization: token,
        'Content-Type': 'application/json',
      },
    });
    console.log(res.data, '<-- GET response');
    handle401Check(url, res.status, res.data);
    return res.data;
  } catch (err) {
    console.log(err?.message, '<-- GET error');
    const responseData = err.response?.data || err;
    handle401Check(url, err.response?.status, responseData);
    return responseData;
  } finally {
    if (showGlobalLoader) {
      SHOPstore.dispatch(hideLoader());
    }
  }
};

export const getPostMethod = async (url, data, includeFCMToken = true, options = {}) => {
  const showGlobalLoader = typeof options === 'object' && options !== null ? (options.showGlobalLoader ?? true) : true;
  try {
    if (showGlobalLoader) {
      SHOPstore.dispatch(showLoader({ message: 'Processing...' }));
    }

    const token = await getToken();

    let requestData = { ...data };
    if (includeFCMToken && !requestData.fcmToken) {
      const fcmToken = await FCMTokenHelper.getFCMTokenForAPI();
      if (fcmToken) {
        requestData.fcmToken = fcmToken;
      }
    }

    console.log('🌐 POST Request URL:', BASEURL + url);
    console.log('🌐 POST Authorization Header:', token ? `${token.substring(0, 20)}...` : 'EMPTY');
    console.log('🌐 POST Request Data:', requestData);

    const res = await axios.post(BASEURL + url, requestData, {
      timeout: 10000,
      headers: {
        Authorization: token,
        'Content-Type': 'application/json',
      },
    });

    console.log('🌐 POST Response Data:', res.data);
    handle401Check(url, res.status, res.data);
    return res.data;
  } catch (err) {
    console.log('🌐 POST Error:', err);
    const responseData = err.response?.data || err;
    handle401Check(url, err.response?.status, responseData);
    return responseData;
  } finally {
    if (showGlobalLoader) {
      SHOPstore.dispatch(hideLoader());
    }
  }
};

export const putMethod = async (url, data, includeFCMToken = true, options = {}) => {
  const showGlobalLoader = typeof options === 'object' && options !== null ? (options.showGlobalLoader ?? true) : true;
  try {
    if (showGlobalLoader) {
      SHOPstore.dispatch(showLoader({ message: 'Updating...' }));
    }

    const token = await getToken();

    // Add FCM token to data if requested and not already present
    let requestData = { ...data };
    if (includeFCMToken && !requestData.fcmToken) {
      const fcmToken = await FCMTokenHelper.getFCMTokenForAPI();
      if (fcmToken) {
        requestData.fcmToken = fcmToken;
      }
    }

    const res = await axios.put(BASEURL + url, requestData, {
      timeout: 10000,
      headers: {
        Authorization: token,
        'Content-Type': 'application/json',
      },
    });
    console.log(res.data, '<-- PUT response');
    handle401Check(url, res.status, res.data);
    return res.data;
  } catch (err) {
    console.log(err, '<-- PUT error');
    const responseData = err.response?.data || err;
    handle401Check(url, err.response?.status, responseData);
    return responseData;
  } finally {
    if (showGlobalLoader) {
      SHOPstore.dispatch(hideLoader());
    }
  }
};

export const getPostMethodDocument = async (url, data) => {
  try {
    // Show global loader
    SHOPstore.dispatch(showLoader({ message: 'Uploading...' }));

    const token = await getToken();
    const res = await fetch(BASEURL + url, {
      method: 'POST',
      headers: {
        Authorization: token,
        Accept: 'application/json',
      },
      body: data,
      redirect: 'follow',
    });

    const text = await res.text();
    console.log(text, '<-- Document Upload response');
    let parsed = text;
    try {
      parsed = JSON.parse(text);
    } catch {
      parsed = text;
    }
    handle401Check(url, res.status, parsed);
    return parsed;
  } catch (err) {
    console.log(err, '<-- Document Upload error');
    return err;
  } finally {
    // Hide global loader
    SHOPstore.dispatch(hideLoader());
  }
};

export const openSupportEmail = async (
  email = 'support@mepay.co.in',
  subject = 'App Support',
  body = 'Hello, I wanted to report an issue...'
) => {
  const { Linking, Alert, Platform } = require('react-native');
  const encodedSubject = encodeURIComponent(subject);
  const encodedBody = encodeURIComponent(body);

  const mailtoUrl = `mailto:${email}?subject=${encodedSubject}&body=${encodedBody}`;
  const simpleMailtoUrl = `mailto:${email}`;

  // 1. Direct mailto launch (Bypassing canOpenURL check which false-fails on Android 11+ and iOS)
  try {
    await Linking.openURL(mailtoUrl);
    return;
  } catch (err1) {
    console.log('Direct mailto failed, trying simple mailto:', err1);
  }

  // 2. Simple mailto without query parameters
  try {
    await Linking.openURL(simpleMailtoUrl);
    return;
  } catch (err2) {
    console.log('Simple mailto failed, trying client-specific schemes:', err2);
  }

  // 3. Client-specific app deep links (Gmail, Outlook, Yahoo)
  const clientSchemes = Platform.select({
    ios: [
      `googlegmail:///co?to=${email}&subject=${encodedSubject}&body=${encodedBody}`,
      `ms-outlook://compose?to=${email}&subject=${encodedSubject}&body=${encodedBody}`,
      `ymail://mail/compose?to=${email}&subject=${encodedSubject}&body=${encodedBody}`,
    ],
    android: [
      `googlegmail:///co?to=${email}&subject=${encodedSubject}&body=${encodedBody}`,
      `ms-outlook://compose?to=${email}&subject=${encodedSubject}&body=${encodedBody}`,
    ],
  }) || [];

  for (const clientUrl of clientSchemes) {
    try {
      const canOpen = await Linking.canOpenURL(clientUrl);
      if (canOpen) {
        await Linking.openURL(clientUrl);
        return;
      }
    } catch (_) {}
  }

  // 4. Webmail fallback (Opens Gmail Web compose in browser)
  const webmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${email}&su=${encodedSubject}&body=${encodedBody}`;
  try {
    await Linking.openURL(webmailUrl);
    return;
  } catch (webErr) {
    console.log('Webmail fallback failed:', webErr);
  }

  // 5. Final fallback Alert if no mail client or browser handled it
  Alert.alert(
    'Contact Support',
    `Please email us directly at: ${email}`,
    [{ text: 'OK' }]
  );
};
