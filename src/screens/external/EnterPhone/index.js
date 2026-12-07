import {StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import React, {useState} from 'react';
import ScreenWrapper from '../../../components/ScreenWrapper';
import CommonTextInput from '../../../components/CommonTextInput';
import CommonButton from '../../../components/CommonButton';
import {appColors} from '../../../utils/appColors';
import {useAppCommonDataProvider} from '../../../navigation/AppCommonDataProvider';
import { textScale } from '../../../utils/responsiveStyle';
import { useLocalization } from '../../../providers/LocalizationProvider';

const EnterPhone = ({navigation}) => {
  const {colorScheme} = useAppCommonDataProvider();
  const { t } = useLocalization();
  const [number, setNumber] = useState('');
  return (
    <ScreenWrapper
      statusBarColor={colorScheme === "light" ? appColors?.white : appColors?.black}
    >
      <View
        style={{
          flex: 1,
          paddingHorizontal: "7%",
          paddingTop: "15%",
          backgroundColor: colorScheme === "light" ? appColors?.white : appColors.black,
        }}
      >
        <View style={{ flex: 0.25, flexDirection: "row" }}>
          <View style={{ width: "90%" }}>
            <Text
              style={{
                fontSize: textScale(40),
                color:
                  colorScheme === "light" ? appColors?.black : appColors?.white,
              }}
            >
              {t("translation.enterPhone")}
            </Text>
            <Text style={{ lineHeight: 22, color: appColors?.gray }}>
              {t("translation.enterYourMobileNumber")}
            </Text>
          </View>
        </View>
        <View style={{ flex: 0.4 }}>
          <CommonTextInput
            initvalue={"+91"}
            maxlength={10}
            onChangeText={(e) => {
              setNumber(e);
            }}
          />
        </View>
        <TouchableOpacity
          onPress={() => {
            navigation?.navigate("Login");
          }}
          style={{
            width: "100%",
            paddingVertical: "5%",
            backgroundColor:
              number.length === 10 ? appColors?.orange : appColors?.lightGray,
            alignItems: "center",
            borderRadius: 10,
          }}
        >
          <Text
            style={{
              color: number.length === 10 ? appColors?.white : appColors?.black,
            }}
          >
            {t("translation.continue")}
          </Text>
        </TouchableOpacity>
      </View>
    </ScreenWrapper>
  );
};

export default EnterPhone;

const styles = StyleSheet.create({});
