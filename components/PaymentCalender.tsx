// components/PaymentCalendar.tsx

import React from 'react';
import { StyleSheet, ScrollView, View, Text } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { Calendar, } from 'react-native-calendars';
import designSystem from '../design-system/design';
import { MarkedDates } from 'react-native-calendars/src/types';

export interface DateObject {
  day: number;
  month: number;
  year: number;
  timestamp: number;
  dateString: string;
}


interface PaymentCalendarProps {
  markedDates: MarkedDates;
  onDayPress: (day: DateObject) => void;
  initialDate?: string;
  disableMonthChange?: boolean;
}

const PaymentCalendar = ({
  markedDates,
  onDayPress,
  initialDate = '2025-07-01',
  disableMonthChange = true,
}: PaymentCalendarProps) => (
  <ScrollView nestedScrollEnabled contentContainerStyle={styles.calendarScrollContent}>
    <Calendar
      style={styles.calendar}
      theme={{
        backgroundColor: designSystem.outlier,
        calendarBackground: designSystem.outlier,
        textSectionTitleColor: designSystem.textWeak,
        dayTextColor: designSystem.textWeak,
        todayTextColor: designSystem.primaryColor,
        selectedDayBackgroundColor: designSystem.primaryColor,
        selectedDayTextColor: designSystem.outlier,
        monthTextColor: designSystem.textStrong,
        textDayFontFamily: 'Poppins-Regular',
        textMonthFontFamily: 'Poppins-SemiBold',
        textDayHeaderFontFamily: 'Poppins-SemiBold',
        textDayFontSize: 11,
        textMonthFontSize: 14,
        textDayHeaderFontSize: 11,
      }}
      markedDates={markedDates}
      onDayPress={onDayPress}
      initialDate={initialDate}
      disableMonthChange={disableMonthChange}
      firstDay={0}
    />
  </ScrollView>
);

const styles = StyleSheet.create({
  calendarScrollContent: { paddingTop: 10, paddingBottom: 10 },
  calendarHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginBottom: 6 },
  topIcon: { marginRight: 6 },
  overviewText: { fontFamily: 'Poppins-Bold', fontSize: 14, color: designSystem.textStrong },
  calendar: { paddingHorizontal: 8, paddingBottom: 6, borderRadius: 8, height: 220 },
});

export default PaymentCalendar;
