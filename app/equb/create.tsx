import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  SafeAreaView,
  PermissionsAndroid,
  Platform,
} from 'react-native';
import { router } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import * as Contacts from 'expo-contacts';
import designSystem from '../../design-system/design';
import FormInput from '../../components/forms/FormInput';
import FormPicker from '../../components/forms/FormPicker';
import { createEqub } from '../../services/equbServices';

interface Contact {
  id: string;
  name: string;
  phoneNumber: string;
}

interface FormData {
  name: string;
  price: string;
  round: string;
  customDays?: string;
  roundCycle: string;
  equbParticipators: string[];
  startDate?: string;
}

interface FormErrors {
  name?: string;
  price?: string;
  round?: string;
  customDays?: string;
  roundCycle?: string;
  equbParticipators?: string;
}

const CreateEqubScreen = () => {
  const [formData, setFormData] = useState<FormData>({
    name: '',
    price: '',
    round: '',
    roundCycle: '',
    equbParticipators: [],
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [loading, setLoading] = useState(false);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [loadingContacts, setLoadingContacts] = useState(true);

  const roundOptions = [
    { label: 'Daily', value: 'daily' },
    { label: 'Weekly', value: 'weekly' },
    { label: 'Monthly', value: 'monthly' },
    { label: 'Custom Days', value: 'custom' },
  ];

  useEffect(() => {
    loadContacts();
  }, []);

  const requestContactsPermission = async () => {
    if (Platform.OS === 'android') {
      const { status } = await Contacts.requestPermissionsAsync();
      return status === 'granted';
    } else {
      const { status } = await Contacts.requestPermissionsAsync();
      return status === 'granted';
    }
  };

  const loadContacts = async () => {
    try {
      const hasPermission = await requestContactsPermission();
      if (!hasPermission) {
        Alert.alert(
          'Permission Required',
          'Please grant contacts permission to select participants from your contacts.',
          [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Settings', onPress: () => Contacts.requestPermissionsAsync() }
          ]
        );
        setLoadingContacts(false);
        return;
      }

      const { data } = await Contacts.getContactsAsync({
        fields: [Contacts.Fields.Name, Contacts.Fields.PhoneNumbers],
      });

      if (data.length > 0) {
        const formattedContacts: Contact[] = data
          .filter(contact => contact.name && contact.phoneNumbers && contact.phoneNumbers.length > 0)
          .map(contact => ({
            id: contact.id || Math.random().toString(),
            name: contact.name || 'Unknown',
            phoneNumber: contact.phoneNumbers?.[0]?.number || '',
          }))
          .filter(contact => contact.phoneNumber);

        setContacts(formattedContacts);
      }
    } catch (error) {
      console.error('Failed to load contacts:', error);
      Alert.alert('Error', 'Failed to load contacts. Please try again.');
    } finally {
      setLoadingContacts(false);
    }
  };

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Equb name is required';
    } else if (formData.name.length < 2) {
      newErrors.name = 'Name must be at least 2 characters';
    } else if (formData.name.length > 20) {
      newErrors.name = 'Name must be less than 20 characters';
    }

    const price = parseFloat(formData.price);
    if (!formData.price.trim()) {
      newErrors.price = 'Price is required';
    } else if (isNaN(price) || price <= 0) {
      newErrors.price = 'Price must be a valid number greater than 0';
    }

    if (!formData.round) {
      newErrors.round = 'Round type is required';
    }

    if (formData.round === 'custom') {
      if (!formData.customDays?.trim()) {
        newErrors.customDays = 'Custom days is required';
      } else if (isNaN(parseInt(formData.customDays)) || parseInt(formData.customDays) < 1) {
        newErrors.customDays = 'Custom days must be a valid number greater than 0';
      }
    }

    if (!formData.roundCycle.trim()) {
      newErrors.roundCycle = 'Number of rounds is required';
    } else if (isNaN(parseInt(formData.roundCycle)) || parseInt(formData.roundCycle) < 1) {
      newErrors.roundCycle = 'Number of rounds must be a valid number greater than 0';
    }

    if (formData.equbParticipators.length === 0) {
      newErrors.equbParticipators = 'At least one participant must be selected';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      Alert.alert('Validation Error', 'Please fix the errors in the form');
      return;
    }

    setLoading(true);

    try {
      let roundType = formData.round;
      if (formData.round === 'custom') {
        roundType = `custom-${formData.customDays}`;
      }

      const equbData = {
        name: formData.name.trim(),
        price: parseFloat(formData.price),
        round: roundType,
        roundCycle: formData.roundCycle,
        equbParticipators: formData.equbParticipators,
        ...(formData.startDate && { startDate: formData.startDate }),
      };

      const response = await createEqub(equbData);

      if (response.success) {
        Alert.alert(
          'Success',
          'Equb created successfully!',
          [
            {
              text: 'OK',
              onPress: () => router.back(),
            },
          ]
        );
      }
    } catch (error: any) {
      console.error('Create equb error:', error);
      Alert.alert('Error', error.message || 'Failed to create equb. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const toggleParticipant = (userId: string) => {
    setFormData(prev => ({
      ...prev,
      equbParticipators: prev.equbParticipators.includes(userId)
        ? prev.equbParticipators.filter(id => id !== userId)
        : [...prev.equbParticipators, userId]
    }));
  };

  if (loadingContacts) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={designSystem.primaryColor} />
          <Text style={styles.loadingText}>Loading contacts...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.content}>
          <FormInput
            label="Equb Name"
            value={formData.name}
            onChangeText={(text) => setFormData(prev => ({ ...prev, name: text }))}
            placeholder="Enter equb name"
            error={errors.name}
            required
          />

          <FormInput
            label="Price per Round (ETB)"
            value={formData.price}
            onChangeText={(text) => setFormData(prev => ({ ...prev, price: text }))}
            placeholder="Enter amount"
            keyboardType="numeric"
            error={errors.price}
            required
          />

          <FormPicker
            label="Round Type"
            options={roundOptions}
            selectedValue={formData.round}
            onValueChange={(value) => {
              setFormData(prev => ({ ...prev, round: value, customDays: '' }));
              if (errors.round) {
                setErrors(prev => ({ ...prev, round: undefined }));
              }
            }}
            placeholder="Select round frequency"
            error={errors.round}
            required
          />

          {formData.round === 'custom' && (
            <FormInput
              label="Custom Days"
              value={formData.customDays || ''}
              onChangeText={(text) => setFormData(prev => ({ ...prev, customDays: text }))}
              placeholder="Enter number of days (e.g., 5 for every 5 days)"
              keyboardType="numeric"
              error={errors.customDays}
              required
            />
          )}

          <FormInput
            label="Number of Rounds"
            value={formData.roundCycle}
            onChangeText={(text) => setFormData(prev => ({ ...prev, roundCycle: text }))}
            placeholder="Enter number of rounds"
            keyboardType="numeric"
            error={errors.roundCycle}
            required
          />

          <View style={styles.participantSection}>
            <Text style={styles.sectionLabel}>
              Select Participants <Text style={styles.required}>*</Text>
            </Text>
            {errors.equbParticipators && (
              <Text style={styles.errorText}>{errors.equbParticipators}</Text>
            )}
            
            {contacts.length === 0 ? (
              <View style={styles.noContactsContainer}>
                <MaterialIcons name="contacts" size={48} color={designSystem.textWeak} />
                <Text style={styles.noContactsText}>No contacts available</Text>
                <TouchableOpacity
                  style={styles.retryButton}
                  onPress={loadContacts}
                >
                  <Text style={styles.retryButtonText}>Retry Loading Contacts</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <ScrollView style={styles.participantList} nestedScrollEnabled={true}>
                {contacts.map(contact => (
                  <TouchableOpacity
                    key={contact.id}
                    style={[
                      styles.participantItem,
                      formData.equbParticipators.includes(contact.id) 
                        ? styles.participantSelected 
                        : null
                    ]}
                    onPress={() => toggleParticipant(contact.id)}
                    activeOpacity={0.7}
                  >
                    <View style={styles.participantInfo}>
                      <Text style={styles.participantName}>{contact.name}</Text>
                      <Text style={styles.participantPhone}>{contact.phoneNumber}</Text>
                    </View>
                    
                    <View style={styles.checkboxContainer}>
                      {formData.equbParticipators.includes(contact.id) ? (
                        <MaterialIcons 
                          name="check-circle" 
                          size={24} 
                          color={designSystem.primaryColor} 
                        />
                      ) : (
                        <MaterialIcons 
                          name="radio-button-unchecked" 
                          size={24} 
                          color={designSystem.textWeak} 
                        />
                      )}
                    </View>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            )}
            
            <View style={styles.participantSummary}>
              <Text style={styles.participantCount}>
                {formData.equbParticipators.length} participant(s) selected
              </Text>
              {formData.equbParticipators.length > 0 && (
                <Text style={styles.participantHint}>
                  Tap to select/deselect participants
                </Text>
              )}
            </View>
          </View>

          <View style={styles.buttonContainer}>
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={() => router.back()}
              disabled={loading}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.createButton, loading && styles.buttonDisabled]}
              onPress={handleSubmit}
              disabled={loading}
            >
            {loading ? (
                <ActivityIndicator color={designSystem.backgroundColor} size="small" />
              ) : (
                <Text style={styles.createButtonText}>Create Equb</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: designSystem.backgroundColor,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: designSystem.textWeak,
    fontFamily: 'Poppins-Regular',
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  participantSection: {
    marginBottom: 30,
  },
  sectionLabel: {
    fontFamily: 'Poppins-SemiBold',
    fontSize: 14,
    color: designSystem.textStrong,
    marginBottom: 12,
  },
  required: {
    color: '#e74c3c',
  },
  errorText: {
    color: '#e74c3c',
    fontSize: 12,
    fontFamily: 'Poppins-Regular',
    marginBottom: 8,
  },
  noContactsContainer: {
    alignItems: 'center',
    padding: 40,
    borderWidth: 1,
    borderColor: designSystem.border,
    borderRadius: 8,
    backgroundColor: designSystem.cardColor,
  },
  noContactsText: {
    fontSize: 16,
    color: designSystem.textWeak,
    fontFamily: 'Poppins-Regular',
    marginTop: 10,
    marginBottom: 20,
  },
  retryButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: designSystem.primaryColor,
    borderRadius: 6,
  },
  retryButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontFamily: 'Poppins-SemiBold',
  },
  participantList: {
    borderWidth: 1,
    borderColor: designSystem.border,
    borderRadius: 8,
    maxHeight: 250,
    backgroundColor: designSystem.cardColor,
  },
  participantItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: designSystem.fill,
    minHeight: 60,
  },
  participantSelected: {
    backgroundColor: designSystem.fill,
    borderLeftWidth: 4,
    borderLeftColor: designSystem.primaryColor,
  },
  participantInfo: {
    flex: 1,
    marginRight: 12,
  },
  participantName: {
    fontSize: 16,
    fontFamily: 'Poppins-SemiBold',
    color: designSystem.textStrong,
    marginBottom: 4,
  },
  participantPhone: {
    fontSize: 13,
    fontFamily: 'Poppins-Regular',
    color: designSystem.textWeak,
  },
  checkboxContainer: {
    paddingLeft: 8,
  },
  participantSummary: {
    marginTop: 12,
    paddingHorizontal: 4,
  },
  participantCount: {
    fontSize: 14,
    fontFamily: 'Poppins-SemiBold',
    color: designSystem.primaryColor,
    textAlign: 'center',
  },
  participantHint: {
    fontSize: 12,
    fontFamily: 'Poppins-Regular',
    color: designSystem.textWeak,
    textAlign: 'center',
    marginTop: 4,
    fontStyle: 'italic',
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
    gap: 15,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 15,
    borderWidth: 1,
    borderColor: designSystem.textWeak,
    borderRadius: 8,
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 16,
    fontFamily: 'Poppins-SemiBold',
    color: designSystem.textWeak,
  },
  createButton: {
    flex: 1,
    paddingVertical: 15,
    backgroundColor: designSystem.primaryColor,
    borderRadius: 8,
    alignItems: 'center',
  },
  createButtonText: {
    fontSize: 16,
    fontFamily: 'Poppins-SemiBold',
    color: '#FFFFFF',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
});

export default CreateEqubScreen;
