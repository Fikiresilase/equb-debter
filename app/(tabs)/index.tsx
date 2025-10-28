import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Text, FlatList, ScrollView, TouchableOpacity, RefreshControl, Alert } from 'react-native';
import { useFonts } from 'expo-font';
import { router } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import designSystem from '../../design-system/design';
import PaymentCalendar, { DateObject } from '@/components/PaymentCalender';
import StatsBar from '@/components/StatsBar';
import GroupCard from '@/components/GroupCards';
import ActionCard from '@/components/ActionCard';
import { getParticipatedEqubs, getCollectedEqubs, Equb } from '@/services/equbServices';
import { getUpcomingPayments } from '@/services/paymentServices';
import dayjs from 'dayjs';

const Dashboard = () => {
  const [fontsLoaded] = useFonts({
    'Poppins-Regular': require('../../assets/fonts/Poppins-Regular.ttf'),
    'Poppins-SemiBold': require('../../assets/fonts/Poppins-SemiBold.ttf'),
    'Poppins-Bold': require('../../assets/fonts/Poppins-Bold.ttf'),
  });

  const [participatedEqubs, setParticipatedEqubs] = useState<Equb[]>([]);
  const [collectedEqubs, setCollectedEqubs] = useState<Equb[]>([]);
  const [payments, setPayments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [markedDates, setMarkedDates] = useState<{ [key: string]: any }>({});

  useEffect(() => {
    checkAuthAndLoadData();
  }, []);

  const checkAuthAndLoadData = async () => {
    try {
      const token = await AsyncStorage.getItem('authToken');
      if (!token) {
        router.replace('/login');
        return;
      }
      await loadEqubData();
    } catch (error) {
      console.error('Auth check failed:', error);
      router.replace('/login');
    }
  };

  const loadEqubData = async () => {
    try {
      setError(null);
      const [participated, collected, upcomingPayments] = await Promise.all([
        getParticipatedEqubs(),
        getCollectedEqubs(),
        getUpcomingPayments({ limit: 10 })
      ]);
      
      setParticipatedEqubs(participated.data || []);
      setCollectedEqubs(collected.data || []);
      
      // Handle payments data
      if (upcomingPayments.success && Array.isArray(upcomingPayments.data)) {
        setPayments(upcomingPayments.data);
        markPaymentDates(upcomingPayments.data);
      } else {
        // Fallback to default marked dates
        setMarkedDates({
          [dayjs().format('YYYY-MM-DD')]: {
            marked: true,
            dotColor: designSystem.primaryColor,
          },
        });
      }
    } catch (error: any) {
      console.error('Failed to load data:', error);
      setError(error.message || 'Failed to load data');
      
      // Set fallback marked dates
      setMarkedDates({
        [dayjs().format('YYYY-MM-DD')]: {
          marked: true,
          dotColor: designSystem.primaryColor,
        },
      });
      
      // Show user-friendly error message
      if (error?.statusCode === 401) {
        Alert.alert('Session Expired', 'Please log in again.', [
          { text: 'OK', onPress: () => router.replace('/login') }
        ]);
      } else {
        Alert.alert('Error', 'Failed to load your data. Pull down to refresh.');
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const markPaymentDates = (paymentData: any[]) => {
    const marked: { [key: string]: any } = {};
    
    paymentData.forEach(payment => {
      const dateKey = payment.dueDate?.split('T')[0] || dayjs(payment.dueDate).format('YYYY-MM-DD');
      
      let dotColor = designSystem.primaryColor;
      if (payment.status === 'paid') {
        dotColor = '#27ae60'; // Green for paid
      } else if (payment.status === 'overdue') {
        dotColor = '#e74c3c'; // Red for overdue
      } else if (payment.status === 'pending') {
        dotColor = '#f39c12'; // Orange for pending
      }
      
      marked[dateKey] = {
        marked: true,
        dotColor,
      };
    });
    
    setMarkedDates(marked);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadEqubData();
  };

  const handleLogout = async () => {
    await AsyncStorage.removeItem('authToken');
    router.replace('/login');
  };

  if (!fontsLoaded || loading) return null;

  const allEqubs = [...participatedEqubs, ...collectedEqubs];

  const onDayPress = (day: DateObject) => {
    console.log('Selected day:', day.dateString);
    // Navigate to calendar screen to show payments for that day
    router.push('/calendar');
  };

  // Calculate statistics from real data
  const totalEqubs = allEqubs.length;
  const activeEqubs = allEqubs.filter(equb => equb.status === 'active').length;
  const totalValue = allEqubs.reduce((sum, equb) => sum + (equb.price || 0), 0);
  
  // Generate dynamic actions based on payment data
  const dynamicActions = [];
  
  // Add payment-based actions
  const pendingPayments = payments.filter(p => p.status === 'pending');
  const overduePayments = payments.filter(p => p.status === 'overdue');
  
  if (overduePayments.length > 0) {
    const overduePayment = overduePayments[0];
    dynamicActions.push({
      id: `overdue_${overduePayment._id}`,
      title: 'Overdue Payment',
      details: `${overduePayment.equbName} - ETB ${overduePayment.amount} was due ${dayjs(overduePayment.dueDate).format('MMM D')}`,
      icon: 'error'
    });
  }
  
  if (pendingPayments.length > 0) {
    const nextPayment = pendingPayments[0];
    dynamicActions.push({
      id: `pending_${nextPayment._id}`,
      title: 'Upcoming Payment',
      details: `${nextPayment.equbName} - ETB ${nextPayment.amount} due ${dayjs(nextPayment.dueDate).format('MMM D')}`,
      icon: 'payment'
    });
  }
  
  if (collectedEqubs.length > 0) {
    dynamicActions.push({
      id: '2',
      title: 'Manage Collections',
      details: `${collectedEqubs.length} group(s) to manage`,
      icon: 'event'
    });
  }
  
  // Fallback actions if no dynamic actions
  const fallbackActions = [
    { id: '3', title: 'No Pending Payments', details: 'You\'re all caught up!', icon: 'check_circle' },
    { id: '4', title: 'Join or Create Equb', details: 'Start your Equb journey today', icon: 'add_circle' },
  ];
  
  const actionItems = dynamicActions.length > 0 ? dynamicActions : fallbackActions;

  return (
    <View style={styles.container}>
      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[designSystem.primaryColor]}
            tintColor={designSystem.primaryColor}
          />
        }
      >
        <View style={styles.topView}>
          <PaymentCalendar markedDates={markedDates} onDayPress={onDayPress} />
          <StatsBar 
            totalValue={totalValue}
            totalEqubs={totalEqubs}
            activeEqubs={activeEqubs}
          />
        </View>
           
        <View style={styles.listCards}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Your Equb Groups</Text>
            <View style={styles.sectionActions}>
              <Text style={styles.sectionCount}>({totalEqubs})</Text>
              <TouchableOpacity 
                style={styles.addButton}
                onPress={() => router.push('/equb/create')}
              >
                <MaterialIcons name="add" size={20} color={designSystem.primaryColor} />
              </TouchableOpacity>
            </View>
          </View>
          
          {allEqubs.length > 0 ? (
            <FlatList
              data={allEqubs}
              keyExtractor={(item) => item._id}
              renderItem={({ item }) => (
                <GroupCard 
                  group={{
                    id: item._id,
                    name: item.name,
                    amount: `ETB ${item.price?.toLocaleString() || 0}`,
                    nextPayout: `Round ${item.currentRound || 0}`,
                    progress: `${item.currentRound || 0}/${item.roundCycle || 0}`,
                    status: item.status
                  }} 
                />
              )}
              scrollEnabled={false}
            />
          ) : (
            <View style={styles.emptyState}>
              <Text style={styles.emptyStateText}>No Equb groups yet</Text>
              <Text style={styles.emptyStateSubtext}>Join or create your first Equb to get started</Text>
            </View>
          )}
        </View>

        <View style={styles.listCards}>
          <Text style={styles.sectionTitle}>Upcoming Actions</Text>
          {actionItems.length > 0 ? (
            <FlatList
              data={actionItems}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => <ActionCard action={item} />}
              scrollEnabled={false}
            />
          ) : (
            <View style={styles.emptyState}>
              <Text style={styles.emptyStateText}>No pending actions</Text>
              <Text style={styles.emptyStateSubtext}>All caught up!</Text>
            </View>
          )}
        </View>

        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: designSystem.backgroundColor,
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 20,
  },
  topView: {
    position: 'relative',
    backgroundColor: designSystem.outlier,
    height: 400,
  },
  listCards: {
    padding: 15,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontFamily: 'Poppins-SemiBold',
    fontSize: 16,
    color: designSystem.textStrong,
  },
  sectionActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sectionCount: {
    fontFamily: 'Poppins-Regular',
    fontSize: 14,
    color: designSystem.textWeak,
    marginRight: 10,
  },
  addButton: {
    padding: 8,
    borderRadius: 20,
    backgroundColor: designSystem.cardColor,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 40,
    paddingHorizontal: 20,
  },
  emptyStateText: {
    fontFamily: 'Poppins-SemiBold',
    fontSize: 16,
    color: designSystem.textWeak,
    marginBottom: 8,
  },
  emptyStateSubtext: {
    fontFamily: 'Poppins-Regular',
    fontSize: 14,
    color: designSystem.textWeak,
    textAlign: 'center',
  },
  logoutButton: {
    backgroundColor: designSystem.primaryColor,
    margin: 20,
    paddingVertical: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  logoutText: {
    color: designSystem.textStrong,
    fontSize: 16,
    fontWeight: '600',
  },
});

export default Dashboard;