import { useState, useEffect } from 'react';
import { Alert } from 'react-native';
import NetInfo, { NetInfoState } from '@react-native-community/netinfo';

interface NetworkStatus {
  isConnected: boolean;
  isInternetReachable: boolean;
  type: string;
  isOffline: boolean;
}

export const useNetworkStatus = () => {
  const [networkStatus, setNetworkStatus] = useState<NetworkStatus>({
    isConnected: true,
    isInternetReachable: true,
    type: 'unknown',
    isOffline: false,
  });

  const [showOfflineAlert, setShowOfflineAlert] = useState(false);

  useEffect(() => {
    // Subscribe to network state updates
    const unsubscribe = NetInfo.addEventListener((state: NetInfoState) => {
      const isConnected = state.isConnected ?? false;
      const isInternetReachable = state.isInternetReachable ?? false;
      const isOffline = !isConnected || !isInternetReachable;

      setNetworkStatus({
        isConnected,
        isInternetReachable,
        type: state.type,
        isOffline,
      });

      // Show alert when going offline
      if (isOffline && !showOfflineAlert) {
        setShowOfflineAlert(true);
        Alert.alert(
          'No Internet Connection',
          'Please check your internet connection and try again.',
          [
            {
              text: 'OK',
              onPress: () => setShowOfflineAlert(false),
            },
          ]
        );
      } else if (!isOffline && showOfflineAlert) {
        setShowOfflineAlert(false);
        // Optionally show "back online" message
        Alert.alert(
          'Connection Restored',
          'Internet connection has been restored.',
          [{ text: 'OK' }]
        );
      }
    });

    // Check initial network state
    NetInfo.fetch().then((state: NetInfoState) => {
      const isConnected = state.isConnected ?? false;
      const isInternetReachable = state.isInternetReachable ?? false;
      const isOffline = !isConnected || !isInternetReachable;

      setNetworkStatus({
        isConnected,
        isInternetReachable,
        type: state.type,
        isOffline,
      });
    });

    // Cleanup subscription on unmount
    return () => unsubscribe();
  }, [showOfflineAlert]);

  return {
    ...networkStatus,
    refresh: () => NetInfo.refresh(),
  };
};

// Utility function to check network status before making API calls
export const checkNetworkBeforeApiCall = async (): Promise<boolean> => {
  const state = await NetInfo.fetch();
  const isConnected = state.isConnected ?? false;
  const isInternetReachable = state.isInternetReachable ?? false;
  
  if (!isConnected || !isInternetReachable) {
    Alert.alert(
      'No Internet Connection',
      'Please check your internet connection and try again.',
      [{ text: 'OK' }]
    );
    return false;
  }
  
  return true;
};

export default useNetworkStatus;
