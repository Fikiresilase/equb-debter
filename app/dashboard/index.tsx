import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Text, FlatList, ScrollView, ActivityIndicator, Alert } from 'react-native';
import { useFonts } from 'expo-font';
import designSystem from '@/design-system/design';
import PaymentCalendar, { DateObject } from '@/components/PaymentCalender';
import StatsBar from '@/components/StatsBar';
import GroupCard from '@/components/GroupCards';
import ActionCard from '@/components/ActionCard';
import { getUpcomingPayments } from '../../services/paymentServices';
import dayjs from 'dayjs';

interface Payment {
  _id: string;
  equbId: string;
  equbName: string;
  amount: number;
  dueDate: string;
  status: 'pending' | 'paid' | 'overdue';
  participants: string[];
}

const Index = () => {
  const [fontsLoaded] = useFonts({
    'Poppins-Regular': require('../../assets/fonts/Poppins-Regular.ttf'),
    'Poppins-SemiBold': require('../../assets/fonts/Poppins-SemiBold.ttf'),
    'Poppins-Bold': require('../../assets/fonts/Poppins-Bold.ttf'),
  });

  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [markedDates, setMarkedDates] = useState<{ [key: string]: any }>({});

  useEffect(() => {
    loadUpcomingPayments();
  }, []);

  const loadUpcomingPayments = async () => {
    try {
      setLoading(true);
      const response = await getUpcomingPayments({
        limit: 10 // Limit to 10 upcoming payments for dashboard
      });
      
      if (response.success && Array.isArray(response.data)) {
        setPayments(response.data as Payment[]);
        markPaymentDates(response.data as Payment[]);
      }
    } catch (error) {
      console.error('Failed to load payments:', error);
      // Use fallback static data
      setPayments([]);
      setMarkedDates({
        [dayjs().format('YYYY-MM-DD')]: {
          marked: true,
          dotColor: designSystem.primaryColor,
        },
      });
    } finally {
      setLoading(false);
    }
  };

  const markPaymentDates = (paymentData: Payment[]) => {
    const marked: { [key: string]: any } = {};
    
    paymentData.forEach(payment => {
      const dateKey = payment.dueDate.split('T')[0]; // Extract YYYY-MM-DD
      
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

  if (!fontsLoaded) return null;

  const groups = [
    { id: '1', name: 'Family Equb 2025', amount: 'ETB 5000', nextPayout: 'Payout: Jul 15', progress: '3/12' },
    { id: '2', name: 'Work Equb', amount: 'ETB 5000', nextPayout: 'Payout: Jul 20', progress: '5/10' },
  ];

  // Generate actions from upcoming payments
  const actions = payments.slice(0, 3).map(payment => ({
    id: payment._id,
    title: payment.status === 'overdue' ? 'Overdue Payment' : 'Pending Payment',
    details: `${payment.equbName} - ETB ${payment.amount} due ${dayjs(payment.dueDate).format('MMM D, YYYY')}`,
    icon: payment.status === 'overdue' ? 'error' : 'payment' as any,
  }));

  // Add default actions if no payments
  if (actions.length === 0) {
    actions.push(
      { id: '3', title: 'No Pending Payments', details: 'You\'re all caught up!', icon: 'check_circle' },
      { id: '4', title: 'Next Lottery Draw', details: 'Scheduled for July 10, 2025', icon: 'event' },
    );
  }

  const onDayPress = (day: DateObject) => {
    console.log('Selected day:', day.dateString);
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.topView}>
          <PaymentCalendar markedDates={markedDates} onDayPress={onDayPress} />
          <StatsBar />
        </View>
           
        <View style={styles.listCards}>
          <Text style={styles.sectionTitle}>Your Equb Groups</Text>
          <FlatList
            data={groups}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => <GroupCard group={item} />}
            scrollEnabled={false}
          />
        </View>

        <View style={styles.listCards}>
          <Text style={styles.sectionTitle}>Upcoming Actions</Text>
          <FlatList
            data={actions}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => <ActionCard action={item} />}
            scrollEnabled={false}
          />
        </View>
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
  sectionTitle: {
    fontFamily: 'Poppins-SemiBold',
    fontSize: 16,
    color: designSystem.textStrong,
    marginBottom: 12,
  },
});

export default Index;
