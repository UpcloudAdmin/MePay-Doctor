import React, { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import RateUsModal from '../../../components/RateUsModal';

const ReviewPrompt = ({ navigation }) => {
  const [visible, setVisible] = useState(true);

  const handleClose = () => {
    setVisible(false);
    if (navigation?.canGoBack()) {
      navigation.goBack();
    }
  };

  return (
    <View style={styles.container}>
      <RateUsModal
        visible={visible}
        onClose={handleClose}
        onSubmit={handleClose}
      />
    </View>
  );
};

export default ReviewPrompt;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
  },
});

