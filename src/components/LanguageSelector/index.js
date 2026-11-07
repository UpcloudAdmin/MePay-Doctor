import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  FlatList,
} from 'react-native';
import { useLocalization } from '../providers/LocalizationProvider';
import { useTheme } from '../providers/ThemeProvider';
import { fonts } from '../utils/fonts';
import { textScale } from '../utils/responsiveStyle';

const LanguageSelector = ({ visible, onClose }) => {
  const { currentLanguage, changeLanguage, getAvailableLanguages } =
    useLocalization();
  const { getColors } = useTheme();
  const colors = getColors();

  const languages = getAvailableLanguages();

  const handleLanguageSelect = languageCode => {
    changeLanguage(languageCode);
    onClose();
  };

  const renderLanguageItem = ({ item }) => (
    <TouchableOpacity
      style={[
        styles.languageItem,
        {
          backgroundColor: colors.surface,
          borderBottomColor: colors.border,
        },
        currentLanguage === item.code && {
          backgroundColor: colors.primary + '20',
        },
      ]}
      onPress={() => handleLanguageSelect(item.code)}
    >
      <View style={styles.languageContent}>
        <Text
          style={[
            styles.languageName,
            { color: colors.text },
            currentLanguage === item.code && { color: colors.primary },
          ]}
        >
          {item.name}
        </Text>
        <Text
          style={[
            styles.languageNativeName,
            { color: colors.textSecondary },
            currentLanguage === item.code && { color: colors.primary },
          ]}
        >
          {item.nativeName}
        </Text>
      </View>
      {currentLanguage === item.code && (
        <View style={[styles.checkmark, { backgroundColor: colors.primary }]} />
      )}
    </TouchableOpacity>
  );

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View
          style={[styles.modalContent, { backgroundColor: colors.background }]}
        >
          <View style={[styles.header, { borderBottomColor: colors.border }]}>
            <Text style={[styles.headerTitle, { color: colors.text }]}>
              Select Language
            </Text>
            <TouchableOpacity style={styles.closeButton} onPress={onClose}>
              <Text
                style={[
                  styles.closeButtonText,
                  { color: colors.textSecondary },
                ]}
              >
                ✕
              </Text>
            </TouchableOpacity>
          </View>

          <FlatList
            data={languages}
            keyExtractor={item => item.code}
            renderItem={renderLanguageItem}
            style={styles.languageList}
          />
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: '80%',
    maxHeight: '60%',
    borderRadius: 12,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
  },
  headerTitle: {
    fontSize: textScale(18),
    fontFamily: fonts.SF_BoldItalic,
    fontWeight: '600',
  },
  closeButton: {
    padding: 4,
  },
  closeButtonText: {
    fontSize: textScale(20),
    fontWeight: 'bold',
  },
  languageList: {
    maxHeight: 300,
  },
  languageItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
  },
  languageContent: {
    flex: 1,
  },
  languageName: {
    fontSize: textScale(16),
    fontFamily: fonts.SF_BoldItalic,
    fontWeight: '500',
    marginBottom: 2,
  },
  languageNativeName: {
    fontSize: textScale(14),
    fontFamily: fonts.SF_BoldItalic,
  },
  checkmark: {
    width: 20,
    height: 20,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default LanguageSelector;
