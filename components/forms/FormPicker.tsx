import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Modal, FlatList } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import designSystem from '../../design-system/design';

interface PickerOption {
  label: string;
  value: any;
}

interface FormPickerProps {
  label: string;
  options: PickerOption[];
  selectedValue?: any;
  onValueChange: (value: any) => void;
  error?: string;
  required?: boolean;
  placeholder?: string;
  containerStyle?: any;
}

const FormPicker: React.FC<FormPickerProps> = ({
  label,
  options,
  selectedValue,
  onValueChange,
  error,
  required,
  placeholder = "Select an option",
  containerStyle,
}) => {
  const [modalVisible, setModalVisible] = useState(false);

  const selectedOption = options.find(option => option.value === selectedValue);

  const handleSelect = (value: any) => {
    onValueChange(value);
    setModalVisible(false);
  };

  return (
    <View style={[styles.container, containerStyle]}>
      <Text style={styles.label}>
        {label}
        {required && <Text style={styles.required}> *</Text>}
      </Text>
      
      <TouchableOpacity
        style={[
          styles.picker,
          error ? styles.pickerError : null,
        ]}
        onPress={() => setModalVisible(true)}
      >
        <Text style={[
          styles.pickerText,
          !selectedOption ? styles.placeholderText : null
        ]}>
          {selectedOption ? selectedOption.label : placeholder}
        </Text>
        <MaterialIcons 
          name="arrow-drop-down" 
          size={24} 
          color={designSystem.textWeak} 
        />
      </TouchableOpacity>
      
      {error && <Text style={styles.errorText}>{error}</Text>}

      <Modal
        transparent={true}
        visible={modalVisible}
        animationType="fade"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{label}</Text>
              <TouchableOpacity
                onPress={() => setModalVisible(false)}
                style={styles.closeButton}
              >
                <MaterialIcons name="close" size={24} color={designSystem.textStrong} />
              </TouchableOpacity>
            </View>
            
            <FlatList
              data={options}
              keyExtractor={(item, index) => `${item.value}-${index}`}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[
                    styles.option,
                    item.value === selectedValue ? styles.selectedOption : null
                  ]}
                  onPress={() => handleSelect(item.value)}
                >
                  <Text style={[
                    styles.optionText,
                    item.value === selectedValue ? styles.selectedOptionText : null
                  ]}>
                    {item.label}
                  </Text>
                  {item.value === selectedValue && (
                    <MaterialIcons 
                      name="check" 
                      size={20} 
                      color={designSystem.primaryColor} 
                    />
                  )}
                </TouchableOpacity>
              )}
            />
          </View>
        </View>
      </Modal>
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
  picker: {
    borderWidth: 1,
    borderColor: designSystem.border,
    borderRadius: 8,
    paddingHorizontal: 15,
    paddingVertical: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: designSystem.cardColor,
  },
  pickerError: {
    borderColor: '#e74c3c',
  },
  pickerText: {
    fontSize: 16,
    color: designSystem.textStrong,
    fontFamily: 'Poppins-Regular',
    flex: 1,
  },
  placeholderText: {
    color: designSystem.textWeak,
  },
  errorText: {
    color: '#e74c3c',
    fontSize: 12,
    fontFamily: 'Poppins-Regular',
    marginTop: 4,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: designSystem.backgroundColor,
    borderRadius: 12,
    width: '100%',
    maxHeight: '70%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: designSystem.cardColor,
  },
  modalTitle: {
    fontSize: 18,
    fontFamily: 'Poppins-SemiBold',
    color: designSystem.textStrong,
  },
  closeButton: {
    padding: 4,
  },
  option: {
    paddingHorizontal: 20,
    paddingVertical: 15,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: designSystem.cardColor,
  },
  selectedOption: {
    backgroundColor: designSystem.cardColor,
  },
  optionText: {
    fontSize: 16,
    fontFamily: 'Poppins-Regular',
    color: designSystem.textStrong,
    flex: 1,
  },
  selectedOptionText: {
    color: designSystem.primaryColor,
    fontFamily: 'Poppins-SemiBold',
  },
});

export default FormPicker;
