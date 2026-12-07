import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { updateProfileDraft } from "../../../features/doctor/doctorSlice";
import { getDegreeHit } from "../../../features/lookup/lookupSlice";
import { useLocalization } from "../../../providers/LocalizationProvider";
import SelectListLayout from "./SelectListLayout";

const SelectDegree = ({ navigation, route }) => {
  const { t } = useLocalization();
  const dispatch = useDispatch();

  const profileDraft = useSelector((state) => state?.doctor?.profileDraft);
  const initialDegree =
    route?.params?.selectedDegree ||
    profileDraft?.selectedDegree ||
    profileDraft?.degree ||
    "";

  const [selectDegree, setSelectDegree] = useState(initialDegree);
  const [searchDegree, setSearchDegree] = useState("");

  const DegreeState = useSelector((itm) => itm?.lookup?.degree || itm?.degree);

  useEffect(() => {
    const streamId = route?.params?.streamId || profileDraft?.streamId;
    if (streamId) dispatch(getDegreeHit(streamId));
  }, [dispatch, route?.params?.streamId, profileDraft?.streamId]);

  const degreeArr = getDegreeData(DegreeState);
  const filteredDegreeArr = degreeArr.filter((item) =>
    (item.label || "").toLowerCase().includes(searchDegree.toLowerCase().trim())
  );

  const handleSelectDegree = (degreeVal, degreeKey) => {
    setSelectDegree(degreeVal);
    dispatch(
      updateProfileDraft({
        selectedDegree: degreeVal,
        degree: degreeVal,
        degreeId: degreeKey,
      })
    );
  };

  const handleSaveAndNavigate = (targetDegree) => {
    const finalDegree = targetDegree || selectDegree;
    const selectedItem = degreeArr.find(
      (item) => item.value === finalDegree || item.label === finalDegree
    );
    const degreeKey = selectedItem?.key || finalDegree;

    if (finalDegree) {
      dispatch(
        updateProfileDraft({
          selectedDegree: finalDegree,
          degree: finalDegree,
          degreeId: degreeKey,
        })
      );
    }
    return { finalDegree, degreeKey };
  };

  const handleBack = () => {
    handleSaveAndNavigate(selectDegree);
    navigation?.goBack();
  };

  return (
    <SelectListLayout
      title={t("translation.selectDegree") || "Degree"}
      searchPlaceholder="Search your degree"
      search={searchDegree}
      onSearchChange={setSearchDegree}
      data={filteredDegreeArr}
      isSelected={(item) => selectDegree === item?.value}
      onSelect={(item) => handleSelectDegree(item?.value, item?.key)}
      onBack={handleBack}
      saveDisabled={selectDegree === ""}
      onSave={() => {
        const { finalDegree, degreeKey } = handleSaveAndNavigate(selectDegree);
        navigation?.navigate("SelectCollege", {
          selectedDegree: finalDegree,
          degreeId: degreeKey,
          streamId: route?.params?.streamId || profileDraft?.streamId,
        });
      }}
    />
  );
};

export default SelectDegree;


const getDegreeData = (DegreeState) => {
  let DegreeArr = [];
  if (!DegreeState?.data || !Array.isArray(DegreeState.data)) return DegreeArr;
  for (let i = 0; i < DegreeState.data.length; i++) {
    const label = DegreeState.data[i]?.name || DegreeState.data[i]?.label;
    const key = DegreeState.data[i]?.id || DegreeState.data[i]?._id || label;
    if (label) {
      DegreeArr.push({ label: label, value: label, key: key });
    }
  }
  return DegreeArr;
};
