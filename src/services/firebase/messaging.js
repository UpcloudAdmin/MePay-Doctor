import messaging from '@react-native-firebase/messaging';
import { Platform, Alert } from 'react-native';
import { AppStorage } from '../utils/mmkvStorage';

class FirebaseMessagingService {
  constructor() {
    this.setupMessageHandlers();
  }

  async setupMessageHandlers() {
    // Request permission for notifications
    await this.requestPermission();

    // Get FCM token
    await this.getFCMToken();

    // Handle foreground messages
    this.unsubscribeForeground = messaging().onMessage(async remoteMessage => {
      console.log('A new FCM message arrived!', JSON.stringify(remoteMessage));
      this.handleForegroundMessage(remoteMessage);
    });

    // Handle background/quit state messages
    messaging().setBackgroundMessageHandler(async remoteMessage => {
      console.log('Message handled in the background!', remoteMessage);
      this.handleBackgroundMessage(remoteMessage);
    });

    // Handle notification tap when app is in background
    messaging().onNotificationOpenedApp(remoteMessage => {
      console.log(
        'Notification caused app to open from background state:',
        remoteMessage,
      );
      this.handleNotificationTap(remoteMessage);
    });

    // Handle notification tap when app is completely closed
    messaging()
      .getInitialNotification()
      .then(remoteMessage => {
        if (remoteMessage) {
          console.log(
            'Notification caused app to open from quit state:',
            remoteMessage,
          );
          this.handleNotificationTap(remoteMessage);
        }
      });
  }

  async requestPermission() {
    try {
      const authStatus = await messaging().requestPermission();
      const enabled =
        authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
        authStatus === messaging.AuthorizationStatus.PROVISIONAL;

      if (enabled) {
        console.log('Authorization status:', authStatus);
        return true;
      } else {
        console.log('Permission denied');
        return false;
      }
    } catch (error) {
      console.log('Error requesting permission:', error);
      return false;
    }
  }

  async getFCMToken() {
    try {
      const token = await messaging().getToken();
      console.log('FCM Token:', token);

      // Store token in MMKV storage
      await AppStorage.setFcmToken(token);

      // You can send this token to your server here
      // await this.sendTokenToServer(token);

      return token;
    } catch (error) {
      console.log('Error getting FCM token:', error);
      return null;
    }
  }

  async sendTokenToServer(token) {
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
        }),
      });

      if (response.ok) {
        console.log('FCM token sent to server successfully');
      } else {
        console.log('Failed to send FCM token to server');
      }
    } catch (error) {
      console.log('Error sending FCM token to server:', error);
    }
  }

  handleForegroundMessage(remoteMessage) {
    // Show alert for foreground messages
    if (remoteMessage.notification) {
      Alert.alert(
        remoteMessage.notification.title || 'Notification',
        remoteMessage.notification.body || 'You have a new message',
        [
          {
            text: 'OK',
            onPress: () => {
              // Handle notification tap
              this.handleNotificationTap(remoteMessage);
            },
          },
        ],
      );
    }
  }

  handleBackgroundMessage(remoteMessage) {
    // Handle background message processing
    console.log('Processing background message:', remoteMessage);

    // You can perform background tasks here
    // Note: Keep processing time minimal as the app will be terminated after 30 seconds
  }

  handleNotificationTap(remoteMessage) {
    console.log('Notification tapped:', remoteMessage);

    // Handle navigation based on notification data
    if (remoteMessage.data) {
      const { screen, params } = remoteMessage.data;

      // You can navigate to specific screens based on notification data
      // Example: navigation.navigate(screen, params);
    }
  }

  // Method to subscribe to topics
  async subscribeToTopic(topic) {
    try {
      await messaging().subscribeToTopic(topic);
      console.log(`Subscribed to topic: ${topic}`);
    } catch (error) {
      console.log(`Error subscribing to topic ${topic}:`, error);
    }
  }

  // Method to unsubscribe from topics
  async unsubscribeFromTopic(topic) {
    try {
      await messaging().unsubscribeFromTopic(topic);
      console.log(`Unsubscribed from topic: ${topic}`);
    } catch (error) {
      console.log(`Error unsubscribing from topic ${topic}:`, error);
    }
  }

  // Method to delete FCM token
  async deleteToken() {
    try {
      await messaging().deleteToken();
      console.log('FCM token deleted');
      await AppStorage.removeFcmToken();
    } catch (error) {
      console.log('Error deleting FCM token:', error);
    }
  }

  // Cleanup method
  cleanup() {
    if (this.unsubscribeForeground) {
      this.unsubscribeForeground();
    }
  }
}

export default new FirebaseMessagingService();
