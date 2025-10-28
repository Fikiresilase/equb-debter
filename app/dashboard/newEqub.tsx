import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, SafeAreaView, ScrollView, Alert } from 'react-native';
import { router } from 'expo-router';
import designSystem from '../../design-system/design';
import { createEqub } from '@/services/equbServices';

const NewEqub = () => {
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [round, setRound] = useState<'daily' | 'weekly' | 'monthly'>('weekly');
  const [roundCycle, setRoundCycle] = useState('');
  const [participants, setParticipants] = useState('');
  const [loading, setLoading] = useState(false);

  const handleCreateEqub = async () => {
    if (!name || !price || !roundCycle || !participants) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    const priceNum = parseFloat(price);
    const roundCycleNum = parseInt(roundCycle);
    const participantList = participants.split(',').map(p => p.trim()).filter(p => p);

    if (isNaN(priceNum) || priceNum <= 0) {
      Alert.alert('Error', 'Please enter a valid price');
      return;
    }

    if (isNaN(roundCycleNum) || roundCycleNum <= 0) {
      Alert.alert('Error', 'Please enter a valid round cycle');
      return;
    }

    if (participantList.length === 0) {
      Alert.alert('Error', 'Please enter at least one participant phone number');
      return;
    }

    setLoading(true);
    try {
      await createEqub({
        name,
        price: priceNum,
        round,
        roundCycle: roundCycleNum.toString(),
        equbParticipators: participantList
      });
      
      Alert.alert('Success', 'Equb created successfully!', [
        { text: 'OK', onPress: () => router.back() }
      ]);
    } catch (error) {
      Alert.alert('Error', 'Failed to create Equb. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Text style={styles.backText}>← Back</Text>
          </TouchableOpacity>
          <Text style={styles.title}>Create New Equb</Text>
        </View>

        <View style={styles.form}>
          <Text style={styles.label}>Equb Name</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter Equb name"
            placeholderTextColor={designSystem.border}
            value={name}
            onChangeText={setName}
          />

          <Text style={styles.label}>Price (ETB)</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter amount"
            placeholderTextColor={designSystem.border}
            value={price}
            onChangeText={setPrice}
            keyboardType="numeric"
          />

          <Text style={styles.label}>Round Frequency</Text>
          <View style={styles.roundContainer}>
            {(['daily', 'weekly', 'monthly'] as const).map((option) => (
              <TouchableOpacity
                key={option}
                style={[
                  styles.roundOption,
                  round === option && styles.roundOptionSelected
                ]}
                onPress={() => setRound(option)}
              >
                <Text style={[
                  styles.roundOptionText,
                  round === option && styles.roundOptionTextSelected
                ]}>
                  {option.charAt(0).toUpperCase() + option.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.label}>Number of Rounds</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter number of rounds"
            placeholderTextColor={designSystem.border}
            value={roundCycle}
            onChangeText={setRoundCycle}
            keyboardType="numeric"
          />

          <Text style={styles.label}>Participants (Phone Numbers)</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Enter phone numbers separated by commas"
            placeholderTextColor={designSystem.border}
            value={participants}
            onChangeText={setParticipants}
            multiline
            numberOfLines={3}
          />

          <TouchableOpacity 
            style={[styles.button, loading && styles.buttonDisabled]} 
            onPress={handleCreateEqub}
            disabled={loading}
          >
            <Text style={styles.buttonText}>
              {loading ? 'Creating...' : 'Create Equb'}
            </Text>
          </TouchableOpacity>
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
  scrollContent: {
    paddingBottom: 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    paddingTop: 10,
  },
  backButton: {
    marginRight: 15,
  },
  backText: {
    color: designSystem.primaryColor,
    fontSize: 16,
    fontWeight: '500',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: designSystem.textStrong,
  },
  form: {
    padding: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: designSystem.textStrong,
    marginBottom: 8,
    marginTop: 15,
  },
  input: {
    height: 50,
    borderColor: designSystem.border,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 15,
    fontSize: 16,
    color: designSystem.textWeak,
    backgroundColor: designSystem.outlier,
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
    paddingTop: 15,
  },
  roundContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  roundOption: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginHorizontal: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: designSystem.border,
    alignItems: 'center',
  },
  roundOptionSelected: {
    backgroundColor: designSystem.primaryColor,
    borderColor: designSystem.primaryColor,
  },
  roundOptionText: {
    color: designSystem.textWeak,
    fontSize: 14,
    fontWeight: '500',
  },
  roundOptionTextSelected: {
    color: designSystem.textStrong,
  },
  button: {
    backgroundColor: designSystem.primaryColor,
    paddingVertical: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 30,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: designSystem.textStrong,
    fontSize: 16,
    fontWeight: '600',
  },
});

export default NewEqub;