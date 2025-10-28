import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator,
  SafeAreaView,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFonts } from 'expo-font';
import designSystem from '../../design-system/design';

interface User {
  _id: string;
  name: string;
  phone: string;
  email?: string;
  createdAt: string;
}

const ProfileScreen = () => {
  const [fontsLoaded] = useFonts({
    'Poppins-Regular': require('../../assets/fonts/Poppins-Regular.ttf'),
    'Poppins-SemiBold': require('../../assets/fonts/Poppins-SemiBold.ttf'),
    'Poppins-Bold': require('../../assets/fonts/Poppins-Bold.ttf'),
  });

  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [editedName, setEditedName] = useState('');
  const [editedPhone, setEditedPhone] = useState('');
  const [editedEmail, setEditedEmail] = useState('');

  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    try {
      // For now, get user data from storage or API
      // This is a placeholder - you would typically fetch from your API
      const userData = await AsyncStorage.getItem('userData');
      if (userData) {
        const parsedUser = JSON.parse(userData);
        setUser(parsedUser);
        setEditedName(parsedUser.name || '');
        setEditedPhone(parsedUser.phone || '');
        setEditedEmail(parsedUser.email || '');
      } else {
        // Fallback data if no user data is stored
        const fallbackUser = {
          _id: '1',
          name: 'John Doe',
          phone: '+1234567890',
          email: 'john.doe@example.com',
          createdAt: new Date().toISOString(),
        };
        setUser(fallbackUser);
        setEditedName(fallbackUser.name);
        setEditedPhone(fallbackUser.phone);
        setEditedEmail(fallbackUser.email || '');
      }
    } catch (error) {
      console.error('Failed to load user data:', error);
      Alert.alert('Error', 'Failed to load profile data');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      setLoading(true);
      
      const updatedUser = {
        ...user,
        name: editedName,
        phone: editedPhone,
        email: editedEmail,
      };

      // Save to AsyncStorage
      await AsyncStorage.setItem('userData', JSON.stringify(updatedUser));
      setUser(updatedUser);
      setEditing(false);
      
      Alert.alert('Success', 'Profile updated successfully');
    } catch (error) {
      console.error('Failed to update profile:', error);
      Alert.alert('Error', 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            await AsyncStorage.removeItem('authToken');
            await AsyncStorage.removeItem('userData');
            router.replace('/login');
          },
        },
      ]
    );
  };

  if (!fontsLoaded || loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={designSystem.primaryColor} />
          <Text style={styles.loadingText}>Loading profile...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView}>
        <View style={styles.content}>
          {/* Profile Header */}
          <View style={styles.profileHeader}>
            <View style={styles.avatarContainer}>
              <MaterialIcons 
                name="person" 
                size={60} 
                color={designSystem.primaryColor} 
              />
            </View>
            <Text style={styles.userName}>{user?.name || 'User'}</Text>
            <Text style={styles.userPhone}>{user?.phone || 'No phone'}</Text>
            <Text style={styles.memberSince}>
              Member since {user?.createdAt ? new Date(user.createdAt).getFullYear() : 'N/A'}
            </Text>
          </View>

          {/* Profile Information */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Profile Information</Text>
              <TouchableOpacity
                style={styles.editButton}
                onPress={() => setEditing(!editing)}
              >
                <MaterialIcons 
                  name={editing ? "close" : "edit"} 
                  size={20} 
                  color={designSystem.primaryColor} 
                />
              </TouchableOpacity>
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Full Name</Text>
              <TextInput
                style={[styles.textInput, !editing && styles.textInputDisabled]}
                value={editedName}
                onChangeText={setEditedName}
                editable={editing}
                placeholder="Enter your full name"
                placeholderTextColor={designSystem.textWeak}
              />
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Phone Number</Text>
              <TextInput
                style={[styles.textInput, !editing && styles.textInputDisabled]}
                value={editedPhone}
                onChangeText={setEditedPhone}
                editable={editing}
                placeholder="Enter your phone number"
                placeholderTextColor={designSystem.textWeak}
                keyboardType="phone-pad"
              />
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Email (Optional)</Text>
              <TextInput
                style={[styles.textInput, !editing && styles.textInputDisabled]}
                value={editedEmail}
                onChangeText={setEditedEmail}
                editable={editing}
                placeholder="Enter your email"
                placeholderTextColor={designSystem.textWeak}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>

            {editing && (
              <TouchableOpacity
                style={styles.saveButton}
                onPress={handleSave}
              >
                <Text style={styles.saveButtonText}>Save Changes</Text>
              </TouchableOpacity>
            )}
          </View>

          {/* Quick Actions */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Quick Actions</Text>
            
            <TouchableOpacity
              style={styles.actionItem}
              onPress={() => router.push('/equb/create')}
            >
              <MaterialIcons name="add-circle" size={24} color={designSystem.primaryColor} />
              <Text style={styles.actionText}>Create New Equb</Text>
              <MaterialIcons name="chevron-right" size={20} color={designSystem.textWeak} />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionItem}
              onPress={() => router.push('/calendar')}
            >
              <MaterialIcons name="calendar-today" size={24} color={designSystem.primaryColor} />
              <Text style={styles.actionText}>Payment Calendar</Text>
              <MaterialIcons name="chevron-right" size={20} color={designSystem.textWeak} />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionItem}
              onPress={() => router.push('/payments')}
            >
              <MaterialIcons name="payment" size={24} color={designSystem.primaryColor} />
              <Text style={styles.actionText}>Payment History</Text>
              <MaterialIcons name="chevron-right" size={20} color={designSystem.textWeak} />
            </TouchableOpacity>
          </View>

          {/* App Information */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>App Information</Text>
            
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Version</Text>
              <Text style={styles.infoValue}>1.0.0</Text>
            </View>

            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Last Updated</Text>
              <Text style={styles.infoValue}>December 2024</Text>
            </View>
          </View>

          {/* Logout Button */}
          <TouchableOpacity
            style={styles.logoutButton}
            onPress={handleLogout}
          >
            <MaterialIcons name="logout" size={20} color="#fff" />
            <Text style={styles.logoutButtonText}>Logout</Text>
          </TouchableOpacity>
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
  profileHeader: {
    alignItems: 'center',
    marginBottom: 30,
    paddingVertical: 20,
    backgroundColor: designSystem.cardColor,
    borderRadius: 12,
  },
  avatarContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: designSystem.fill,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
  },
  userName: {
    fontSize: 24,
    fontFamily: 'Poppins-Bold',
    color: designSystem.textStrong,
    marginBottom: 5,
  },
  userPhone: {
    fontSize: 16,
    fontFamily: 'Poppins-Regular',
    color: designSystem.textWeak,
    marginBottom: 5,
  },
  memberSince: {
    fontSize: 14,
    fontFamily: 'Poppins-Regular',
    color: designSystem.textWeak,
  },
  section: {
    backgroundColor: designSystem.cardColor,
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontFamily: 'Poppins-SemiBold',
    color: designSystem.textStrong,
  },
  editButton: {
    padding: 8,
    borderRadius: 20,
    backgroundColor: designSystem.fill,
  },
  inputContainer: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 14,
    fontFamily: 'Poppins-Medium',
    color: designSystem.textStrong,
    marginBottom: 8,
  },
  textInput: {
    borderWidth: 1,
    borderColor: designSystem.border,
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    fontFamily: 'Poppins-Regular',
    color: designSystem.textStrong,
    backgroundColor: designSystem.backgroundColor,
  },
  textInputDisabled: {
    backgroundColor: designSystem.fill,
    color: designSystem.textWeak,
  },
  saveButton: {
    backgroundColor: designSystem.primaryColor,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 10,
  },
  saveButtonText: {
    fontSize: 16,
    fontFamily: 'Poppins-SemiBold',
    color: '#fff',
  },
  actionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: designSystem.fill,
  },
  actionText: {
    flex: 1,
    fontSize: 16,
    fontFamily: 'Poppins-Regular',
    color: designSystem.textStrong,
    marginLeft: 15,
  },
  infoItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: designSystem.fill,
  },
  infoLabel: {
    fontSize: 14,
    fontFamily: 'Poppins-Regular',
    color: designSystem.textStrong,
  },
  infoValue: {
    fontSize: 14,
    fontFamily: 'Poppins-Regular',
    color: designSystem.textWeak,
  },
  logoutButton: {
    backgroundColor: '#e74c3c',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 15,
    borderRadius: 8,
    marginTop: 20,
  },
  logoutButtonText: {
    fontSize: 16,
    fontFamily: 'Poppins-SemiBold',
    color: '#fff',
    marginLeft: 8,
  },
});

export default ProfileScreen;
