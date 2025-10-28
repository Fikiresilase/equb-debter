import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import designSystem from '../../design-system/design';
import { getPaymentById, updatePaymentStatus } from '../../services/paymentServices';
import PaymentConfirmationModal from '../../components/PaymentConfirmationModal';

interface PaymentDetails {
  _id: string;
  equbId: string;
  equbName: string;
  amount: number;
  dueDate: string;
  status: 'pending' | 'paid' | 'overdue';
  participants: Array<{
    userId: string;
    name: string;
    phone: string;
    status: 'pending' | 'paid';
    paidDate?: string;
    paidAmount?: number;
  }>;
  totalPaid: number;
  totalPending: number;
  description?: string;
}

const PaymentDetailsScreen = () => {
  const { id } = useLocalSearchParams();
  const [payment, setPayment] = useState<PaymentDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [pendingAction, setPendingAction] = useState<'paid' | 'pending' | null>(null);

  useEffect(() => {
    if (id) {
      loadPaymentDetails();
    }
  }, [id]);

  const loadPaymentDetails = async () => {
    try {
      setLoading(true);
      const response = await getPaymentById(id as string);
      
      if (response.success && response.data) {
        setPayment(response.data);
      } else {
        Alert.alert('Error', 'Payment not found');
        router.back();
      }
    } catch (error) {
      console.error('Failed to load payment details:', error);
      Alert.alert('Error', 'Failed to load payment details');
      router.back();
    } finally {
      setLoading(false);
    }
  };

  const handleShowConfirmationModal = (action: 'paid' | 'pending') => {
    setPendingAction(action);
    setShowConfirmModal(true);
  };

  const handleCloseModal = () => {
    setShowConfirmModal(false);
    setPendingAction(null);
  };

  const handleConfirmPayment = async () => {
    if (!payment || !pendingAction) return;

    try {
      setUpdating(true);
      const response = await updatePaymentStatus(payment._id, pendingAction);
      
      if (response.success) {
        setPayment(prev => prev ? { ...prev, status: pendingAction } : null);
        setShowConfirmModal(false);
        setPendingAction(null);
        Alert.alert('Success', `Payment marked as ${pendingAction}`);
      } else {
        Alert.alert('Error', 'Failed to update payment status');
      }
    } catch (error) {
      console.error('Failed to update payment status:', error);
      Alert.alert('Error', 'Failed to update payment status');
    } finally {
      setUpdating(false);
    }
  };

  const updateStatus = async (newStatus: 'paid' | 'pending') => {
    if (!payment) return;

    try {
      setUpdating(true);
      const response = await updatePaymentStatus(payment._id, newStatus);
      
      if (response.success) {
        setPayment(prev => prev ? { ...prev, status: newStatus } : null);
        Alert.alert('Success', `Payment marked as ${newStatus}`);
      } else {
        Alert.alert('Error', 'Failed to update payment status');
      }
    } catch (error) {
      console.error('Failed to update payment status:', error);
      Alert.alert('Error', 'Failed to update payment status');
    } finally {
      setUpdating(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return `${amount.toFixed(2)} ETB`;
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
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
          <Text style={styles.loadingText}>Loading payment details...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!payment) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <MaterialIcons name="error-outline" size={64} color={designSystem.textWeak} />
          <Text style={styles.errorText}>Payment not found</Text>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <Text style={styles.backButtonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.content}>
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity 
              style={styles.backIcon}
              onPress={() => router.back()}
            >
              <MaterialIcons name="arrow-back" size={24} color={designSystem.textStrong} />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Payment Details</Text>
          </View>

          {/* Payment Info Card */}
          <View style={styles.paymentCard}>
            <View style={styles.paymentHeader}>
              <View style={styles.paymentTitleSection}>
                <Text style={styles.equbName}>{payment.equbName}</Text>
                <Text style={styles.dueDate}>Due: {formatDate(payment.dueDate)}</Text>
              </View>
              <View style={styles.statusContainer}>
                <MaterialIcons
                  name={getStatusIcon(payment.status)}
                  size={24}
                  color={getStatusColor(payment.status)}
                />
                <Text style={[
                  styles.statusText,
                  { color: getStatusColor(payment.status) }
                ]}>
                  {payment.status.charAt(0).toUpperCase() + payment.status.slice(1)}
                </Text>
              </View>
            </View>

            <View style={styles.amountSection}>
              <Text style={styles.amountLabel}>Total Amount</Text>
              <Text style={styles.amountValue}>{formatCurrency(payment.amount)}</Text>
            </View>

            {payment.description && (
              <View style={styles.descriptionSection}>
                <Text style={styles.descriptionLabel}>Description</Text>
                <Text style={styles.descriptionText}>{payment.description}</Text>
              </View>
            )}
          </View>

          {/* Payment Progress */}
          <View style={styles.progressCard}>
            <Text style={styles.progressTitle}>Payment Progress</Text>
            <View style={styles.progressStats}>
              <View style={styles.progressItem}>
                <Text style={styles.progressNumber}>{formatCurrency(payment.totalPaid)}</Text>
                <Text style={styles.progressLabel}>Paid</Text>
              </View>
              <View style={styles.progressItem}>
                <Text style={styles.progressNumber}>{formatCurrency(payment.totalPending)}</Text>
                <Text style={styles.progressLabel}>Pending</Text>
              </View>
              <View style={styles.progressItem}>
                <Text style={styles.progressNumber}>{payment.participants.length}</Text>
                <Text style={styles.progressLabel}>Participants</Text>
              </View>
            </View>
            
            <View style={styles.progressBarContainer}>
              <View style={styles.progressBar}>
                <View 
                  style={[
                    styles.progressFill,
                    { 
                      width: `${(payment.totalPaid / payment.amount) * 100}%`,
                      backgroundColor: '#27ae60'
                    }
                  ]}
                />
              </View>
              <Text style={styles.progressPercentage}>
                {((payment.totalPaid / payment.amount) * 100).toFixed(1)}% Complete
              </Text>
            </View>
          </View>

          {/* Participants List */}
          <View style={styles.participantsCard}>
            <Text style={styles.participantsTitle}>Participants</Text>
            {payment.participants.map((participant, index) => (
              <View key={participant.userId} style={styles.participantItem}>
                <View style={styles.participantInfo}>
                  <Text style={styles.participantName}>{participant.name}</Text>
                  <Text style={styles.participantPhone}>{participant.phone}</Text>
                  {participant.paidDate && (
                    <Text style={styles.paidDate}>
                      Paid on {formatDate(participant.paidDate)}
                    </Text>
                  )}
                </View>
                
                <View style={styles.participantStatus}>
                  {participant.status === 'paid' ? (
                    <View style={styles.paidStatus}>
                      <MaterialIcons name="check-circle" size={20} color="#27ae60" />
                      <Text style={styles.paidText}>
                        {formatCurrency(participant.paidAmount || payment.amount)}
                      </Text>
                    </View>
                  ) : (
                    <View style={styles.pendingStatus}>
                      <MaterialIcons name="schedule" size={20} color="#f39c12" />
                      <Text style={styles.pendingText}>Pending</Text>
                    </View>
                  )}
                </View>
              </View>
            ))}
          </View>

          {/* Action Buttons */}
          {payment.status !== 'paid' && (
            <View style={styles.actionButtons}>
              <TouchableOpacity
                style={[styles.actionButton, styles.markPaidButton]}
                onPress={() => handleShowConfirmationModal('paid')}
                disabled={updating}
              >
                <MaterialIcons name="check-circle" size={20} color="#FFFFFF" />
                <Text style={styles.actionButtonText}>Pay Now</Text>
              </TouchableOpacity>

              {payment.status === 'overdue' && (
                <TouchableOpacity
                  style={[styles.actionButton, styles.markPendingButton]}
                  onPress={() => handleShowConfirmationModal('pending')}
                  disabled={updating}
                >
                  <MaterialIcons name="schedule" size={20} color="#FFFFFF" />
                  <Text style={styles.actionButtonText}>Mark as Pending</Text>
                </TouchableOpacity>
              )}
            </View>
          )}
        </View>
      </ScrollView>
      
      {/* Payment Confirmation Modal */}
      {payment && (
        <PaymentConfirmationModal
          visible={showConfirmModal}
          onClose={handleCloseModal}
          onConfirm={handleConfirmPayment}
          loading={updating}
          paymentDetails={{
            equbName: payment.equbName,
            amount: payment.amount,
            dueDate: payment.dueDate,
            description: payment.description,
          }}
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
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  errorText: {
    fontSize: 18,
    color: designSystem.textWeak,
    fontFamily: 'Poppins-Regular',
    marginTop: 20,
    marginBottom: 30,
    textAlign: 'center',
  },
  backButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: designSystem.primaryColor,
    borderRadius: 6,
  },
  backButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontFamily: 'Poppins-SemiBold',
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  backIcon: {
    padding: 8,
    marginRight: 12,
  },
  headerTitle: {
    fontSize: 20,
    fontFamily: 'Poppins-SemiBold',
    color: designSystem.textStrong,
  },
  paymentCard: {
    backgroundColor: designSystem.cardColor,
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  paymentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  paymentTitleSection: {
    flex: 1,
  },
  equbName: {
    fontSize: 20,
    fontFamily: 'Poppins-SemiBold',
    color: designSystem.textStrong,
    marginBottom: 4,
  },
  dueDate: {
    fontSize: 14,
    fontFamily: 'Poppins-Regular',
    color: designSystem.textWeak,
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusText: {
    fontSize: 14,
    fontFamily: 'Poppins-SemiBold',
    marginLeft: 6,
  },
  amountSection: {
    alignItems: 'center',
    paddingVertical: 20,
    borderTopWidth: 1,
    borderTopColor: designSystem.fill,
  },
  amountLabel: {
    fontSize: 14,
    fontFamily: 'Poppins-Regular',
    color: designSystem.textWeak,
    marginBottom: 8,
  },
  amountValue: {
    fontSize: 28,
    fontFamily: 'Poppins-Bold',
    color: designSystem.primaryColor,
  },
  descriptionSection: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: designSystem.fill,
  },
  descriptionLabel: {
    fontSize: 14,
    fontFamily: 'Poppins-SemiBold',
    color: designSystem.textStrong,
    marginBottom: 8,
  },
  descriptionText: {
    fontSize: 14,
    fontFamily: 'Poppins-Regular',
    color: designSystem.textWeak,
    lineHeight: 20,
  },
  progressCard: {
    backgroundColor: designSystem.cardColor,
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
  },
  progressTitle: {
    fontSize: 16,
    fontFamily: 'Poppins-SemiBold',
    color: designSystem.textStrong,
    marginBottom: 16,
    textAlign: 'center',
  },
  progressStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 20,
  },
  progressItem: {
    alignItems: 'center',
  },
  progressNumber: {
    fontSize: 16,
    fontFamily: 'Poppins-SemiBold',
    color: designSystem.primaryColor,
    marginBottom: 4,
  },
  progressLabel: {
    fontSize: 12,
    fontFamily: 'Poppins-Regular',
    color: designSystem.textWeak,
  },
  progressBarContainer: {
    marginTop: 16,
  },
  progressBar: {
    height: 8,
    backgroundColor: designSystem.fill,
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  progressPercentage: {
    fontSize: 12,
    fontFamily: 'Poppins-Medium',
    color: designSystem.textWeak,
    textAlign: 'center',
  },
  participantsCard: {
    backgroundColor: designSystem.cardColor,
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
  },
  participantsTitle: {
    fontSize: 16,
    fontFamily: 'Poppins-SemiBold',
    color: designSystem.textStrong,
    marginBottom: 16,
  },
  participantItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: designSystem.fill,
  },
  participantInfo: {
    flex: 1,
  },
  participantName: {
    fontSize: 14,
    fontFamily: 'Poppins-SemiBold',
    color: designSystem.textStrong,
    marginBottom: 2,
  },
  participantPhone: {
    fontSize: 12,
    fontFamily: 'Poppins-Regular',
    color: designSystem.textWeak,
  },
  paidDate: {
    fontSize: 11,
    fontFamily: 'Poppins-Regular',
    color: '#27ae60',
    marginTop: 2,
  },
  participantStatus: {
    alignItems: 'flex-end',
  },
  paidStatus: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  paidText: {
    fontSize: 12,
    fontFamily: 'Poppins-SemiBold',
    color: '#27ae60',
    marginLeft: 6,
  },
  pendingStatus: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  pendingText: {
    fontSize: 12,
    fontFamily: 'Poppins-Regular',
    color: '#f39c12',
    marginLeft: 6,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 8,
    gap: 8,
  },
  markPaidButton: {
    backgroundColor: '#27ae60',
  },
  markPendingButton: {
    backgroundColor: '#f39c12',
  },
  actionButtonText: {
    fontSize: 14,
    fontFamily: 'Poppins-SemiBold',
    color: '#FFFFFF',
  },
});

export default PaymentDetailsScreen;
