import React, { useCallback, useEffect, useState, useMemo } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  StyleSheet,
  FlatList,
  Platform,
  Modal,
  ScrollView,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import ScreenWrapper from "../../../components/ScreenWrapper";
import { appColors } from "../../../utils/appColors";
import { useAppCommonDataProvider } from "../../../navigation/AppCommonDataProvider";
import { imagePath } from "../../../utils/imagePath";
import { BlurView } from "@react-native-community/blur";
import { textScale } from "../../../utils/responsiveStyle";
import { useLocalization } from "../../../providers/LocalizationProvider";
import { getApiMethod, openSupportEmail } from "../../../utils/commonFunction";
import { AppStorage } from "../../../utils/mmkvStorage";
import { getAppVersion } from "../../../utils/appVersionHelper";
import { getProfileImageSource } from "../../../utils/profileImageHelper";
import { useSelector } from "react-redux";
import { API_ENDPOINTS } from "../../../services/api/endpoints";

import { getTimeBasedHeaderColor } from "../../../utils/timeColorHelper";

const BankAccounts = ({ navigation }) => {
  const { colorScheme, headerColor } = useAppCommonDataProvider();
  const effectiveHeaderColor = headerColor || getTimeBasedHeaderColor();
  const { t } = useLocalization();
  const profileState = useSelector((store) => store?.profile?.profile || store?.getProfile || {});
  const { data: getProfileData } = profileState;
  const profileImageSource = useMemo(() => {
    return getProfileImageSource(getProfileData);
  }, [getProfileData]);
  const isDark = colorScheme === "dark" || colorScheme === "justDark";
  const isJustDark = colorScheme === "justDark";
  const contentBg = isJustDark ? "#09090B" : (isDark ? "#0F172A" : appColors?.white || "#FFFFFF");

  const [accounts, setAccounts] = useState([]);
  const [selectedAccount, setSelectedAccount] = useState(null);
  const backgroundColor = effectiveHeaderColor; // Dynamic header background color
  const [appVersion, setAppVersion] = useState("v 1.0"); // Default version

  const isValidObjectId = (id) =>
    typeof id === "string" && /^[0-9a-fA-F]{24}$/.test(id.trim());

  const loadAccounts = useCallback(async () => {
    try {
      // 1. Fetch Doctor's Real Clinics
      let doctorClinics = [];
      try {
        const clinicRes = await getApiMethod(API_ENDPOINTS.GET_CLINIC, {
          showGlobalLoader: false,
        });
        const list =
          clinicRes?.data?.clinicData ||
          clinicRes?.clinicData ||
          clinicRes?.data ||
          (Array.isArray(clinicRes) ? clinicRes : []);
        if (Array.isArray(list) && list.length > 0) {
          doctorClinics = list;
        }
      } catch (e) {}

      if (doctorClinics.length === 0) {
        try {
          const profileRes = await getApiMethod(
            API_ENDPOINTS.GET_CLINIC_PROFILE,
            { showGlobalLoader: false }
          );
          const pList = Array.isArray(profileRes?.data)
            ? profileRes.data
            : Array.isArray(profileRes)
            ? profileRes
            : [];
          if (pList.length > 0) doctorClinics = pList;
        } catch (e) {}
      }

      if (doctorClinics.length === 0 && getProfileData) {
        const pList =
          getProfileData?.clinicProfile ||
          getProfileData?.clinicProfileDetails ||
          getProfileData?.clinics ||
          getProfileData?.clinic ||
          [];
        if (Array.isArray(pList) && pList.length > 0) {
          doctorClinics = pList;
        }
      }

      // Save first valid clinic to AppStorage if not set
      const firstValidClinic = doctorClinics.find((c) =>
        isValidObjectId(c?._id || c?.id || c?.clinicId)
      );
      if (firstValidClinic) {
        const fId =
          firstValidClinic._id ||
          firstValidClinic.id ||
          firstValidClinic.clinicId;
        await AppStorage.setSelectedClinicId(String(fId));
      }

      // 2. Fetch Account for Clinic
      const storedClinicId = await AppStorage.getSelectedClinicId();
      const targetClinicId =
        (isValidObjectId(storedClinicId) ? storedClinicId : null) ||
        (firstValidClinic
          ? firstValidClinic._id ||
            firstValidClinic.id ||
            firstValidClinic.clinicId
          : null);

      let accountsFromApi = [];
      if (targetClinicId) {
        console.log(
          "🌐 Calling CASHFREE_GET_ACCOUNT API:",
          API_ENDPOINTS.CASHFREE_GET_ACCOUNT(targetClinicId)
        );
        const res = await getApiMethod(
          API_ENDPOINTS.CASHFREE_GET_ACCOUNT(targetClinicId)
        );

        const rawList =
          res?.data ||
          res?.account ||
          res?.accounts ||
          (Array.isArray(res) ? res : null);
        if (Array.isArray(rawList)) {
          accountsFromApi = rawList;
        } else if (rawList && typeof rawList === "object") {
          accountsFromApi = [rawList];
        }
      }

      // 3. Map Real Clinics to Accounts Cards
      let finalAccounts = [];
      if (doctorClinics.length > 0) {
        finalAccounts = doctorClinics.map((clinic) => {
          const cid = String(
            clinic?._id || clinic?.id || clinic?.clinicId || ""
          );
          const cName = clinic?.clinicName || clinic?.name || "Clinic";
          const matchedAcc =
            accountsFromApi.find(
              (acc) =>
                String(acc?.clinicId || acc?._id || acc?.id) === cid ||
                (Array.isArray(acc?.clinicIds) && acc.clinicIds.includes(cid))
            ) || (accountsFromApi.length > 0 ? accountsFromApi[0] : null);

          const accDetails = matchedAcc?.bankDetails || matchedAcc;
          const accNum =
            accDetails?.accountNumber ||
            accDetails?.bankAccount ||
            matchedAcc?.accountNumber ||
            matchedAcc?.bankAccount;

          if (accNum) {
            return {
              ...matchedAcc,
              ...accDetails,
              accountNumber: accNum,
              bankAccount: accNum,
              clinicId: cid,
              clinicName: cName,
              _id: cid,
              id: cid,
            };
          }

          return {
            clinicId: cid,
            clinicName: cName,
            _id: cid,
            id: cid,
          };
        });
      } else if (accountsFromApi.length > 0) {
        finalAccounts = accountsFromApi;
      }

      setAccounts(finalAccounts);
    } catch (err) {
      console.log("Error fetching doctor bank account:", err);
    }
  }, [getProfileData]);

  useFocusEffect(
    useCallback(() => {
      loadAccounts();
    }, [loadAccounts])
  );

  useEffect(() => {
    const fetchAppVersion = async () => {
      const version = await getAppVersion();
      setAppVersion(version);
    };

    fetchAppVersion();
  }, []);

  const handleCardPress = (item) => {
    if (item?.bankAccount || item?.accountNumber) {
      setSelectedAccount(item);
    } else {
      const cid = item?.clinicId || item?._id || item?.id;
      navigation?.navigate("AddBankAccount", {
        bankType: "bank",
        clinicId: isValidObjectId(cid) ? cid : undefined,
        clinicIds: isValidObjectId(cid) ? [cid] : undefined,
        item: item,
      });
    }
  };

  const renderItem = ({ item }) => {
    const hasAccount = !!(item?.bankAccount || item?.accountNumber);
    const last4 = String(item?.accountNumber || item?.bankAccount || "").slice(-4);
    const bankDisplayName = item?.bankName || "SBI Account";

    return (
      <View style={styles.itemWrapper}>
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() => handleCardPress(item)}
          style={styles.cardHeaderRow}
        >
          <Text
            style={[
              styles.clinicName,
              { color: isDark ? appColors?.white : "#1F2937" },
            ]}
          >
            {item?.clinicName || item?.clinic || "Clinic"}
          </Text>

          <Image
            source={imagePath.rightArrow || imagePath.chevron}
            style={[
              styles.arrowIcon,
              { tintColor: isDark ? "#94A3B8" : "#4B5563" },
            ]}
          />
        </TouchableOpacity>

        {hasAccount ? (
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => handleCardPress(item)}
            style={styles.statusTextContainer}
          >
            <Text
              style={[
                styles.bankSummary,
                { color: isDark ? "#34D399" : "#059669" },
              ]}
            >
              {`${bankDisplayName}  ***** ${last4} Added`}
            </Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => {
              const cid = item?.clinicId || item?._id || item?.id;
              navigation?.navigate("AddBankAccount", {
                bankType: "bank",
                clinicId: isValidObjectId(cid) ? cid : undefined,
                clinicIds: isValidObjectId(cid) ? [cid] : undefined,
                item: item,
              });
            }}
            style={styles.statusTextContainer}
          >
            <Text
              style={[
                styles.addLink,
                { color: isDark ? "#38BDF8" : "#007AFF" },
              ]}
            >
              Tap to add an Account
            </Text>
          </TouchableOpacity>
        )}

        <View
          style={[
            styles.dividerLine,
            { backgroundColor: isDark ? "#334155" : "#E5E7EB" },
          ]}
        />
      </View>
    );
  };

  return (
    <ScreenWrapper statusBarColor={backgroundColor}>
      <View style={{ backgroundColor: backgroundColor }}>
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            paddingHorizontal: 16,
            height: 64,
            backgroundColor: backgroundColor,
          }}
        >
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
            }}
          >
            <TouchableOpacity
              onPress={() => {
                if (navigation?.canGoBack()) {
                  navigation.goBack();
                } else {
                  navigation?.navigate("TabNavigator", { screen: "Profile" });
                }
              }}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              style={{ padding: 4 }}
            >
              <Image
                source={imagePath.back}
                style={{
                  width: 24,
                  height: 24,
                  resizeMode: "contain",
                  tintColor: "#FFFFFF",
                }}
              />
            </TouchableOpacity>
            <Text
              style={{
                fontSize: textScale(22),
                color: appColors?.white || "#FFFFFF",
                fontWeight: "700",
                lineHeight: textScale(32),
                marginLeft: 8,
              }}
            >
              {t("translation.Add_Bank_Account") || "Add Account"}
            </Text>
          </View>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 16,
              marginRight: 8,
            }}
          >
            <TouchableOpacity
              onPress={() => navigation?.navigate("SettingScreen")}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Image
                source={imagePath.settings}
                style={{
                  width: 22,
                  height: 22,
                  resizeMode: "contain",
                  tintColor: "#FFFFFF",
                }}
              />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => {
                navigation?.navigate("TabNavigator", {
                  screen: "Display Profile",
                });
              }}
            >
              <View style={styles.profileImageContainer}>
                <Image
                  source={profileImageSource}
                  style={styles.profileImage}
                  resizeMode="cover"
                  defaultSource={imagePath.demoProfile}
                />
                <View style={styles.profileStatusIndicator} />
              </View>
            </TouchableOpacity>
          </View>
        </View>

        <TouchableOpacity activeOpacity={0.7} onPress={() => openSupportEmail()}>
          <View style={styles.contactUsBanner}>
            <View style={styles.contactInfo}>
              <Text style={styles.contactTitle}>
                {t("translation.contactUs") || t("translation.Contact_us") || "Contact us"}
              </Text>
              <Text style={styles.versionText}>{appVersion}</Text>
            </View>
            <View style={styles.mailIcon}>
              <Image source={imagePath.mail} style={styles.mailImage} />
            </View>
          </View>
        </TouchableOpacity>
      </View>

      <View style={{ flex: 1, backgroundColor: contentBg }}>
        <FlatList
          data={accounts}
          keyExtractor={(item, index) =>
            String(item?.id || item?._id || item?.clinicId || index)
          }
          contentContainerStyle={{ paddingTop: 16, paddingBottom: 30 }}
          renderItem={(info) => renderItem(info)}
          ListEmptyComponent={() => (
            <View
              style={{
                padding: 32,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Text
                style={{
                  color: isDark ? "#94A3B8" : "#64748B",
                  fontSize: textScale(14),
                  textAlign: "center",
                }}
              >
                {t("translation.noClinicsFound") || "No clinics found"}
              </Text>
            </View>
          )}
        />
      </View>

      {/* Account Details Modal when account is tapped */}
      <Modal
        visible={!!selectedAccount}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setSelectedAccount(null)}
      >
        <View style={styles.modalOverlay}>
          <TouchableOpacity
            style={styles.modalBackdropTouch}
            activeOpacity={1}
            onPress={() => setSelectedAccount(null)}
          />
          <View
            style={[
              styles.modalCard,
              { backgroundColor: isDark ? "#1E293B" : "#FFFFFF" },
            ]}
          >
            {/* Modal Header */}
            <View
              style={[
                styles.modalHeader,
                { borderBottomColor: isDark ? "#334155" : "#E2E8F0" },
              ]}
            >
              <Text
                style={[
                  styles.modalTitle,
                  { color: isDark ? appColors?.white : "#1E293B" },
                ]}
              >
                Bank Account Details
              </Text>
              <TouchableOpacity
                onPress={() => setSelectedAccount(null)}
                style={styles.closeModalBtn}
              >
                <Text
                  style={{
                    color: isDark ? "#94A3B8" : "#64748B",
                    fontSize: textScale(20),
                    fontWeight: "bold",
                  }}
                >
                  ✕
                </Text>
              </TouchableOpacity>
            </View>

            <ScrollView style={{ maxHeight: 380 }}>
              {/* Status Badge */}
              <View
                style={[
                  styles.modalVerifiedBadge,
                  {
                    backgroundColor: isDark
                      ? "rgba(16, 185, 129, 0.15)"
                      : "#D1FAE5",
                  },
                ]}
              >
                <Text
                  style={[
                    styles.modalVerifiedBadgeText,
                    { color: isDark ? "#34D399" : "#065F46" },
                  ]}
                >
                  ✓ Verified Account
                </Text>
              </View>

              {/* Detail Items */}
              <View style={styles.detailRow}>
                <Text
                  style={[
                    styles.detailLabel,
                    { color: isDark ? "#94A3B8" : "#64748B" },
                  ]}
                >
                  Clinic
                </Text>
                <Text
                  style={[
                    styles.detailValue,
                    { color: isDark ? appColors?.white : "#0F172A" },
                  ]}
                >
                  {selectedAccount?.clinicName || selectedAccount?.clinic || "Clinic"}
                </Text>
              </View>

              <View style={styles.detailRow}>
                <Text
                  style={[
                    styles.detailLabel,
                    { color: isDark ? "#94A3B8" : "#64748B" },
                  ]}
                >
                  Account Holder Name
                </Text>
                <Text
                  style={[
                    styles.detailValue,
                    { color: isDark ? appColors?.white : "#0F172A" },
                  ]}
                >
                  {selectedAccount?.name || selectedAccount?.holderName || getProfileData?.name || "N/A"}
                </Text>
              </View>

              <View style={styles.detailRow}>
                <Text
                  style={[
                    styles.detailLabel,
                    { color: isDark ? "#94A3B8" : "#64748B" },
                  ]}
                >
                  Bank Name
                </Text>
                <Text
                  style={[
                    styles.detailValue,
                    { color: isDark ? appColors?.white : "#0F172A" },
                  ]}
                >
                  {selectedAccount?.bankName || "Bank"}
                </Text>
              </View>

              <View style={styles.detailRow}>
                <Text
                  style={[
                    styles.detailLabel,
                    { color: isDark ? "#94A3B8" : "#64748B" },
                  ]}
                >
                  Account Number
                </Text>
                <Text
                  style={[
                    styles.detailValue,
                    { color: isDark ? appColors?.white : "#0F172A" },
                  ]}
                >
                  {selectedAccount?.accountNumber || selectedAccount?.bankAccount || "N/A"}
                </Text>
              </View>

              <View style={styles.detailRow}>
                <Text
                  style={[
                    styles.detailLabel,
                    { color: isDark ? "#94A3B8" : "#64748B" },
                  ]}
                >
                  IFSC Code
                </Text>
                <Text
                  style={[
                    styles.detailValue,
                    { color: isDark ? appColors?.white : "#0F172A" },
                  ]}
                >
                  {selectedAccount?.ifscCode || selectedAccount?.ifsc || "N/A"}
                </Text>
              </View>

              <View style={styles.detailRow}>
                <Text
                  style={[
                    styles.detailLabel,
                    { color: isDark ? "#94A3B8" : "#64748B" },
                  ]}
                >
                  Phone Number
                </Text>
                <Text
                  style={[
                    styles.detailValue,
                    { color: isDark ? appColors?.white : "#0F172A" },
                  ]}
                >
                  {selectedAccount?.phone || selectedAccount?.phoneNumber || "N/A"}
                </Text>
              </View>
            </ScrollView>

            {/* Action Buttons */}
            <View style={styles.modalFooter}>
              <TouchableOpacity
                style={styles.editAccountBtn}
                onPress={() => {
                  const targetAcc = selectedAccount;
                  setSelectedAccount(null);
                  const cid = targetAcc?.clinicId || targetAcc?._id || targetAcc?.id;
                  const validCid = isValidObjectId(cid) ? String(cid).trim() : undefined;
                  navigation?.navigate("AddBankAccount", {
                    bankType: "bank",
                    accountData: targetAcc,
                    clinicId: validCid,
                    clinicIds: validCid ? [validCid] : undefined,
                    item: targetAcc,
                  });
                }}
              >
                <Text style={styles.editAccountBtnText}>Edit Account</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.closeModalBtnBottom}
                onPress={() => setSelectedAccount(null)}
              >
                <Text
                  style={[
                    styles.closeModalBtnBottomText,
                    { color: isDark ? "#94A3B8" : "#64748B" },
                  ]}
                >
                  Close
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </ScreenWrapper>
  );
};

export default BankAccounts;

const styles = StyleSheet.create({
  itemWrapper: {
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 8,
  },
  cardHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 4,
  },
  clinicName: {
    fontSize: textScale(18),
    fontWeight: "700",
  },
  statusTextContainer: {
    alignItems: "center",
    justifyContent: "center",
    marginTop: 12,
    marginBottom: 8,
  },
  bankSummary: {
    color: "#059669",
    fontSize: textScale(15),
    fontWeight: "600",
    fontStyle: "italic",
    textAlign: "center",
  },
  addLink: {
    color: "#007AFF",
    fontSize: textScale(15),
    fontWeight: "600",
    fontStyle: "italic",
    textDecorationLine: "underline",
    textAlign: "center",
  },
  arrowIcon: {
    width: 14,
    height: 14,
    resizeMode: "contain",
  },
  dividerLine: {
    height: 1,
    width: "100%",
    marginTop: 16,
  },
  contactUsBanner: {
    flexDirection: "row",
    width: "100%",
    justifyContent: "space-between",
    alignItems: "center",
    height: 56,
    backgroundColor: "rgba(255, 255, 255, 0.15)",
    paddingHorizontal: 24,
  },
  contactInfo: {
    flex: 1,
  },
  profileImageContainer: {
    position: "relative",
    width: 30,
    height: 30,
    overflow: "visible",
  },
  profileImage: {
    width: 30,
    height: 30,
    borderRadius: 15,
    resizeMode: "cover",
    borderWidth: 2,
    borderColor: appColors?.white || "#FFFFFF",
  },
  profileStatusIndicator: {
    position: "absolute",
    top: -2,
    left: -2,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: "#4CAF50",
    borderWidth: 2,
    borderColor: appColors?.white || "#FFFFFF",
  },
  contactTitle: {
    color: appColors?.white || "#FFFFFF",
    fontWeight: "600",
    fontSize: 15,
  },
  versionText: {
    color: appColors?.white || "#FFFFFF",
    fontWeight: "400",
    fontSize: 11,
    marginTop: 2,
  },
  mailIcon: {
    width: 38,
    height: 38,
    justifyContent: "center",
    alignItems: "center",
  },
  mailImage: {
    width: 32,
    height: 32,
    tintColor: "white",
    resizeMode: "contain",
  },

  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.55)",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
  },
  modalBackdropTouch: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
  },
  modalCard: {
    width: "100%",
    maxWidth: 400,
    borderRadius: 16,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.25,
    shadowRadius: 15,
    elevation: 8,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
    paddingBottom: 12,
  },
  modalTitle: {
    fontSize: textScale(20),
    fontWeight: "700",
  },
  closeModalBtn: {
    padding: 4,
  },
  modalVerifiedBadge: {
    backgroundColor: "#D1FAE5",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    alignSelf: "flex-start",
    marginBottom: 16,
  },
  modalVerifiedBadgeText: {
    color: "#065F46",
    fontWeight: "600",
    fontSize: textScale(13),
  },
  detailRow: {
    marginBottom: 14,
  },
  detailLabel: {
    fontSize: textScale(12),
    color: "#64748B",
    fontWeight: "500",
    textTransform: "uppercase",
    marginBottom: 2,
  },
  detailValue: {
    fontSize: textScale(16),
    fontWeight: "600",
  },
  modalFooter: {
    marginTop: 20,
    gap: 10,
  },
  editAccountBtn: {
    backgroundColor: "#007AFF",
    paddingVertical: 13,
    borderRadius: 10,
    alignItems: "center",
  },
  editAccountBtnText: {
    color: "#FFFFFF",
    fontSize: textScale(16),
    fontWeight: "700",
  },
  closeModalBtnBottom: {
    paddingVertical: 10,
    alignItems: "center",
  },
  closeModalBtnBottomText: {
    fontSize: textScale(15),
    fontWeight: "600",
  },
});
