import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  ActivityIndicator,
  ScrollView,
  Alert,
} from 'react-native';
import { Calendar } from 'react-native-calendars';
import { router } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import designSystem from '../../design-system/design';
import { getUpcomingPayments } from '../../services/paymentServices';

interface Payment {
  _id: string;
  equbId: string;
  equbName: string;
  amount: number;
  dueDate: string;
  status: 'pending' | 'paid' | 'overdue';
  participants: string[];
}

interface MarkedDate {
  marked: boolean;
  dotColor: string;
  activeOpacity?: number;
  disabled?: boolean;
  textColor?: string;
  selectedColor?: string;
}

const CalendarScreen = () => {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [markedDates, setMarkedDates] = useState<{ [key: string]: MarkedDate }>({});

  useEffect(() => {
    loadUpcomingPayments();
  }, []);

  const loadUpcomingPayments = async () => {
    try {
      setLoading(true);
      const response = await getUpcomingPayments();
      
      if (response.success && Array.isArray(response.data)) {
        setPayments(response.data);
        markPaymentDates(response.data);
      }
    } catch (error) {
      console.error('Failed to load payments:', error);
      Alert.alert('Error', 'Failed to load payment calendar');
    } finally {
      setLoading(false);
    }
  };

  const markPaymentDates = (paymentData: Payment[]) => {
    const marked: { [key: string]: MarkedDate } = {};
    
    paymentData.forEach(payment => {
      const dateKey = payment.dueDate.split('T')[0]; // Extract YYYY-MM-DD
      
      let dotColor = designSystem.primaryColor;
      let textColor = designSystem.textStrong;
      
      if (payment.status === 'paid') {
        dotColor = '#27ae60'; // Green for paid
      } else if (payment.status === 'overdue') {
        dotColor = '#e74c3c'; // Red for overdue
        textColor = '#e74c3c';
      } else if (payment.status === 'pending') {
        dotColor = '#f39c12'; // Orange for pending
      }
      
      marked[dateKey] = {
        marked: true,
        dotColor,
        textColor,
      };
    });
    
    setMarkedDates(marked);
  };

  const onDayPress = (day: any) => {
    setSelectedDate(day.dateString);
    const dayPayments = payments.filter(p => 
      p.dueDate.split('T')[0] === day.dateString
    );
    
    if (dayPayments.length > 0) {
      // Navigate to payment details
      router.push(`/payment/${dayPayments[0]._id}`);
    }
  };

  const getPaymentsForSelectedDate = () => {
    if (!selectedDate) return [];
    return payments.filter(p => 
      p.dueDate.split('T')[0] === selectedDate
    );
  };

  const formatCurrency = (amount: number) => {
    return `${amount.toFixed(2)} ETB`;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'paid': return '#27ae60';
      case 'overdue': return '#e74c3c';
      case 'pending': return '#f39c12';
      default: return designSystem.textWeak;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'paid': return 'check-circle';
      case 'overdue': return 'error';
      case 'pending': return 'schedule';
      default: return 'help';
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={designSystem.primaryColor} />
          <Text style={styles.loadingText}>Loading payment calendar...</Text>
        </View>
      </SafeAreaView>
    );
  }

  const selectedDatePayments = getPaymentsForSelectedDate();

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView}>
        <View style={styles.content}>
          <Calendar
            onDayPress={onDayPress}
            markedDates={{
              ...markedDates,
              [selectedDate]: {
                ...markedDates[selectedDate],
                selected: true,
                selectedColor: designSystem.primaryColor,
              }
            }}
            theme={{
              backgroundColor: designSystem.backgroundColor,
              calendarBackground: designSystem.cardColor,
              textSectionTitleColor: designSystem.textStrong,
              selectedDayBackgroundColor: designSystem.primaryColor,
              selectedDayTextColor: '#FFFFFF',
              todayTextColor: designSystem.primaryColor,
              dayTextColor: designSystem.textStrong,
              textDisabledColor: designSystem.textWeak,
              dotColor: designSystem.primaryColor,
              selectedDotColor: '#FFFFFF',
              arrowColor: designSystem.primaryColor,
              disabledArrowColor: designSystem.textWeak,
              monthTextColor: designSystem.textStrong,
              indicatorColor: designSystem.primaryColor,
              textDayFontFamily: 'Poppins-Regular',
              textMonthFontFamily: 'Poppins-SemiBold',
              textDayHeaderFontFamily: 'Poppins-Medium',
              textDayFontSize: 14,
              textMonthFontSize: 16,
              textDayHeaderFontSize: 12,
            }}
            style={styles.calendar}
          />

          {/* Legend */}
          <View style={styles.legend}>
            <Text style={styles.legendTitle}>Payment Status Legend:</Text>
            <View style={styles.legendRow}>
              <View style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: '#27ae60' }]} />
                <Text style={styles.legendText}>Paid</Text>
              </View>
              <View style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: '#f39c12' }]} />
                <Text style={styles.legendText}>Pending</Text>
              </View>
              <View style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: '#e74c3c' }]} />
                <Text style={styles.legendText}>Overdue</Text>
              </View>
            </View>
          </View>

          {/* Selected Date Payments */}
          {selectedDate && (
            <View style={styles.selectedDateSection}>
              <Text style={styles.selectedDateTitle}>
                Payments for {selectedDate}:
              </Text>
              
              {selectedDatePayments.length === 0 ? (
                <View style={styles.noPaymentsContainer}>
                  <MaterialIcons 
                    name="event-available" 
                    size={48} 
                    color={designSystem.textWeak} 
                  />
                  <Text style={styles.noPaymentsText}>
                    No payments scheduled for this date
                  </Text>
                </View>
              ) : (
                <View style={styles.paymentsList}>
                  {selectedDatePayments.map((payment) => (
                    <TouchableOpacity
                      key={payment._id}
                      style={styles.paymentItem}
                      onPress={() => router.push(`/payment/${payment._id}`)}
                      activeOpacity={0.7}
                    >
                      <View style={styles.paymentHeader}>
                        <Text style={styles.paymentEqubName}>
                          {payment.equbName}
                        </Text>
                        <View style={styles.paymentStatus}>
                          <MaterialIcons
                            name={getStatusIcon(payment.status)}
                            size={18}
                            color={getStatusColor(payment.status)}
                          />
                          <Text style={[
                            styles.paymentStatusText,
                            { color: getStatusColor(payment.status) }
                          ]}>
                            {payment.status.charAt(0).toUpperCase() + payment.status.slice(1)}
                          </Text>
                        </View>
                      </View>
                      
                      <View style={styles.paymentDetails}>
                        <Text style={styles.paymentAmount}>
                          {formatCurrency(payment.amount)}
                        </Text>
                        <Text style={styles.paymentParticipants}>
                          {payment.participants.length} participants
                        </Text>
                      </View>
                      
                      <View style={styles.paymentAction}>
                        <MaterialIcons 
                          name="arrow-forward-ios" 
                          size={16} 
                          color={designSystem.textWeak} 
                        />
                      </View>
                    </TouchableOpacity>
                  ))}
                </View>
              )}
            </View>
          )}

          {/* Quick Stats */}
          <View style={styles.statsSection}>
            <Text style={styles.statsTitle}>Payment Overview</Text>
            <View style={styles.statsGrid}>
              <View style={styles.statItem}>
                <Text style={styles.statNumber}>
                  {payments.filter(p => p.status === 'pending').length}
                </Text>
                <Text style={styles.statLabel}>Pending</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statNumber}>
                  {payments.filter(p => p.status === 'paid').length}
                </Text>
                <Text style={styles.statLabel}>Paid</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statNumber}>
                  {payments.filter(p => p.status === 'overdue').length}
                </Text>
                <Text style={styles.statLabel}>Overdue</Text>
              </View>
            </View>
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
  },
  calendar: {
    borderRadius: 12,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    marginBottom: 20,
  },
  legend: {
    backgroundColor: designSystem.cardColor,
    padding: 16,
    borderRadius: 8,
    marginBottom: 20,
  },
  legendTitle: {
    fontSize: 14,
    fontFamily: 'Poppins-SemiBold',
    color: designSystem.textStrong,
    marginBottom: 10,
  },
  legendRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  legendDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 6,
  },
  legendText: {
    fontSize: 12,
    fontFamily: 'Poppins-Regular',
    color: designSystem.textStrong,
  },
  selectedDateSection: {
    marginBottom: 20,
  },
  selectedDateTitle: {
    fontSize: 16,
    fontFamily: 'Poppins-SemiBold',
    color: designSystem.textStrong,
    marginBottom: 12,
  },
  noPaymentsContainer: {
    alignItems: 'center',
    padding: 30,
    backgroundColor: designSystem.cardColor,
    borderRadius: 8,
  },
  noPaymentsText: {
    fontSize: 14,
    color: designSystem.textWeak,
    fontFamily: 'Poppins-Regular',
    marginTop: 10,
    textAlign: 'center',
  },
  paymentsList: {
    backgroundColor: designSystem.cardColor,
    borderRadius: 8,
  },
  paymentItem: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: designSystem.fill,
    flexDirection: 'row',
    alignItems: 'center',
  },
  paymentHeader: {
    flex: 1,
  },
  paymentEqubName: {
    fontSize: 16,
    fontFamily: 'Poppins-SemiBold',
    color: designSystem.textStrong,
    marginBottom: 4,
  },
  paymentStatus: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  paymentStatusText: {
    fontSize: 12,
    fontFamily: 'Poppins-Medium',
    marginLeft: 4,
  },
  paymentDetails: {
    alignItems: 'flex-end',
    marginRight: 12,
  },
  paymentAmount: {
    fontSize: 16,
    fontFamily: 'Poppins-SemiBold',
    color: designSystem.primaryColor,
    marginBottom: 2,
  },
  paymentParticipants: {
    fontSize: 12,
    fontFamily: 'Poppins-Regular',
    color: designSystem.textWeak,
  },
  paymentAction: {
    padding: 4,
  },
  statsSection: {
    backgroundColor: designSystem.cardColor,
    padding: 16,
    borderRadius: 8,
  },
  statsTitle: {
    fontSize: 16,
    fontFamily: 'Poppins-SemiBold',
    color: designSystem.textStrong,
    marginBottom: 12,
    textAlign: 'center',
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 24,
    fontFamily: 'Poppins-Bold',
    color: designSystem.primaryColor,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    fontFamily: 'Poppins-Regular',
    color: designSystem.textWeak,
  },
});

export default CalendarScreen;
