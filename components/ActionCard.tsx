import React from 'react';
import { View, Text, StyleSheet, Platform } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import designSystem from '../design-system/design';

export interface Action {
  id: string;
  title: string;
  details: string;
  icon: string; 
}

interface ActionCardProps {
  action: Action;
}

const ActionCard = ({ action }: ActionCardProps) => {
  return (
    <View style={styles.actionCard}>
      <MaterialIcons
        name={action.icon as any}
        size={24}
        color={designSystem.textWeak}
        style={styles.cardIcon}
      />
      <View style={styles.cardContent}>
        <Text style={styles.actionTitle}>{action.title}</Text>
        <Text style={styles.actionDetails}>{action.details}</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  actionCard: {
    backgroundColor: designSystem.outlier,
    padding: 12,
    marginBottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.06,
        shadowRadius: 2,
      },
      android: {
        elevation: 2,
      },
      web: {
        boxShadow: '0 1px 2px rgba(0,0,0,0.06)',
      },
      default: {},
    }),
  },
  cardIcon: {
    marginRight: 12,
  },
  cardContent: {
    flex: 1,
  },
  actionTitle: {
    fontFamily: 'Poppins-SemiBold',
    fontSize: 16,
    color: designSystem.textStrong,
    marginBottom: 4,
  },
  actionDetails: {
    fontFamily: 'Poppins-Regular',
    fontSize: 14,
    color: designSystem.textWeak,
  },
});

export default ActionCard;
