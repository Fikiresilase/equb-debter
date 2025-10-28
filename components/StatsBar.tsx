import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import designSystem from '../design-system/design';

interface StatsBarProps {
  totalValue?: number;
  totalEqubs?: number;
  activeEqubs?: number;
  pendingPayments?: number;
  monthlyContribution?: number;
}

const StatsBar: React.FC<StatsBarProps> = ({ 
  totalValue = 0, 
  totalEqubs = 0, 
  activeEqubs = 0,
  pendingPayments = 0,
  monthlyContribution = 0
}) => {
  const formatCurrency = (amount: number) => {
    if (amount >= 1000000) {
      return `${(amount / 1000000).toFixed(1)}M ETB`;
    } else if (amount >= 1000) {
      return `${(amount / 1000).toFixed(1)}K ETB`;
    }
    return `${amount.toLocaleString()} ETB`;
  };

  const renderStatCard = (
    icon: string, 
    value: string, 
    label: string, 
    iconColor: string
  ) => (
    <View style={styles.statCard}>
      <View style={[styles.iconContainer, { backgroundColor: iconColor }]}>
        <MaterialIcons name={icon as any} size={18} color="#fff" />
      </View>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );

  return (
    <View style={styles.statsContainer}>
      {renderStatCard(
        'account-balance-wallet',
        formatCurrency(totalValue),
        'Total Value',
        designSystem.primaryColor
      )}
      
      {renderStatCard(
        'group',
        `${activeEqubs}/${totalEqubs}`,
        'Active Groups',
        '#FF6B6B'
      )}
      
      {renderStatCard(
        'schedule',
        pendingPayments.toString(),
        'Pending',
        '#45B7D1'
      )}
      
      {renderStatCard(
        'trending-up',
        formatCurrency(monthlyContribution),
        'This Month',
        '#96CEB4'
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  statsContainer: {
    backgroundColor: designSystem.cardColor,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 12,
    position: 'absolute',
    bottom: 0,
    width: '100%',
    borderTopWidth: 1,
    borderTopColor: designSystem.border,
  },
  statCard: {
    alignItems: 'center',
    flex: 1,
    backgroundColor: designSystem.fill,
    marginHorizontal: 4,
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRadius: 8,
  },
  iconContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  statValue: {
    fontFamily: 'Poppins-SemiBold',
    fontSize: 12,
    color: designSystem.textStrong,
    marginBottom: 2,
    textAlign: 'center',
  },
  statLabel: {
    fontFamily: 'Poppins-Regular',
    fontSize: 9,
    color: designSystem.textWeak,
    textAlign: 'center',
  },
});

export default StatsBar;
