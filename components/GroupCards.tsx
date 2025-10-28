import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import designSystem from '../design-system/design';

interface Group {
  id: string;
  name: string;
  amount: string;
  nextPayout: string;
  progress: string;
  status?: string;
}

interface GroupCardProps {
  group: Group;
  onPress?: () => void;
}

const GroupCard = ({ group, onPress }: GroupCardProps) => {
  const handlePress = () => {
    if (onPress) {
      onPress();
    } else {
      router.push(`/equb/${group.id}`);
    }
  };

  const getStatusColor = () => {
    switch (group.status) {
      case 'active': return '#27ae60';
      case 'expired': return '#e74c3c';
      case 'canceled': return '#95a5a6';
      default: return designSystem.primaryColor;
    }
  };

  return (
    <TouchableOpacity 
      style={styles.groupCard} 
      onPress={handlePress}
      activeOpacity={0.8}
    >
      <View style={styles.cardContainer}>
        <View style={styles.cardHeader}>
          <View style={[styles.cardIcon, { backgroundColor: getStatusColor() }]}>
            <MaterialIcons name="group" size={20} color="#fff" />
          </View>
          <MaterialIcons 
            name="chevron-right" 
            size={24} 
            color={designSystem.textWeak} 
          />
        </View>
        
        <View style={styles.cardContent}>
          <Text style={styles.groupName}>{group.name}</Text>
          
          <View style={styles.detailRow}>
            <View style={styles.detailItem}>
              <MaterialIcons name="account-balance-wallet" size={16} color={designSystem.primaryColor} />
              <Text style={styles.groupDetails}>{group.amount}</Text>
            </View>
            <View style={styles.detailItem}>
              <MaterialIcons name="trending-up" size={16} color={designSystem.primaryColor} />
              <Text style={styles.groupDetails}>{group.progress}</Text>
            </View>
          </View>
          
          <View style={styles.payoutRow}>
            <MaterialIcons name="schedule" size={16} color={designSystem.textWeak} />
            <Text style={styles.payoutText}>{group.nextPayout}</Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  groupCard: {
    marginBottom: 12,
    borderRadius: 16,
    backgroundColor: designSystem.cardColor,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  cardContainer: {
    padding: 16,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  cardIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardContent: {
    flex: 1,
  },
  groupName: {
    fontFamily: 'Poppins-SemiBold',
    fontSize: 18,
    color: designSystem.textStrong,
    marginBottom: 12,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  groupDetails: {
    fontFamily: 'Poppins-Regular',
    fontSize: 14,
    color: designSystem.textStrong,
  },
  payoutRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
  },
  payoutText: {
    fontFamily: 'Poppins-Regular',
    fontSize: 12,
    color: designSystem.textWeak,
  },
});

export default GroupCard;
