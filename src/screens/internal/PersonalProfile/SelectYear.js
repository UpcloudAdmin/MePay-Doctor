import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { addEducation, updateProfileDraft } from "../../../features/doctor/doctorSlice";
import { useLocalization } from "../../../providers/LocalizationProvider";
import SelectListLayout from "./SelectListLayout";

const SelectYear = ({ navigation, route }) => {
  const { t } = useLocalization();
  const dispatch = useDispatch();

  const profileDraft = useSelector((state) => state?.doctor?.profileDraft);
  const initialYear =
    route?.params?.selectedYear ||
    route?.params?.year ||
    profileDraft?.year ||
    profileDraft?.selectedYear ||
    "";

  const [select, setSelect] = useState(initialYear);
  const [searchYear, setSearchYear] = useState("");

  // Latest year first, back to 1970
  const currentYear = new Date().getFullYear();
  const items = Array.from({ length: currentYear - 1970 + 1 }, (_, i) => String(currentYear - i));

  const filteredItems = items.filter((y) => y.includes(searchYear.trim()));

  const handleSelectYear = (yearVal) => {
    setSelect(yearVal);
    dispatch(
      updateProfileDraft({
        year: yearVal,
        selectedYear: yearVal,
      })
    );
  };

  const handleSaveAndNavigate = (targetYear) => {
    const finalYear = targetYear || select;
    const collegeName =
      route?.params?.selectedCollege || profileDraft?.selectedCollege || "";
    const degreeName =
      route?.params?.selectedDegree || profileDraft?.selectedDegree || "";

    if (finalYear) {
      dispatch(
        updateProfileDraft({
          year: finalYear,
          selectedYear: finalYear,
        })
      );
      if (collegeName || degreeName) {
        const newEdu = {
          name: collegeName,
          degree: degreeName,
          year: finalYear,
          collegeId: route?.params?.collegeId || profileDraft?.collegeId,
          degreeId: route?.params?.degreeId || profileDraft?.degreeId,
          // Set by the Qualification screen when an existing entry is being edited
          editIndex: profileDraft?.editIndex,
        };
        dispatch(addEducation(newEdu));
        dispatch(updateProfileDraft({ editIndex: null }));
      }
    }
  };

  // Back only keeps the pick in the draft; the entry is added on Save
  const handleBack = () => {
    if (select) dispatch(updateProfileDraft({ year: select, selectedYear: select }));
    navigation?.goBack();
  };

  return (
    <SelectListLayout
      title={t("translation.yearOfPassing") || "Year of Passing"}
      searchPlaceholder="Search year of passing"
      search={searchYear}
      onSearchChange={setSearchYear}
      searchKeyboardType="number-pad"
      data={filteredItems.map((y) => ({ key: y, label: y }))}
      isSelected={(item) => select === item.key}
      onSelect={(item) => handleSelectYear(item.key)}
      onBack={handleBack}
      saveDisabled={select === ""}
      onSave={() => {
        handleSaveAndNavigate(select);
        // pop: go back to the Education screen already in the stack (React Navigation 7
        // pushes a new copy otherwise, which hides the change from its "changed" check)
        navigation?.navigate(
          "Qualification",
          {
            selectedYear: select,
            selectedCollege: route?.params?.selectedCollege || profileDraft?.selectedCollege,
            selectedDegree: route?.params?.selectedDegree || profileDraft?.selectedDegree,
            collegeId: route?.params?.collegeId || profileDraft?.collegeId,
            degreeId: route?.params?.degreeId || profileDraft?.degreeId,
            // Tells the Education screen an entry was added, even if it opens fresh
            educationAddedAt: Date.now(),
          },
          { merge: true, pop: true }
        );
      }}
    />
  );
};

export default SelectYear;

