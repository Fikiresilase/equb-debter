import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  SafeAreaView,
  Alert,
  Dimensions,
  RefreshControl,
  Modal,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useFonts } from 'expo-font';
import designSystem from '../../design-system/design';
import { getEqub, Equb } from '../../services/equbServices';
import { getEqubPayments, Payment, initializePayment, openPaymentUrl } from '../../services/paymentServices';
import PaymentConfirmationModal from '../../components/PaymentConfirmationModal';
import dayjs from 'dayjs';

const { width } = Dimensions.get('window');

const EqubDetailScreen = () => {
  const { id } = useLocalSearchParams();
  const [fontsLoaded] = useFonts({
    'Poppins-Regular': require('../../assets/fonts/Poppins-Regular.ttf'),
    'Poppins-SemiBold': require('../../assets/fonts/Poppins-SemiBold.ttf'),
    'Poppins-Bold': require('../../assets/fonts/Poppins-Bold.ttf'),
  });

  const [equb, setEqub] = useState<Equb | null>(null);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    if (id) {
      loadEqubData();
    }
  }, [id]);

  const loadEqubData = async () => {
    try {
      setLoading(true);
      const [equbResponse, paymentsResponse] = await Promise.all([
        getEqub(id as string),
        getEqubPayments(id as string)
      ]);

      if (equbResponse.success) {
        setEqub(equbResponse.data);
      }
      
      if (paymentsResponse.success) {
        setPayments(paymentsResponse.data || []);
      }
    } catch (error) {
      console.error('Failed to load equb data:', error);
      Alert.alert('Error', 'Failed to load equb details');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadEqubData();
  };

  const [paymentLoading, setPaymentLoading] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [localPaymentStatus, setLocalPaymentStatus] = useState<{ [round: number]: boolean }>({});

  const handlePayNow = async () => {
    console.log('🔵 Pay Now button pressed');
    
    if (!equb) {
      console.log('❌ No equb data available');
      Alert.alert('Error', 'Equb data not available. Please refresh and try again.');
      return;
    }
    
    if (paymentLoading) {
      console.log('⏳ Payment already in progress');
      return; // Prevent multiple clicks
    }

    console.log('🎯 Starting payment confirmation for equb:', equb._id);
    
    // Show our custom confirmation modal
    setShowConfirmModal(true);
  };

  const handleCloseModal = () => {
    setShowConfirmModal(false);
  };

  const handleConfirmPayment = async () => {
    console.log('✅ User confirmed payment - proceeding with initialization');
    setShowConfirmModal(false);
    await processPayment();
  };

  const processPayment = async () => {
    try {
      setPaymentLoading(true);
      
      console.log('✨ Processing payment initialization...');
      console.log('📋 Initializing payment for equb ID:', equb?._id);
      
      // Initialize payment with optional additional amount
      console.log('📞 Calling initializePayment function...');
      const paymentResult = await initializePayment(equb!._id, 0);
      console.log('📋 Payment result received:', paymentResult);
      
      if (paymentResult.success && paymentResult.data) {
        const { checkoutUrl, txRef, amount, equbName } = paymentResult.data;
        
        console.log('✅ Payment data extracted:', { checkoutUrl, txRef, amount, equbName });
        
        if (checkoutUrl) {
          console.log('✅ Payment initialized successfully, showing success alert...');
          
          Alert.alert(
            'Payment Ready!',
            `Payment of ${formatCurrency(amount)} for "${equbName}" has been initialized.\n\nTransaction: ${txRef}\n\nReady to open payment page.`,
            [
              {
                text: 'Open Payment',
                onPress: async () => {
                  console.log('🎯 User chose to open payment');
                  try {
                    console.log('🌐 Opening payment URL:', checkoutUrl);
                    await openPaymentUrl(checkoutUrl);
                    
                    // Show completion message after opening URL
                    setTimeout(() => {
                      console.log('⏰ Showing completion message');
                      Alert.alert(
                        'Payment Page Opened',
                        'Complete your payment in the opened page. Your payment status will be updated automatically.',
                        [
                          { 
                            text: 'Payment Completed', 
                            onPress: () => {
                              console.log('✅ User confirmed payment completion');
                              // Mark payment as complete locally
                              if (equb) {
                                console.log('💾 Marking payment as complete for round', equb.currentRound);
                                setLocalPaymentStatus(prev => ({
                                  ...prev,
                                  [equb.currentRound]: true
                                }));
                                console.log('✅ Payment status updated locally!');
                              }
                              // Don't refresh immediately to avoid interference
                              console.log('🔄 Payment completion process finished');
                            }
                          },
                          { 
                            text: 'Cancel', 
                            style: 'cancel',
                            onPress: () => {
                              console.log('❌ User did not complete payment');
                              // Only refresh on cancel to get latest data
                              onRefresh();
                            }
                          }
                        ]
                      );
                    }, 1000);
                  } catch (urlError) {
                    console.error('❌ Failed to open payment URL:', urlError);
                    Alert.alert(
                      'Error',
                      'Failed to open payment page. Please try again or contact support.'
                    );
                  }
                }
              },
              {
                text: 'Cancel',
                style: 'cancel',
                onPress: () => {
                  console.log('❌ User cancelled opening payment page');
                }
              }
            ]
          );
        } else {
          console.log('❌ No checkout URL in response');
          Alert.alert(
            'Error',
            'Payment checkout URL not available. Please try again.'
          );
        }
      } else {
        const errorMessage = paymentResult.error || 
          paymentResult.message || 
          'Failed to initialize payment. Please try again.';
        
        console.error('❌ Payment initialization failed:', errorMessage);
        Alert.alert('Payment Error', errorMessage);
      }
    } catch (error: any) {
      console.error('❌ Payment processing error:', error);
      const errorMessage = error.message || 'An error occurred while processing payment';
      Alert.alert('Error', errorMessage);
    } finally {
      console.log('🏁 Payment processing complete, resetting loading state');
      setPaymentLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return '#27ae60';
      case 'expired': return '#e74c3c';
      case 'canceled': return '#95a5a6';
      default: return designSystem.textWeak;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active': return 'check-circle';
      case 'expired': return 'schedule';
      case 'canceled': return 'cancel';
      default: return 'help';
    }
  };

  const formatCurrency = (amount: number) => {
    return `${amount.toLocaleString()} ETB`;
  };

  const calculateProgress = () => {
    if (!equb) return 0;
    const current = equb.currentRound || 0;
    const total = parseInt(equb.roundCycle) || 1;
    return (current / total) * 100;
  };

  const getTotalContribution = () => {
    if (!equb) return 0;
    return equb.price * (equb.currentRound || 0);
  };

  const getNextPaymentDate = () => {
    if (!equb || equb.status !== 'active') return null;
    
    const now = dayjs();
    let nextDate;
    
    switch (equb.round) {
      case 'daily':
        nextDate = now.add(1, 'day');
        break;
      case 'weekly':
        nextDate = now.add(1, 'week');
        break;
      case 'monthly':
        nextDate = now.add(1, 'month');
        break;
      default:
        return null;
    }
    
    return nextDate.format('MMM D, YYYY');
  };

  const hasUserPaidCurrentRound = () => {
    if (!equb) {
      console.log('🔍 hasUserPaidCurrentRound: No equb data');
      return false;
    }
    
    console.log('🔍 ===== CHECKING PAYMENT STATUS =====');
    console.log('🔍 Current round:', equb.currentRound);
    console.log('🔍 All local payment status:', localPaymentStatus);
    console.log('🔍 Available payments from API:', payments.map(p => ({ id: p._id, round: p.round, amount: p.baseAmount, status: p.paymentStatus })));
    
    // First check local payment status (for immediate UI feedback)
    const hasLocalPayment = localPaymentStatus[equb.currentRound] === true;
    console.log('🔍 Local payment status for round', equb.currentRound, ':', hasLocalPayment);
    
    if (hasLocalPayment) {
      console.log('✅ PAYMENT FOUND IN LOCAL STATUS - USER HAS PAID');
      return true;
    }
    
    // Then check if there's a COMPLETED payment for the current round from API
    if (payments && payments.length > 0) {
      const currentRoundPayment = payments.find(payment => 
        payment.round === equb.currentRound && 
        payment.paymentStatus === 'success' // Only count successful payments
      );
      
      console.log('🔍 Current round COMPLETED payment found in API:', !!currentRoundPayment, currentRoundPayment);
      if (currentRoundPayment) {
        console.log('✅ COMPLETED PAYMENT FOUND IN API - USER HAS PAID');
        return true;
      }
      
      // Check for any payment for current round (for debugging)
      const anyCurrentRoundPayment = payments.find(payment => payment.round === equb.currentRound);
      if (anyCurrentRoundPayment) {
        console.log('🔍 Found payment for current round but status is:', anyCurrentRoundPayment.paymentStatus);
      }
    }
    
    console.log('❌ NO COMPLETED PAYMENT FOUND FOR CURRENT ROUND - USER HAS NOT PAID');
    console.log('🔍 ===== END PAYMENT STATUS CHECK =====');
    return false;
  };

  const renderStatCard = (title: string, value: string, icon: string, iconColor: string) => (
    <View style={[styles.statCard, { flex: 1 }]}>
      <View style={styles.statContainer}>
        <View style={[styles.statIcon, { backgroundColor: iconColor }]}>
          <MaterialIcons name={icon as any} size={20} color="#fff" />
        </View>
        <Text style={styles.statValue}>{value}</Text>
        <Text style={styles.statTitle}>{title}</Text>
      </View>
    </View>
  );

  const renderParticipant = (participant: any, index: number) => (
    <View key={participant._id || index} style={styles.participantItem}>
      <View style={styles.participantAvatar}>
        <Text style={styles.participantInitial}>
          {participant.user?.name?.charAt(0) || 'U'}
        </Text>
      </View>
      <View style={styles.participantInfo}>
        <Text style={styles.participantName}>
          {participant.user?.name || 'Unknown User'}
        </Text>
        <Text style={styles.participantStatus}>
          Round {participant.currentRound} • {participant.isActive ? 'Active' : 'Inactive'}
        </Text>
      </View>
      <Text style={styles.participantPhone}>
        {participant.user?.phone || 'N/A'}
      </Text>
    </View>
  );

  const renderRecentPayment = (payment: Payment, index: number) => (
    <View key={payment._id || index} style={styles.paymentItem}>
      <View style={styles.paymentIcon}>
        <MaterialIcons 
          name="payment" 
          size={20} 
          color={designSystem.primaryColor} 
        />
      </View>
      <View style={styles.paymentInfo}>
        <Text style={styles.paymentAmount}>
          {formatCurrency(payment.baseAmount + (payment.additionalAmount || 0))}
        </Text>
        <Text style={styles.paymentDate}>
          Round {payment.round} • {dayjs(payment.createdAt).format('MMM D, YYYY')}
        </Text>
      </View>
    </View>
  );

  if (!fontsLoaded || loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={designSystem.primaryColor} />
          <Text style={styles.loadingText}>Loading equb details...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!equb) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <MaterialIcons name="error" size={64} color={designSystem.textWeak} />
          <Text style={styles.errorTitle}>Equb Not Found</Text>
          <Text style={styles.errorText}>The requested equb could not be loaded.</Text>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <Text style={styles.backButtonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const progress = calculateProgress();
  const totalContribution = getTotalContribution();
  const nextPaymentDate = getNextPaymentDate();

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backIconButton}
          onPress={() => router.back()}
        >
          <MaterialIcons name="arrow-back" size={24} color={designSystem.textStrong} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Equb Details</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView 
        style={styles.scrollView}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[designSystem.primaryColor]}
            tintColor={designSystem.primaryColor}
          />
        }
      >
        {/* Equb Info Card */}
        <View style={styles.infoCard}>
          <View style={[styles.infoGradient, { backgroundColor: '#52D6C0' }]}>
            <View style={styles.infoHeader}>
              <View>
                <Text style={styles.equbName}>{equb.name}</Text>
                <View style={styles.statusContainer}>
                  <MaterialIcons
                    name={getStatusIcon(equb.status)}
                    size={16}
                    color="#fff"
                  />
                  <Text style={styles.statusText}>
                    {equb.status.charAt(0).toUpperCase() + equb.status.slice(1)}
                  </Text>
                </View>
              </View>
            </View>

            <View style={styles.progressContainer}>
              <Text style={styles.progressText}>
                Round {equb.currentRound} of {equb.roundCycle}
              </Text>
              <View style={styles.progressBar}>
                <View style={[styles.progressFill, { width: `${progress}%` }]} />
              </View>
              <Text style={styles.progressPercentage}>{Math.round(progress)}% Complete</Text>
            </View>
          </View>
        </View>

        {/* Statistics */}
        <View style={styles.statsContainer}>
          {renderStatCard(
            'Contribution',
            formatCurrency(equb.price),
            'payments',
            '#FF6B6B'
          )}
          {renderStatCard(
            'Total Pool',
            formatCurrency(totalContribution),
            'account-balance-wallet',
            '#4ECDC4'
          )}
        </View>

        <View style={styles.statsContainer}>
          {renderStatCard(
            'Participants',
            equb.equbParticipators?.length?.toString() || '0',
            'group',
            '#45B7D1'
          )}
          {renderStatCard(
            'Frequency',
            equb.round.charAt(0).toUpperCase() + equb.round.slice(1),
            'schedule',
            '#96CEB4'
          )}
        </View>

        {/* Next Payment Info - Only show if user hasn't paid current round */}
        {nextPaymentDate && equb.status === 'active' && !hasUserPaidCurrentRound() && (
          <View style={styles.nextPaymentCard}>
            <View style={styles.nextPaymentHeader}>
              <MaterialIcons name="schedule" size={24} color={designSystem.primaryColor} />
              <Text style={styles.nextPaymentTitle}>Next Payment</Text>
            </View>
            <Text style={styles.nextPaymentDate}>{nextPaymentDate}</Text>
            <Text style={styles.nextPaymentAmount}>
              {formatCurrency(equb.price)}
            </Text>
            <TouchableOpacity 
              style={[styles.payNowButton, paymentLoading && styles.disabledButton]}
              onPress={handlePayNow}
              disabled={paymentLoading}
            >
              {paymentLoading ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <Text style={styles.payNowButtonText}>Pay Now</Text>
              )}
            </TouchableOpacity>
          </View>
        )}
        
        {/* Payment Status Message - Show when user has paid current round */}
        {nextPaymentDate && equb.status === 'active' && hasUserPaidCurrentRound() && (
          <View style={styles.paymentStatusCard}>
            <View style={styles.paymentStatusHeader}>
              <MaterialIcons name="check-circle" size={24} color="#27ae60" />
              <Text style={styles.paymentStatusTitle}>Payment Complete</Text>
            </View>
            <Text style={styles.paymentStatusMessage}>
              You have successfully paid for round {equb.currentRound}.
            </Text>
            <Text style={styles.paymentStatusAmount}>
              Paid: {formatCurrency(equb.price)}
            </Text>
          </View>
        )}

        {/* Participants */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            Participants ({equb.equbParticipators?.length || 0})
          </Text>
          {equb.equbParticipators?.map((participant, index) => 
            renderParticipant(participant, index)
          )}
        </View>

        {/* Recent Payments */}
        {payments.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Recent Payments</Text>
            {payments.slice(0, 5).map((payment, index) => 
              renderRecentPayment(payment, index)
            )}
            {payments.length > 5 && (
              <TouchableOpacity style={styles.viewAllButton}>
                <Text style={styles.viewAllText}>View All Payments</Text>
                <MaterialIcons name="chevron-right" size={20} color={designSystem.primaryColor} />
              </TouchableOpacity>
            )}
          </View>
        )}

        {/* Action Buttons */}
        <View style={styles.actionButtons}>
          <TouchableOpacity 
            style={[styles.actionButton, styles.secondaryActionButton]}
            onPress={() => {/* Add invite functionality */}}
          >
            <MaterialIcons name="person-add" size={20} color={designSystem.primaryColor} />
            <Text style={styles.secondaryActionText}>Invite Member</Text>
          </TouchableOpacity>
          
          {/* Test Button - for testing payment completion */}
          {equb && (
            <TouchableOpacity 
              style={[styles.actionButton, { backgroundColor: '#e74c3c' }]}
              onPress={() => {
                console.log('🧪 Testing payment completion for round:', equb.currentRound);
                setLocalPaymentStatus(prev => ({
                  ...prev,
                  [equb.currentRound]: !prev[equb.currentRound]
                }));
                console.log('🗮 Payment status toggled');
              }}
            >
              <MaterialIcons name="science" size={20} color="#fff" />
              <Text style={[styles.secondaryActionText, { color: '#fff' }]}>
                {localPaymentStatus[equb.currentRound] ? 'Mark as Unpaid' : 'Mark as Paid'} (Test)
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </ScrollView>
      
      {/* Payment Confirmation Modal */}
      {equb && (
        <PaymentConfirmationModal
          visible={showConfirmModal}
          onClose={handleCloseModal}
          onConfirm={handleConfirmPayment}
          loading={paymentLoading}
          paymentDetails={{
            equbName: equb.name,
            amount: equb.price,
            dueDate: nextPaymentDate || new Date().toISOString(),
            description: `Round ${equb.currentRound} of ${equb.roundCycle} payment for ${equb.name}`,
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
    paddingHorizontal: 40,
  },
  errorTitle: {
    fontSize: 20,
    fontFamily: 'Poppins-SemiBold',
    color: designSystem.textStrong,
    marginTop: 20,
    marginBottom: 10,
  },
  errorText: {
    fontSize: 14,
    fontFamily: 'Poppins-Regular',
    color: designSystem.textWeak,
    textAlign: 'center',
    marginBottom: 30,
  },
  backButton: {
    backgroundColor: designSystem.primaryColor,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
  },
  backButtonText: {
    fontSize: 16,
    fontFamily: 'Poppins-SemiBold',
    color: '#fff',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    backgroundColor: designSystem.cardColor,
    borderBottomWidth: 1,
    borderBottomColor: designSystem.border,
  },
  backIconButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: designSystem.fill,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontFamily: 'Poppins-SemiBold',
    color: designSystem.textStrong,
  },
  headerSpacer: {
    width: 40,
    height: 40,
  },
  moreButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: designSystem.fill,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollView: {
    flex: 1,
  },
  infoCard: {
    margin: 20,
    borderRadius: 16,
    overflow: 'hidden',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  infoGradient: {
    padding: 20,
  },
  infoHeader: {
    marginBottom: 20,
  },
  equbName: {
    fontSize: 24,
    fontFamily: 'Poppins-Bold',
    color: '#fff',
    marginBottom: 8,
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusText: {
    fontSize: 14,
    fontFamily: 'Poppins-Medium',
    color: '#fff',
    marginLeft: 4,
  },
  progressContainer: {
    marginTop: 10,
  },
  progressText: {
    fontSize: 16,
    fontFamily: 'Poppins-SemiBold',
    color: '#fff',
    marginBottom: 8,
  },
  progressBar: {
    height: 8,
    backgroundColor: 'rgba(255,255,255,0.3)',
    borderRadius: 4,
    marginBottom: 8,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#fff',
    borderRadius: 4,
  },
  progressPercentage: {
    fontSize: 12,
    fontFamily: 'Poppins-Regular',
    color: '#fff',
    textAlign: 'right',
  },
  statsContainer: {
    flexDirection: 'row',
    marginHorizontal: 20,
    marginBottom: 10,
    gap: 10,
  },
  statCard: {
    backgroundColor: designSystem.cardColor,
    borderRadius: 12,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  statContainer: {
    padding: 16,
    alignItems: 'center',
    minHeight: 100,
    justifyContent: 'center',
  },
  statIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  statGradient: {
    padding: 16,
    alignItems: 'center',
    minHeight: 100,
    justifyContent: 'center',
  },
  statValue: {
    fontSize: 18,
    fontFamily: 'Poppins-Bold',
    color: designSystem.textStrong,
    marginTop: 8,
    textAlign: 'center',
  },
  statTitle: {
    fontSize: 12,
    fontFamily: 'Poppins-Regular',
    color: designSystem.textWeak,
    marginTop: 4,
    textAlign: 'center',
  },
  nextPaymentCard: {
    backgroundColor: designSystem.cardColor,
    margin: 20,
    padding: 20,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: designSystem.primaryColor,
  },
  nextPaymentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  nextPaymentTitle: {
    fontSize: 18,
    fontFamily: 'Poppins-SemiBold',
    color: designSystem.textStrong,
    marginLeft: 8,
  },
  nextPaymentDate: {
    fontSize: 16,
    fontFamily: 'Poppins-Regular',
    color: designSystem.textWeak,
    marginBottom: 8,
  },
  nextPaymentAmount: {
    fontSize: 20,
    fontFamily: 'Poppins-Bold',
    color: designSystem.primaryColor,
    marginBottom: 16,
  },
  payNowButton: {
    backgroundColor: designSystem.primaryColor,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  payNowButtonText: {
    fontSize: 14,
    fontFamily: 'Poppins-SemiBold',
    color: '#fff',
  },
  disabledButton: {
    opacity: 0.6,
  },
  paymentStatusCard: {
    backgroundColor: '#f8fff9',
    margin: 20,
    padding: 20,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#27ae60',
    borderWidth: 1,
    borderColor: '#e8f5e8',
  },
  paymentStatusHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  paymentStatusTitle: {
    fontSize: 18,
    fontFamily: 'Poppins-SemiBold',
    color: '#27ae60',
    marginLeft: 8,
  },
  paymentStatusMessage: {
    fontSize: 14,
    fontFamily: 'Poppins-Regular',
    color: designSystem.textWeak,
    marginBottom: 8,
    lineHeight: 20,
  },
  paymentStatusAmount: {
    fontSize: 16,
    fontFamily: 'Poppins-SemiBold',
    color: '#27ae60',
  },
  section: {
    margin: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontFamily: 'Poppins-SemiBold',
    color: designSystem.textStrong,
    marginBottom: 16,
  },
  participantItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: designSystem.cardColor,
    padding: 12,
    marginBottom: 8,
    borderRadius: 8,
  },
  participantAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: designSystem.primaryColor,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  participantInitial: {
    fontSize: 16,
    fontFamily: 'Poppins-Bold',
    color: '#fff',
  },
  participantInfo: {
    flex: 1,
  },
  participantName: {
    fontSize: 16,
    fontFamily: 'Poppins-SemiBold',
    color: designSystem.textStrong,
  },
  participantStatus: {
    fontSize: 12,
    fontFamily: 'Poppins-Regular',
    color: designSystem.textWeak,
  },
  participantPhone: {
    fontSize: 12,
    fontFamily: 'Poppins-Regular',
    color: designSystem.textWeak,
  },
  paymentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: designSystem.cardColor,
    padding: 12,
    marginBottom: 8,
    borderRadius: 8,
  },
  paymentIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: designSystem.fill,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  paymentInfo: {
    flex: 1,
  },
  paymentAmount: {
    fontSize: 16,
    fontFamily: 'Poppins-SemiBold',
    color: designSystem.textStrong,
  },
  paymentDate: {
    fontSize: 12,
    fontFamily: 'Poppins-Regular',
    color: designSystem.textWeak,
  },
  viewAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    marginTop: 8,
  },
  viewAllText: {
    fontSize: 14,
    fontFamily: 'Poppins-Medium',
    color: designSystem.primaryColor,
    marginRight: 4,
  },
  actionButtons: {
    padding: 20,
    gap: 12,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 12,
  },
  primaryActionButton: {
    backgroundColor: designSystem.primaryColor,
  },
  secondaryActionButton: {
    backgroundColor: designSystem.cardColor,
    borderWidth: 1,
    borderColor: designSystem.primaryColor,
  },
  primaryActionText: {
    fontSize: 16,
    fontFamily: 'Poppins-SemiBold',
    color: '#fff',
    marginLeft: 8,
  },
  secondaryActionText: {
    fontSize: 16,
    fontFamily: 'Poppins-SemiBold',
    color: designSystem.primaryColor,
    marginLeft: 8,
  },
});

export default EqubDetailScreen;
