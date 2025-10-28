import React from 'react';
import { View, Text, TextInput, StyleSheet, TextInputProps } from 'react-native';
import designSystem from '../../design-system/design';

interface FormInputProps extends TextInputProps {
  label: string;
  error?: string;
  required?: boolean;
  containerStyle?: any;
}

const FormInput: React.FC<FormInputProps> = ({
  label,
  error,
  required,
  containerStyle,
  style,
  ...props
}) => {
  return (
    <View style={[styles.container, containerStyle]}>
      <Text style={styles.label}>
        {label}
        {required && <Text style={styles.required}> *</Text>}
      </Text>
      <TextInput
        style={[
          styles.input,
          error ? styles.inputError : null,
          style
        ]}
        placeholderTextColor={designSystem.textWeak}
        {...props}
      />
      {error && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 20,
  },
  label: {
    fontFamily: 'Poppins-SemiBold',
    fontSize: 14,
    color: designSystem.textStrong,
    marginBottom: 8,
  },
  required: {
    color: '#e74c3c',
  },
  input: {
    borderWidth: 1,
    borderColor: designSystem.border,
    borderRadius: 8,
    paddingHorizontal: 15,
    paddingVertical: 12,
    fontSize: 16,
    color: designSystem.textStrong,
    backgroundColor: designSystem.cardColor,
    fontFamily: 'Poppins-Regular',
  },
  inputError: {
    borderColor: '#e74c3c',
    backgroundColor: designSystem.cardColor,
  },
  errorText: {
    color: '#e74c3c',
    fontSize: 12,
    fontFamily: 'Poppins-Regular',
    marginTop: 4,
  },
});

export default FormInput;
