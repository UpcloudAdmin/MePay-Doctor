import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { getStreamHit } from "../../../features/lookup/lookupSlice";
import { updateProfileDraft } from "../../../features/doctor/doctorSlice";
import { useLocalization } from "../../../providers/LocalizationProvider";
import SelectListLayout from "./SelectListLayout";

const SelectStream = ({ navigation, route }) => {
  const { t } = useLocalization();
  const dispatch = useDispatch();
  const [search, setSearch] = useState("");

  const profileDraft = useSelector((state) => state?.doctor?.profileDraft);

  const [selectedStream, setSelectedStream] = useState(() => {
    if (route?.params?.selectedStream) {
      return { id: route?.params?.streamId, name: route?.params?.selectedStream };
    }
    if (profileDraft?.selectedStream || profileDraft?.stream) {
      return {
        id: profileDraft?.streamId,
        name: profileDraft?.selectedStream || profileDraft?.stream,
      };
    }
    return null;
  });

  const StreamState = useSelector(
    (state) => state?.lookup?.stream?.data || state?.stream?.data || []
  );

  useEffect(() => {
    dispatch(getStreamHit());
  }, [dispatch]);

  const rawList = Array.isArray(StreamState)
    ? StreamState
    : Array.isArray(StreamState?.data)
    ? StreamState.data
    : [];

  const streamList = rawList.map((item) => {
    if (typeof item === "object") {
      return {
        id: item?.id || item?._id || item?.key,
        name: item?.name || item?.label || item?.title,
      };
    }
    return { id: String(item), name: String(item) };
  });

  const filteredList = streamList.filter((item) =>
    String(item.name || "").toLowerCase().includes(search.toLowerCase())
  );

  const handleSelectStreamItem = (item) => {
    setSelectedStream(item);
    dispatch(
      updateProfileDraft({
        selectedStream: item?.name,
        stream: item?.name,
        streamId: item?.id,
      })
    );
  };

  const handleBack = () => {
    if (selectedStream) {
      dispatch(
        updateProfileDraft({
          selectedStream: selectedStream?.name,
          stream: selectedStream?.name,
          streamId: selectedStream?.id,
        })
      );
    }
    navigation?.goBack();
  };

  return (
    <SelectListLayout
      title={t("translation.selectStream") || "Select Stream"}
      searchPlaceholder="Search your stream"
      search={search}
      onSearchChange={setSearch}
      data={filteredList.map((item) => ({ ...item, key: item.id, label: item.name }))}
      isSelected={(item) => selectedStream?.id === item.id || selectedStream?.name === item.name}
      onSelect={handleSelectStreamItem}
      onBack={handleBack}
      saveDisabled={!selectedStream}
      onSave={() => {
        if (selectedStream) {
          dispatch(
            updateProfileDraft({
              selectedStream: selectedStream?.name,
              stream: selectedStream?.name,
              streamId: selectedStream?.id,
            })
          );
        }
        navigation.navigate("SelectDegree", {
          streamId: selectedStream?.id,
          selectedStream: selectedStream?.name,
        });
      }}
    />
  );
};

export default SelectStream;

