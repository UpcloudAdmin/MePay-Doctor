import messaging from '@react-native-firebase/messaging';
import { Platform, Alert } from 'react-native';
import { AppStorage } from '../utils/mmkvStorage';

class NotificationService {
  static instance = null;

  constructor() {
    if (NotificationService.instance) {
      return NotificationService.instance;
    }
    NotificationService.instance = this;
    this.setupNotificationHandlers();
  }

  async setupNotificationHandlers() {
    // Handle foreground messages
    this.unsubscribeForeground = messaging().onMessage(async remoteMessage => {
      console.log('Foreground message received:', remoteMessage);
      this.showForegroundNotification(remoteMessage);
    });

    // Handle notification tap when app is in background
    messaging().onNotificationOpenedApp(remoteMessage => {
      console.log('Notification opened app from background:', remoteMessage);
      this.handleNotificationTap(remoteMessage);
    });

    // Handle notification tap when app is completely closed
    messaging()
      .getInitialNotification()
      .then(remoteMessage => {
        if (remoteMessage) {
          console.log(
            'Notification opened app from quit state:',
            remoteMessage,
          );
          this.handleNotificationTap(remoteMessage);
        }
      });
  }

  showForegroundNotification(remoteMessage) {
    if (remoteMessage.notification) {
      const { title, body } = remoteMessage.notification;

      Alert.alert(
        title || 'New Notification',
        body || 'You have a new message',
        [
          {
            text: 'View',
            onPress: () => this.handleNotificationTap(remoteMessage),
          },
          {
            text: 'Dismiss',
            style: 'cancel',
          },
        ],
      );
    }
  }

  handleNotificationTap(remoteMessage) {
    console.log('Handling notification tap:', remoteMessage);

    // Extract navigation data from notification
    if (remoteMessage.data) {
      const { screen, params, action } = remoteMessage.data;

      // You can implement navigation logic here
      // For now, just log the data
      console.log('Navigation data:', { screen, params, action });

      // Example navigation (implement based on your navigation structure):
      // if (screen) {
      //   navigation.navigate(screen, params);
      // }
    }
  }

  // Request notification permission
  async requestPermission() {
    try {
      const authStatus = await messaging().requestPermission();
      const enabled =
        authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
        authStatus === messaging.AuthorizationStatus.PROVISIONAL;

      return enabled;
    } catch (error) {
      console.log('Error requesting permission:', error);
      return false;
    }
  }

  // Get FCM token
  async getFCMToken() {
    try {
      const token = await messaging().getToken();
      console.log('FCM Token:', token);

      // Store token in MMKV
      await AppStorage.setFcmToken(token);

      return token;
    } catch (error) {
      console.log('Error getting FCM token:', error);
      return null;
    }
  }

  // Subscribe to topic
  async subscribeToTopic(topic) {
    try {
      await messaging().subscribeToTopic(topic);
      console.log(`Subscribed to topic: ${topic}`);
      return true;
    } catch (error) {
      console.log(`Error subscribing to topic ${topic}:`, error);
      return false;
    }
  }

  // Unsubscribe from topic
  async unsubscribeFromTopic(topic) {
    try {
      await messaging().unsubscribeFromTopic(topic);
      console.log(`Unsubscribed from topic: ${topic}`);
      return true;
    } catch (error) {
      console.log(`Error unsubscribing from topic ${topic}:`, error);
      return false;
    }
  }

  // Send token to server
  async sendTokenToServer(token, userId = null) {
    try {
      // Replace with your API endpoint
      const response = await fetch('YOUR_API_ENDPOINT/fcm-token', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${await AppStorage.getToken()}`,
        },
        body: JSON.stringify({
          fcmToken: token,
          platform: Platform.OS,
          userId: userId,
        }),
      });

      if (response.ok) {
        console.log('FCM token sent to server successfully');
        return true;
      } else {
        console.log('Failed to send FCM token to server');
        return false;
      }
    } catch (error) {
      console.log('Error sending FCM token to server:', error);
      return false;
    }
  }

  // Initialize notification service
  async initialize() {
    try {
      // Request permission
      const hasPermission = await this.requestPermission();

      if (hasPermission) {
        // Get FCM token
        const token = await this.getFCMToken();

        if (token) {
          // Send token to server (implement this method)
          // await this.sendTokenToServer(token);

          console.log('Notification service initialized successfully');
          return true;
        }
      }

      console.log('Notification service initialization failed');
      return false;
    } catch (error) {
      console.log('Error initializing notification service:', error);
      return false;
    }
  }

  // Cleanup
  cleanup() {
    if (this.unsubscribeForeground) {
      this.unsubscribeForeground();
    }
  }
}

export default new NotificationService();
