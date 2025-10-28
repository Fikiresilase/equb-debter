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
  TextInput,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useFonts } from 'expo-font';
import designSystem from '../../design-system/design';
import { getParticipatedEqubs, getCollectedEqubs, Equb } from '../../services/equbServices';
import dayjs from 'dayjs';

const EqubsScreen = () => {
  const [fontsLoaded] = useFonts({
    'Poppins-Regular': require('../../assets/fonts/Poppins-Regular.ttf'),
    'Poppins-SemiBold': require('../../assets/fonts/Poppins-SemiBold.ttf'),
    'Poppins-Bold': require('../../assets/fonts/Poppins-Bold.ttf'),
  });

  const [participatedEqubs, setParticipatedEqubs] = useState<Equb[]>([]);
  const [collectedEqubs, setCollectedEqubs] = useState<Equb[]>([]);
  const [filteredEqubs, setFilteredEqubs] = useState<Equb[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'all' | 'participated' | 'collected'>('all');

  useEffect(() => {
    loadEqubs();
  }, []);

  useEffect(() => {
    filterEqubs();
  }, [participatedEqubs, collectedEqubs, searchQuery, activeTab]);

  const loadEqubs = async () => {
    try {
      setLoading(true);
      const [participated, collected] = await Promise.all([
        getParticipatedEqubs(),
        getCollectedEqubs()
      ]);

      setParticipatedEqubs(participated.data || []);
      setCollectedEqubs(collected.data || []);
    } catch (error) {
      console.error('Failed to load equbs:', error);
      Alert.alert('Error', 'Failed to load your Equbs');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const filterEqubs = () => {
    let allEqubs: Equb[] = [];
    
    switch (activeTab) {
      case 'participated':
        allEqubs = participatedEqubs;
        break;
      case 'collected':
        allEqubs = collectedEqubs;
        break;
      default:
        allEqubs = [...participatedEqubs, ...collectedEqubs];
        break;
    }

    if (searchQuery.trim()) {
      allEqubs = allEqubs.filter(equb =>
        equb.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        equb.round.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    setFilteredEqubs(allEqubs);
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadEqubs();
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

  const renderTabButton = (
    tab: 'all' | 'participated' | 'collected',
    title: string,
    count: number
  ) => (
    <TouchableOpacity
      style={[styles.tabButton, activeTab === tab && styles.activeTabButton]}
      onPress={() => setActiveTab(tab)}
    >
      <Text style={[styles.tabButtonText, activeTab === tab && styles.activeTabButtonText]}>
        {title}
      </Text>
      <Text style={[styles.tabCount, activeTab === tab && styles.activeTabCount]}>
        ({count})
      </Text>
    </TouchableOpacity>
  );

  const renderEqubItem = ({ item }: { item: Equb }) => {
    const isCollected = collectedEqubs.some(equb => equb._id === item._id);
    const daysToEnd = dayjs(item.endDate).diff(dayjs(), 'day');
    
    return (
      <TouchableOpacity
        style={styles.equbItem}
        onPress={() => router.push(`/equb/${item._id}`)}
        activeOpacity={0.7}
      >
        <View style={styles.equbHeader}>
          <View style={styles.equbTitleRow}>
            <Text style={styles.equbName}>{item.name}</Text>
            {isCollected && (
              <View style={styles.collectorBadge}>
                <MaterialIcons name="star" size={12} color="#fff" />
                <Text style={styles.collectorText}>Collector</Text>
              </View>
            )}
          </View>
          
          <View style={styles.statusContainer}>
            <MaterialIcons
              name={getStatusIcon(item.status)}
              size={16}
              color={getStatusColor(item.status)}
            />
            <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>
              {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
            </Text>
          </View>
        </View>

        <View style={styles.equbDetails}>
          <View style={styles.detailRow}>
            <MaterialIcons name="payments" size={16} color={designSystem.textWeak} />
            <Text style={styles.detailText}>
              {formatCurrency(item.price)} per {item.round}
            </Text>
          </View>
          
          <View style={styles.detailRow}>
            <MaterialIcons name="group" size={16} color={designSystem.textWeak} />
            <Text style={styles.detailText}>
              {Array.isArray(item.equbParticipators) 
                ? item.equbParticipators.length 
                : 'N/A'} participants
            </Text>
          </View>

          <View style={styles.detailRow}>
            <MaterialIcons name="schedule" size={16} color={designSystem.textWeak} />
            <Text style={styles.detailText}>
              Round {item.currentRound || 0} of {item.roundCycle || 0}
            </Text>
          </View>

          {item.status === 'active' && daysToEnd > 0 && (
            <View style={styles.detailRow}>
              <MaterialIcons name="timer" size={16} color={designSystem.textWeak} />
              <Text style={styles.detailText}>
                {daysToEnd} day{daysToEnd !== 1 ? 's' : ''} remaining
              </Text>
            </View>
          )}
        </View>

        <View style={styles.equbFooter}>
          <Text style={styles.startDate}>
            Started {dayjs(item.startDate).format('MMM D, YYYY')}
          </Text>
          <MaterialIcons 
            name="chevron-right" 
            size={20} 
            color={designSystem.textWeak} 
          />
        </View>
      </TouchableOpacity>
    );
  };

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <MaterialIcons 
        name="group-work" 
        size={64} 
        color={designSystem.textWeak} 
      />
      <Text style={styles.emptyStateTitle}>
        {searchQuery ? 'No Matching Equbs' : 'No Equbs Yet'}
      </Text>
      <Text style={styles.emptyStateText}>
        {searchQuery 
          ? 'Try adjusting your search terms.' 
          : 'Join an existing Equb or create a new one to get started.'}
      </Text>
      {!searchQuery && (
        <TouchableOpacity
          style={styles.createButton}
          onPress={() => router.push('/equb/create')}
        >
          <MaterialIcons name="add" size={20} color="#fff" />
          <Text style={styles.createButtonText}>Create New Equb</Text>
        </TouchableOpacity>
      )}
    </View>
  );

  if (!fontsLoaded) return null;

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={designSystem.primaryColor} />
          <Text style={styles.loadingText}>Loading your Equbs...</Text>
        </View>
      </SafeAreaView>
    );
  }

  const allEqubsCount = participatedEqubs.length + collectedEqubs.length;

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Equbs</Text>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => router.push('/equb/create')}
        >
          <MaterialIcons name="add" size={20} color={designSystem.primaryColor} />
        </TouchableOpacity>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <MaterialIcons name="search" size={20} color={designSystem.textWeak} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search your Equbs..."
          placeholderTextColor={designSystem.textWeak}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => setSearchQuery('')}>
            <MaterialIcons name="clear" size={20} color={designSystem.textWeak} />
          </TouchableOpacity>
        )}
      </View>

      {/* Tabs */}
      <View style={styles.tabsContainer}>
        {renderTabButton('all', 'All', allEqubsCount)}
        {renderTabButton('participated', 'Joined', participatedEqubs.length)}
        {renderTabButton('collected', 'Collecting', collectedEqubs.length)}
      </View>

      {/* Equbs List */}
      {filteredEqubs.length === 0 ? (
        renderEmptyState()
      ) : (
        <FlatList
          data={filteredEqubs}
          keyExtractor={(item) => item._id}
          renderItem={renderEqubItem}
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    backgroundColor: designSystem.cardColor,
    borderBottomWidth: 1,
    borderBottomColor: designSystem.border,
  },
  headerTitle: {
    fontSize: 24,
    fontFamily: 'Poppins-Bold',
    color: designSystem.textStrong,
  },
  addButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: designSystem.fill,
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    margin: 20,
    paddingHorizontal: 15,
    paddingVertical: 12,
    backgroundColor: designSystem.cardColor,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: designSystem.border,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    fontFamily: 'Poppins-Regular',
    color: designSystem.textStrong,
    marginLeft: 10,
  },
  tabsContainer: {
    flexDirection: 'row',
    marginHorizontal: 20,
    marginBottom: 20,
    backgroundColor: designSystem.fill,
    borderRadius: 25,
    padding: 4,
  },
  tabButton: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 20,
  },
  activeTabButton: {
    backgroundColor: designSystem.primaryColor,
  },
  tabButtonText: {
    fontSize: 14,
    fontFamily: 'Poppins-Medium',
    color: designSystem.textWeak,
  },
  activeTabButtonText: {
    color: '#fff',
  },
  tabCount: {
    fontSize: 12,
    fontFamily: 'Poppins-Regular',
    color: designSystem.textWeak,
    marginLeft: 4,
  },
  activeTabCount: {
    color: '#fff',
  },
  list: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  equbItem: {
    backgroundColor: designSystem.cardColor,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  equbHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  equbTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  equbName: {
    fontSize: 18,
    fontFamily: 'Poppins-SemiBold',
    color: designSystem.textStrong,
    marginRight: 8,
  },
  collectorBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: designSystem.primaryColor,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  collectorText: {
    fontSize: 10,
    fontFamily: 'Poppins-Medium',
    color: '#fff',
    marginLeft: 2,
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusText: {
    fontSize: 12,
    fontFamily: 'Poppins-Medium',
    marginLeft: 4,
  },
  equbDetails: {
    marginBottom: 12,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  detailText: {
    fontSize: 14,
    fontFamily: 'Poppins-Regular',
    color: designSystem.textStrong,
    marginLeft: 8,
  },
  equbFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: designSystem.fill,
    paddingTop: 12,
  },
  startDate: {
    fontSize: 12,
    fontFamily: 'Poppins-Regular',
    color: designSystem.textWeak,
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
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: designSystem.primaryColor,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
  },
  createButtonText: {
    fontSize: 16,
    fontFamily: 'Poppins-SemiBold',
    color: '#fff',
    marginLeft: 8,
  },
});

export default EqubsScreen;
