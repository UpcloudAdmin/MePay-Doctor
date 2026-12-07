import React, { useCallback, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useFocusEffect } from "@react-navigation/native";
import { updateProfileDraft } from "../../../features/doctor/doctorSlice";
import { getPostMethod } from "../../../utils/commonFunction";
import { useLocalization } from "../../../providers/LocalizationProvider";
import SelectListLayout from "./SelectListLayout";

const SelectCollege = ({ navigation, route }) => {
  const { t } = useLocalization();
  const dispatch = useDispatch();

  const profileDraft = useSelector((state) => state?.doctor?.profileDraft);
  const initialCollege =
    route?.params?.selectedCollege ||
    profileDraft?.selectedCollege ||
    profileDraft?.college ||
    "";

  const [collegeList, setCollegeList] = useState([]);
  const [selectCollege, setSelectCollege] = useState(initialCollege);
  const [searchCollege, setSearchCollege] = useState("");

  const collegeArr = getCollegeData(collegeList);
  const filteredCollegeArr = collegeArr.filter((item) =>
    (item.label || "").toLowerCase().includes(searchCollege.toLowerCase().trim())
  );

  useFocusEffect(
    useCallback(() => {
      getData();
    }, [])
  );

  const getData = async () => {
    try {
      const payload = { dropdownCode: "COLLEGE_LIST" };
      if (route?.params?.streamId || profileDraft?.streamId) {
        payload.primaryKey = [route?.params?.streamId || profileDraft?.streamId];
      }
      const response = await getPostMethod("/general/dropdown", payload);
      if (response?.dropdownData && Array.isArray(response.dropdownData)) {
        setCollegeList(response.dropdownData);
      } else if (
        response?.data?.dropdownData &&
        Array.isArray(response.data.dropdownData)
      ) {
        setCollegeList(response.data.dropdownData);
      } else if (response?.data && Array.isArray(response.data)) {
        setCollegeList(response.data);
      } else if (Array.isArray(response)) {
        setCollegeList(response);
      } else {
        setCollegeList([]);
      }
    } catch (err) {
      console.log("Error fetching collegelist", err);
    }
  };

  const handleSelectCollege = (collegeVal, collegeKey) => {
    setSelectCollege(collegeVal);
    dispatch(
      updateProfileDraft({
        selectedCollege: collegeVal,
        college: collegeVal,
        collegeId: collegeKey,
      })
    );
  };

  const handleSaveAndNavigate = (targetCollege) => {
    const finalCollege = targetCollege || selectCollege;
    const selectedItem = collegeArr.find(
      (item) => item.value === finalCollege || item.label === finalCollege
    );
    const collegeKey = selectedItem?.key || finalCollege;

    if (finalCollege) {
      dispatch(
        updateProfileDraft({
          selectedCollege: finalCollege,
          college: finalCollege,
          collegeId: collegeKey,
        })
      );
    }
    return { finalCollege, collegeKey };
  };

  const handleBack = () => {
    handleSaveAndNavigate(selectCollege);
    navigation?.goBack();
  };

  return (
    <SelectListLayout
      title={t("translation.collegeUniversity") || "College / University"}
      searchPlaceholder="Search your college / university"
      search={searchCollege}
      onSearchChange={setSearchCollege}
      data={filteredCollegeArr}
      isSelected={(item) => selectCollege === item?.value}
      onSelect={(item) => handleSelectCollege(item?.value, item?.key)}
      onBack={handleBack}
      saveDisabled={selectCollege === ""}
      onSave={() => {
        const { finalCollege, collegeKey } = handleSaveAndNavigate(selectCollege);
        navigation?.navigate("SelectYear", {
          selectedCollege: finalCollege,
          collegeId: collegeKey,
          selectedDegree: route?.params?.selectedDegree || profileDraft?.selectedDegree,
          degreeId: route?.params?.degreeId || profileDraft?.degreeId,
        });
      }}
    />
  );
};

export default SelectCollege;


const getCollegeData = (collegeDataList) => {
  let CollegeArr = [];
  if (!collegeDataList || !Array.isArray(collegeDataList)) return CollegeArr;
  for (let i = 0; i < collegeDataList.length; i++) {
    const item = collegeDataList[i];
    const label =
      item?.name ||
      item?.label ||
      item?.dropdownName ||
      item?.dropdownValue ||
      item?.value ||
      item?.title ||
      item?.collegeName;
    const key = item?.id || item?._id || item?.dropdownId || item?.key;

    if (label) {
      CollegeArr.push({ label: label, value: label, key: key || label });
    }
  }
  return CollegeArr;
};
