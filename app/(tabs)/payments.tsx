import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  SafeAreaView,
  RefreshControl,
  Alert,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useFonts } from 'expo-font';
import designSystem from '../../design-system/design';
import { getUserPayments } from '../../services/paymentServices';
import dayjs from 'dayjs';

interface Payment {
  _id: string;
  equb: {
    _id: string;
    name: string;
    round: string;
    currentRound: number;
  };
  baseAmount: number;
  additionalAmount?: number;
  round: number;
  equbParticipator: {
    _id: string;
    name: string;
    phone: string;
  };
  createdAt: string;
  updatedAt: string;
}

const PaymentsScreen = () => {
  const [fontsLoaded] = useFonts({
    'Poppins-Regular': require('../../assets/fonts/Poppins-Regular.ttf'),
    'Poppins-SemiBold': require('../../assets/fonts/Poppins-SemiBold.ttf'),
    'Poppins-Bold': require('../../assets/fonts/Poppins-Bold.ttf'),
  });

  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  useEffect(() => {
    loadPayments();
  }, []);

  const loadPayments = async (pageNum = 1, isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
        setPage(1);
        setPayments([]);
      } else if (pageNum === 1) {
        setLoading(true);
      }

      const response = await getUserPayments({ page: pageNum, limit: 20 });
      
      if (response.success && Array.isArray(response.data)) {
        if (isRefresh || pageNum === 1) {
          setPayments(response.data);
        } else {
          setPayments(prev => [...prev, ...response.data]);
        }
        
        // Check if there are more payments to load
        setHasMore(response.data.length === 20);
      } else {
        // Handle case where API returns success but no data
        if (pageNum === 1) {
          setPayments([]);
        }
        setHasMore(false);
      }
    } catch (error) {
      console.error('Failed to load payments:', error);
      if (pageNum === 1) {
        Alert.alert('Error', 'Failed to load payment history');
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    loadPayments(1, true);
  };

  const loadMore = () => {
    if (!loading && hasMore) {
      const nextPage = page + 1;
      setPage(nextPage);
      loadPayments(nextPage);
    }
  };

  const formatCurrency = (amount: number) => {
    return `${amount.toLocaleString()} ETB`;
  };

  const getStatusColor = (payment: Payment) => {
    // This is a simple status determination - you might want to make it more sophisticated
    const daysSincePayment = dayjs().diff(dayjs(payment.createdAt), 'day');
    if (daysSincePayment <= 7) return '#27ae60'; // Green for recent payments
    if (daysSincePayment <= 30) return '#f39c12'; // Orange for older payments
    return '#95a5a6'; // Gray for very old payments
  };

  const renderPaymentItem = ({ item }: { item: Payment }) => (
    <TouchableOpacity
      style={styles.paymentItem}
      onPress={() => router.push(`/payment/${item._id}`)}
      activeOpacity={0.7}
    >
      <View style={styles.paymentLeft}>
        <View style={[styles.statusDot, { backgroundColor: getStatusColor(item) }]} />
        <View style={styles.paymentInfo}>
          <Text style={styles.equbName}>{item.equb?.name || 'Unknown Equb'}</Text>
          <Text style={styles.roundInfo}>Round {item.round}</Text>
          <Text style={styles.paymentDate}>
            {dayjs(item.createdAt).format('MMM D, YYYY')}
          </Text>
        </View>
      </View>
      
      <View style={styles.paymentRight}>
        <Text style={styles.paymentAmount}>
          {formatCurrency(item.baseAmount + (item.additionalAmount || 0))}
        </Text>
        <MaterialIcons 
          name="chevron-right" 
          size={20} 
          color={designSystem.textWeak} 
        />
      </View>
    </TouchableOpacity>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <MaterialIcons 
        name="payment" 
        size={64} 
        color={designSystem.textWeak} 
      />
      <Text style={styles.emptyStateTitle}>No Payments Yet</Text>
      <Text style={styles.emptyStateText}>
        Your payment history will appear here once you start making payments.
      </Text>
      <TouchableOpacity
        style={styles.createButton}
        onPress={() => router.push('/equb/create')}
      >
        <Text style={styles.createButtonText}>Join or Create Equb</Text>
      </TouchableOpacity>
    </View>
  );

  const renderFooter = () => {
    if (!hasMore) return null;
    
    return (
      <View style={styles.footerLoader}>
        <ActivityIndicator size="small" color={designSystem.primaryColor} />
        <Text style={styles.loadingMoreText}>Loading more payments...</Text>
      </View>
    );
  };

  if (!fontsLoaded) return null;

  if (loading && payments.length === 0) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={designSystem.primaryColor} />
          <Text style={styles.loadingText}>Loading payment history...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Payment History</Text>
        <Text style={styles.headerSubtitle}>
          {payments.length} payment{payments.length !== 1 ? 's' : ''} total
        </Text>
      </View>

      {payments.length === 0 ? (
        renderEmptyState()
      ) : (
        <FlatList
          data={payments}
          keyExtractor={(item) => item._id}
          renderItem={renderPaymentItem}
          style={styles.list}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={[designSystem.primaryColor]}
              tintColor={designSystem.primaryColor}
            />
          }
          onEndReached={loadMore}
          onEndReachedThreshold={0.1}
          ListFooterComponent={renderFooter}
        />
      )}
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
  header: {
    padding: 20,
    backgroundColor: designSystem.cardColor,
    borderBottomWidth: 1,
    borderBottomColor: designSystem.border,
  },
  headerTitle: {
    fontSize: 24,
    fontFamily: 'Poppins-Bold',
    color: designSystem.textStrong,
    marginBottom: 5,
  },
  headerSubtitle: {
    fontSize: 14,
    fontFamily: 'Poppins-Regular',
    color: designSystem.textWeak,
  },
  list: {
    flex: 1,
  },
  listContent: {
    padding: 20,
  },
  paymentItem: {
    backgroundColor: designSystem.cardColor,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  paymentLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  statusDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 12,
  },
  paymentInfo: {
    flex: 1,
  },
  equbName: {
    fontSize: 16,
    fontFamily: 'Poppins-SemiBold',
    color: designSystem.textStrong,
    marginBottom: 2,
  },
  roundInfo: {
    fontSize: 12,
    fontFamily: 'Poppins-Regular',
    color: designSystem.textWeak,
    marginBottom: 2,
  },
  paymentDate: {
    fontSize: 12,
    fontFamily: 'Poppins-Regular',
    color: designSystem.textWeak,
  },
  paymentRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  paymentAmount: {
    fontSize: 16,
    fontFamily: 'Poppins-SemiBold',
    color: designSystem.primaryColor,
    marginRight: 8,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  emptyStateTitle: {
    fontSize: 20,
    fontFamily: 'Poppins-SemiBold',
    color: designSystem.textStrong,
    marginTop: 20,
    marginBottom: 10,
  },
  emptyStateText: {
    fontSize: 14,
    fontFamily: 'Poppins-Regular',
    color: designSystem.textWeak,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 30,
  },
  createButton: {
    backgroundColor: designSystem.primaryColor,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  createButtonText: {
    fontSize: 16,
    fontFamily: 'Poppins-SemiBold',
    color: '#fff',
  },
  footerLoader: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 20,
  },
  loadingMoreText: {
    marginLeft: 10,
    fontSize: 14,
    fontFamily: 'Poppins-Regular',
    color: designSystem.textWeak,
  },
});

export default PaymentsScreen;
