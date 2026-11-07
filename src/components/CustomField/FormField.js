import isEqual from 'lodash/isEqual';
import PropTypes from 'prop-types';
import React, { useEffect, useRef, useState } from 'react';
import { Animated, StyleSheet, Text } from 'react-native';
import { TouchableHighlight } from 'react-native-gesture-handler';
import TextInputWrapper from './TextInputWrapper';
import { textScale } from '../../utils/responsiveStyle';

const FormField = ({
  handleChange,
  value,
  defaultValue,
  textInputId,
  label,
  textInputProps,
  autoOpen = false,
}) => {
  const textInputRef = useRef();
  const textInputOpacity = useRef(new Animated.Value(0)).current;
  const nameViewHeader = useRef(new Animated.Value(60)).current;
  const scaleFormField = useRef(new Animated.Value(0.85)).current;
  const [nameTapped, setNameTapped] = useState(false);
  const [nameEntered, setNameEntered] = useState(false);
  const [editValue, setEditValue] = useState(false);

  const _onBlur = () => {
    setNameTapped(false);
  };

  const _onTap = () => {
    setNameTapped(!nameTapped);
  };

  // Auto-open effect
  useEffect(() => {
    if (autoOpen && !nameTapped && !value) {
      setNameTapped(true);
    }
  }, [autoOpen]);

  useEffect(() => {
    if (nameTapped || defaultValue || autoOpen) {
      setEditValue(true);
      Animated.parallel([
        Animated.stagger(100, [
          Animated.timing(nameViewHeader, {
            toValue: 95,
            duration: 300,
          }),
          Animated.timing(textInputOpacity, {
            toValue: 1,
            duration: 300,
          }),
        ]),
        Animated.spring(scaleFormField, {
          toValue: 1,
          stiffness: 120,
          damping: 20,
          mass: 1,
          // useNativeDriver: true
        }),
      ]).start(() => {
        if (autoOpen && textInputRef.current) {
          textInputRef.current.focus();
        }
      });
    } else {
      setEditValue(false);
      if (value && value.length > 0) {
        setNameEntered(true);
        Animated.parallel([
          Animated.timing(nameViewHeader, {
            toValue: 60,
            duration: 300,
          }),
          Animated.spring(scaleFormField, {
            toValue: 0.95,
            stiffness: 120,
            damping: 20,
            mass: 1,
          }),
        ]).start();
      } else {
        setNameEntered(true);
        Animated.parallel([
          Animated.timing(nameViewHeader, {
            toValue: 50,
            duration: 300,
          }),
          Animated.timing(textInputOpacity, {
            toValue: 0,
            duration: 300,
          }),
          Animated.spring(scaleFormField, {
            toValue: 0.95,
            stiffness: 120,
            damping: 20,
            mass: 1,
          }),
        ]).start();
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nameTapped, defaultValue, autoOpen]);
  return (
    <TouchableHighlight underlayColor={'white'} onPress={_onTap}>
      <Animated.View
        style={[
          FormFieldStyles.formInputView,
          {
            height:
              textInputId === 'address' ||
              textInputId === 'dob' ||
              textInputId === 'speciality' ||
              textInputId === 'membership' ||
              textInputId === 'degree' ||
              textInputId === 'streamDetails' ||
              textInputId === 'about' ||
              textInputId === 'firstName' ||
              textInputId === 'lastName' ||
              textInputId === 'email' ||
              textInputId === 'personalContactNumber' ||
              textInputId === 'gender' ||
              textInputId === 'experience'
                ? 'auto'
                : nameViewHeader,
          },

          {
            transform: [
              {
                scale: scaleFormField,
              },
            ],
          },
        ]}
      >
        <Text style={FormFieldStyles.formLabel}>{label}</Text>
        {textInputId == 'address' ||
        textInputId == 'dob' ||
        textInputId == 'speciality' ||
        textInputId == 'membership' ? (
          value ? (
            <Text
              numberOfLines={3}
              style={{
                // marginTop: 10,
                paddingHorizontal: 10,
                // height: 40,
                fontSize: textScale(18),
              }}
            >
              {value}
            </Text>
          ) : null
        ) : (
          <TextInputWrapper
            ref={textInputRef}
            _onBlur={_onBlur}
            textInputId={textInputId}
            handleChange={handleChange}
            nameTapped={nameTapped}
            nameEntered={nameEntered}
            editValue={editValue}
            placeholder={label}
            value={value}
            defaultValue={defaultValue}
            textInputOpacity={textInputOpacity}
            textInputProps={textInputProps}
          />
        )}
      </Animated.View>
    </TouchableHighlight>
  );
};
const FormFieldStyles = StyleSheet.create({
  formInputView: {
    // borderWidth: 1,
    //borderColor: "#DBDBDB",
    padding: 12,
    borderRadius: 10,
    borderBottomColor: '#DBDBDB',
    borderBottomWidth: 1,
  },

  formLabel: {
    fontSize: textScale(16),
    lineHeight: 30,
    fontWeight: '600',
  },
});

FormField.propTypes = {
  _onBlur: PropTypes.func,
  nameTapped: PropTypes.bool,
  handleChange: PropTypes.func,
  nameViewHeader: PropTypes.any,
  value: PropTypes.string,
  nameEntered: PropTypes.bool,
  defaultValue: PropTypes.string,
  textInputId: PropTypes.string,
  autoOpen: PropTypes.bool,
};

FormField.defaultValue = {
  nameTapped: false,
  nameViewHeader: new Animated.Value(40),
  value: '',
  nameEntered: false,
  defaultValue: '',
  textInputId: '',
  autoOpen: false,
  _onBlur: () => {},
  handleChange: () => {},
};

const arePropsEqual = (prevProps, nextProps) => {
  const hasValueChanged = isEqual(prevProps.value, nextProps.value);
  return hasValueChanged;
};

export default React.memo(FormField, arePropsEqual);
