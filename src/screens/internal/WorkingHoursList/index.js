/* @refresh reset */
import React, { useEffect, useState, useMemo, useCallback } from "react";
import {
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
    Image,
    FlatList,
    Platform,
    ActivityIndicator,
} from "react-native";
import { useDispatch, useSelector } from "react-redux";
import ScreenWrapper from "../../../components/ScreenWrapper";
import { appColors } from "../../../utils/appColors";
import { textScale } from "../../../utils/responsiveStyle";
import { imagePath } from "../../../utils/imagePath";
import { getClinicProfileHit } from "../../../features/clinic/clinicSlice";
import CustomLoader from "../../../components/customLoader";
import { BlurView } from "@react-native-community/blur";
import { useAppCommonDataProvider } from "../../../navigation/AppCommonDataProvider";
import { useLocalization } from "../../../providers/LocalizationProvider";
import { getAppVersion } from "../../../utils/appVersionHelper";
import { getProfileImageSource } from "../../../utils/profileImageHelper";
import moment from "moment";
import { getApiMethod, openSupportEmail } from "../../../utils/commonFunction";

const daysOrder = [
    "monday",
    "tuesday",
    "wednesday",
    "thursday",
    "friday",
    "saturday",
    "sunday",
];

const days = [
    "sunday",
    "monday",
    "tuesday",
    "wednesday",
    "thursday",
    "friday",
    "saturday",
];

const capitalizeFirstLetter = (text) =>
    text.charAt(0).toUpperCase() + text.slice(1);

const formatTimeToAMPM = (time) => {
    if (!time) return "";
    let dateTime;
    if (typeof time === "string") {
        dateTime = moment(time, ["hh:mm A", "HH:mm:ss", "HH:mm"]);
    } else if (time instanceof Date) {
        dateTime = moment(time);
    } else {
        return "";
    }
    if (!dateTime.isValid()) return time;
    return dateTime.format("h:mm A");
};

const getHolidaysList = (clinic) => {
    if (!clinic || !clinic.holidays) return [];
    if (Array.isArray(clinic.holidays)) {
        return clinic.holidays.map(d => d.trim().toLowerCase());
    }
    if (typeof clinic.holidays === "string") {
        return clinic.holidays.split(",").map(d => d.trim().toLowerCase());
    }
    return [];
};

const getGroupedWorkingHours = (clinicHours, holidaysList) => {
    if (!clinicHours) return [];
    
    const dayStatusMap = {};
    daysOrder.forEach((day) => {
        if (holidaysList.includes(day.toLowerCase())) {
            dayStatusMap[day] = "Closed";
            return;
        }
        
        const dayData = clinicHours[day];
        if (!dayData) {
            dayStatusMap[day] = "Closed";
            return;
        }
        
        const s1 = dayData.session1;
        const s2 = dayData.session2;
        const s3 = dayData.session3;
        const parts = [];
        
        if (s1 && s1.start && s1.end) {
            parts.push(`${formatTimeToAMPM(s1.start)} - ${formatTimeToAMPM(s1.end)}`);
        }
        if (s2 && s2.start && s2.end) {
            parts.push(`${formatTimeToAMPM(s2.start)} - ${formatTimeToAMPM(s2.end)}`);
        }
        if (s3 && s3.start && s3.end) {
            parts.push(`${formatTimeToAMPM(s3.start)} - ${formatTimeToAMPM(s3.end)}`);
        }
        
        if (parts.length > 0) {
            dayStatusMap[day] = parts.join(" | ");
        } else {
            dayStatusMap[day] = "Closed";
        }
    });
    
    const groups = [];
    let currentGroup = null;
    
    daysOrder.forEach((day) => {
        const status = dayStatusMap[day];
        if (status === "Closed") {
            if (currentGroup) {
                groups.push(currentGroup);
                currentGroup = null;
            }
            return;
        }
        
        if (currentGroup && currentGroup.status === status) {
            currentGroup.days.push(day);
        } else {
            if (currentGroup) {
                groups.push(currentGroup);
            }
            currentGroup = {
                days: [day],
                status: status
            };
        }
    });
    
    if (currentGroup) {
        groups.push(currentGroup);
    }
    
    return groups.map(group => {
        let dayLabel = "";
        if (group.days.length === 1) {
            dayLabel = capitalizeFirstLetter(group.days[0]);
        } else if (group.days.length === 2) {
            dayLabel = `${capitalizeFirstLetter(group.days[0])} - ${capitalizeFirstLetter(group.days[1])}`;
        } else {
            dayLabel = `${capitalizeFirstLetter(group.days[0])} - ${capitalizeFirstLetter(group.days[group.days.length - 1])}`;
        }
        return {
            dayLabel,
            statusText: group.status
        };
    });
};

import { getTimeBasedHeaderColor } from "../../../utils/timeColorHelper";

const WorkingHoursList = ({ navigation }) => {
    const dispatch = useDispatch();
    const { colorScheme, headerColor } = useAppCommonDataProvider();
    const effectiveHeaderColor = headerColor || getTimeBasedHeaderColor();
    const { t } = useLocalization();
    const clinicProfileState = useSelector(
        (state) => state?.clinic?.clinicProfile || state?.getClinicProfile || {}
    );
    const { data: clinicList, isLoading } = clinicProfileState;
    const profileState = useSelector((store) => store?.profile?.profile || store?.getProfile || {});
    const { data: getProfileData } = profileState;

    const [appVersion, setAppVersion] = useState("v 1.0");
    const backgroundColor = effectiveHeaderColor;
    const [imageError, setImageError] = useState(false);
    const [expandedClinicId, setExpandedClinicId] = useState(null);
    const [workingHoursMap, setWorkingHoursMap] = useState({});
    const [loadingHoursMap, setLoadingHoursMap] = useState({});

    const getBackgroundColor = useCallback(() => {
        return effectiveHeaderColor;
    }, [effectiveHeaderColor]);

    const getContentBackgroundColor = useCallback(() => {
        return colorScheme === "light" ? appColors?.white : appColors?.black;
    }, [colorScheme]);

    const getTextColor = useCallback(() => {
        return colorScheme === "light" ? appColors?.black : appColors?.white;
    }, [colorScheme]);

    useEffect(() => {
        const fetchAppVersion = async () => {
            const version = await getAppVersion();
            setAppVersion(version);
        };

        fetchAppVersion();
    }, []);

    useEffect(() => {
        dispatch(getClinicProfileHit());
    }, [dispatch]);

    useEffect(() => {
        if (!isLoading && Array.isArray(clinicList) && clinicList.length === 1) {
            const singleClinic = clinicList[0];
            navigation.replace("WorkingHours", {
                clinicId: singleClinic._id || singleClinic.id,
                clinicName: singleClinic.clinicName || singleClinic.name,
            });
        }
    }, [clinicList, isLoading, navigation]);

    const profileImageSource = useMemo(() => {
        return getProfileImageSource(getProfileData);
    }, [getProfileData]);

    const fetchWorkingHoursForClinic = async (clinicId) => {
        setLoadingHoursMap((prev) => ({ ...prev, [clinicId]: true }));
        try {
            let transformedData = {};

            // 1. Try single clinic overall query first
            try {
                const overallRes = await getApiMethod(`/doctor/get-working-hours?clinicId=${clinicId}`);
                if (overallRes && (overallRes.status === "success" || overallRes.statusCode === 200 || overallRes.data)) {
                    const rawData = overallRes.data || overallRes;
                    const hoursObj =
                        rawData.workingHours ||
                        (typeof rawData === "object" && !Array.isArray(rawData) ? rawData : null);

                    if (hoursObj && typeof hoursObj === "object") {
                        days.forEach((day) => {
                            const dayLower = day.toLowerCase();
                            if (hoursObj[dayLower] || hoursObj[day]) {
                                transformedData[dayLower] = hoursObj[dayLower] || hoursObj[day];
                            }
                        });
                    }
                }
            } catch (errOverall) {
                console.log("Overall working hours fetch skipped:", errOverall?.message);
            }

            // 2. Fallback to day-by-day fetch if overall is empty
            if (Object.keys(transformedData).length === 0) {
                const startOfWeek = moment().startOf("week");
                const fetchPromises = days.map((day, index) => {
                    const dateStr = startOfWeek
                        .clone()
                        .add(index, "days")
                        .format("YYYY-MM-DD");
                    const apiUrl = `/doctor/get-working-hours?clinicId=${clinicId}&date=${dateStr}`;
                    return getApiMethod(apiUrl).then((response) => ({ day, response }));
                });

                const results = await Promise.all(fetchPromises);

                results.forEach(({ day, response }) => {
                    if (
                        response &&
                        (response.status === "success" || response.data)
                    ) {
                        const dayLower = day.toLowerCase();
                        if (Array.isArray(response.data)) {
                            transformedData[dayLower] = {};
                            response.data.slice(0, 3).forEach((sessionData, index) => {
                                const sessionKey = `session${index + 1}`;
                                const sessionKeys = Object.keys(sessionData);
                                if (sessionKeys.length > 0) {
                                    const actualSessionKey = sessionKeys[0];
                                    transformedData[dayLower][sessionKey] =
                                        sessionData[actualSessionKey];
                                }
                            });
                        } else if (response.data && typeof response.data === "object") {
                            const dayHours = response.data.workingHours
                                ? response.data.workingHours[dayLower]
                                : response.data[dayLower];
                            if (dayHours) {
                                transformedData[dayLower] = dayHours;
                            }
                        }
                    }
                });
            }

            setWorkingHoursMap((prev) => ({ ...prev, [clinicId]: transformedData }));
        } catch (error) {
            console.error("Error fetching working hours for clinic:", clinicId, error);
        } finally {
            setLoadingHoursMap((prev) => ({ ...prev, [clinicId]: false }));
        }
    };

    const toggleExpandClinic = async (clinicId) => {
        if (expandedClinicId === clinicId) {
            setExpandedClinicId(null);
        } else {
            setExpandedClinicId(clinicId);
            if (!workingHoursMap[clinicId]) {
                await fetchWorkingHoursForClinic(clinicId);
            }
        }
    };

    const renderClinicItem = ({ item }) => {
        const itemId = item._id || item.id;
        const isExpanded = expandedClinicId === itemId;
        const isLoadingHours = loadingHoursMap[itemId];
        const clinicHours = workingHoursMap[itemId];
        const holidaysList = getHolidaysList(item);
        const groupedHours = getGroupedWorkingHours(clinicHours, holidaysList);

        return (
            <View style={styles.clinicItemContainer}>
                <TouchableOpacity
                    style={styles.clinicItemHeader}
                    onPress={() => toggleExpandClinic(itemId)}
                    activeOpacity={0.7}
                >
                    <Text style={[styles.clinicName, { color: getTextColor() }]}>
                        {item.clinicName || item.name}
                    </Text>
                    <Image
                        source={imagePath.chevron}
                        style={[
                            styles.arrowIcon,
                            {
                                tintColor: getTextColor(),
                                transform: [{ rotate: "-90deg" }], // Always points right as per mockup
                            },
                        ]}
                    />
                </TouchableOpacity>

                {isExpanded && (
                    <>
                        <View style={styles.separator} />
                        <View style={styles.expandedContent}>
                            {isLoadingHours ? (
                                <View style={styles.loadingContainer}>
                                    <ActivityIndicator size="small" color={appColors.blue} />
                                </View>
                            ) : (
                                <View style={styles.hoursList}>
                                    {groupedHours.map((group, index) => (
                                        <View key={index} style={styles.hourGroup}>
                                            <View style={styles.dayLabelContainer}>
                                                <Text
                                                    style={[
                                                        styles.dayLabel,
                                                        {
                                                            color:
                                                                colorScheme === "light"
                                                                    ? "#666666"
                                                                    : "#A0A0A0",
                                                        },
                                                    ]}
                                                >
                                                    {group.dayLabel}
                                                </Text>
                                            </View>
                                            <View style={styles.sessionsRow}>
                                                {group.statusText
                                                    .split(" | ")
                                                    .map((session, sIdx) => (
                                                        <Text key={sIdx} style={styles.sessionText}>
                                                            {session}
                                                        </Text>
                                                    ))}
                                            </View>
                                        </View>
                                    ))}
                                    {groupedHours.length === 0 && (
                                        <Text
                                            style={[
                                                styles.noHoursText,
                                                {
                                                    color:
                                                        colorScheme === "light"
                                                            ? "#999999"
                                                            : "#666666",
                                                },
                                            ]}
                                        >
                                            No working hours configured.
                                        </Text>
                                    )}

                                    <TouchableOpacity
                                        style={styles.editButton}
                                        onPress={() =>
                                            navigation.navigate("WorkingHours", {
                                                clinicId: itemId,
                                                clinicName: item.clinicName || item.name,
                                            })
                                        }
                                    >
                                        <Text style={styles.editButtonText}>Edit Working Hours</Text>
                                    </TouchableOpacity>
                                </View>
                            )}
                        </View>
                    </>
                )}
            </View>
        );
    };

    return (
        <ScreenWrapper statusBarColor={getBackgroundColor()}>
            <View
                style={[styles.container, { backgroundColor: getBackgroundColor() }]}
            >
                <View style={styles.headerContainer}>
                    <View style={styles.headerTop}>
                        <View style={styles.headerTitleContainer}>
                            <TouchableOpacity
                                onPress={() => {
                                    if (navigation?.canGoBack()) {
                                        navigation.goBack();
                                    } else {
                                        navigation?.navigate("TabNavigator", { screen: "Profile" });
                                    }
                                }}
                                style={{ marginLeft: 20 }}
                            >
                                <Image
                                    source={imagePath.back}
                                    style={{
                                        width: 24,
                                        height: 24,
                                        resizeMode: "contain",
                                    }}
                                />
                            </TouchableOpacity>
                            <Text style={styles.headerTitle}>{t("translation.Working_Hours") || "Working Hours"}</Text>
                        </View>
                        <View style={styles.headerActions}>
                            <TouchableOpacity
                                onPress={() => {
                                    navigation?.navigate("SettingScreen");
                                }}
                            >
                                <Image source={imagePath.settings} />
                            </TouchableOpacity>
                            <TouchableOpacity
                                onPress={() =>
                                    navigation?.navigate("TabNavigator", {
                                        screen: "Display Profile",
                                    })
                                }
                                style={styles.profileImageContainer}
                            >
                                <Image
                                    source={
                                        imageError ? imagePath.demoProfile : profileImageSource
                                    }
                                    accessibilityLabel="Profile picture"
                                    style={styles.profileImage}
                                    resizeMode="cover"
                                    onError={() => setImageError(true)}
                                />
                                <View style={styles.profileStatusIndicator} />
                            </TouchableOpacity>
                        </View>
                    </View>

                    <TouchableOpacity activeOpacity={0.7} onPress={() => openSupportEmail()}>
                        {Platform.OS === "ios" ? (
                            <BlurView
                                blurType="light"
                                blurAmount={10}
                                reducedTransparencyFallbackColor="white"
                                style={styles.blurContainer}
                            >
                                <View style={styles.contactInfo}>
                                    <Text style={styles.contactTitle}>
                                        {t("translation.Contact_us")}
                                    </Text>
                                    <Text style={styles.versionText}>{appVersion}</Text>
                                </View>
                                <View style={styles.mailIcon}>
                                    <Image source={imagePath.mail} style={styles.mailImage} />
                                </View>
                            </BlurView>
                        ) : (
                            <View style={[styles.blurContainer, styles.androidBlurContainer]}>
                                <View style={styles.contactInfo}>
                                    <Text style={styles.contactTitle}>
                                        {t("translation.Contact_us")}
                                    </Text>
                                    <Text style={styles.versionText}>{appVersion}</Text>
                                </View>
                                <View style={styles.mailIcon}>
                                    <Image source={imagePath.mail} style={styles.mailImage} />
                                </View>
                            </View>
                        )}
                    </TouchableOpacity>
                </View>
            </View>
            <View
                style={[
                    styles.contentContainer,
                    { backgroundColor: getContentBackgroundColor() },
                ]}
            >
                {isLoading ? (
                    <CustomLoader />
                ) : (
                    <FlatList
                        data={clinicList}
                        renderItem={renderClinicItem}
                        keyExtractor={(item, index) => item._id || item.id || String(index)}
                        contentContainerStyle={styles.listContent}
                        ItemSeparatorComponent={() => <View style={styles.separator} />}
                    />
                )}
            </View>
        </ScreenWrapper>
    );
};

const styles = StyleSheet.create({
    container: {},
    headerContainer: {
        justifyContent: "space-between",
    },
    headerTop: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingTop: 5,
        height: 64,
    },
    headerTitleContainer: {
        flexDirection: "row",
        alignItems: "center",
    },
    headerTitle: {
        fontSize: textScale(25), // Adjusted for space
        paddingLeft: 10,
        color: appColors?.white,
        fontWeight: "600",
    },
    headerActions: {
        flexDirection: "row",
        alignItems: "center",
        gap: 16,
        marginRight: 24,
    },
    blurContainer: {
        flexDirection: "row",
        width: "100%",
        justifyContent: "space-between",
        alignItems: "center",
        height: 64,
        marginBottom: 0,
    },
    androidBlurContainer: {
        backgroundColor: "rgba(255, 255, 255, 0.15)",
        borderRadius: 0,
    },
    contactInfo: {
        flex: 1,
    },
    contactTitle: {
        color: appColors?.white,
        fontWeight: "600",
        fontSize: 15,
        marginLeft: 30,
    },
    versionText: {
        color: appColors?.white,
        fontWeight: "400",
        fontSize: 10,
        marginLeft: 30,
    },
    mailIcon: {
        paddingRight: 15,
        width: 30,
        height: 30,
    },
    mailImage: {
        tintColor: "white",
    },
    contentContainer: {
        flex: 1,
    },
    clinicItemContainer: {
        width: "100%",
    },
    clinicItemHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingVertical: 20,
        paddingHorizontal: 25,
    },
    clinicName: {
        fontSize: textScale(16),
        fontWeight: "500",
    },
    arrowIcon: {
        width: 15,
        height: 15,
    },
    separator: {
        height: 1,
        backgroundColor: "#E0E0E0",
        marginHorizontal: 25,
    },
    listContent: {
        paddingBottom: 20,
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
    expandedContent: {
        paddingHorizontal: 25,
        paddingBottom: 20,
        paddingTop: 15,
    },
    loadingContainer: {
        paddingVertical: 10,
        alignItems: "center",
    },
    hoursList: {
        width: "100%",
    },
    hourGroup: {
        marginBottom: 12,
    },
    dayLabelContainer: {
        borderBottomWidth: 1,
        borderBottomColor: "#E0E0E0",
        alignSelf: "flex-start",
        paddingBottom: 4,
        marginBottom: 8,
        marginTop: 12,
    },
    dayLabel: {
        fontSize: textScale(14),
        fontWeight: "500",
    },
    sessionsRow: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 24,
    },
    sessionText: {
        fontSize: textScale(16),
        fontWeight: "600",
        color: appColors.blue,
    },
    noHoursText: {
        fontSize: textScale(14),
        fontStyle: "italic",
        marginVertical: 10,
    },
    editButton: {
        marginTop: 15,
        alignSelf: "flex-start",
        paddingVertical: 8,
        paddingHorizontal: 16,
        borderRadius: 6,
        borderWidth: 1,
        borderColor: appColors.blue,
    },
    editButtonText: {
        fontSize: textScale(14),
        color: appColors.blue,
        fontWeight: "600",
    },
});

export default WorkingHoursList;
