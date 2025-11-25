import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  RefreshControl,
  Linking,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Calendar } from 'react-native-calendars';
import Colors from '../../utils/colors';
import { Shadows, BorderRadius, Spacing } from '../../utils/typography';
import { interviewService, Interview } from '../../services/interviewService';
import { format, isSameDay } from 'date-fns';

export default function CalendarScreen({ navigation }: any) {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [interviews, setInterviews] = useState<Interview[]>([]);
  const [allInterviews, setAllInterviews] = useState<Interview[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadAllInterviews();
  }, []);

  useEffect(() => {
    loadInterviewsForDate(selectedDate);
  }, [selectedDate, allInterviews]);

  const loadAllInterviews = async () => {
    setLoading(true);
    const { data, error } = await interviewService.getStudentInterviews();
    if (error) {
      Alert.alert('Error', 'No se pudieron cargar las entrevistas');
      console.error(error);
    } else {
      setAllInterviews(data || []);
    }
    setLoading(false);
  };

  const loadInterviewsForDate = (date: Date) => {
    const filtered = allInterviews.filter(interview => 
      isSameDay(new Date(interview.scheduled_date), date)
    );
    setInterviews(filtered);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadAllInterviews();
    setRefreshing(false);
  };

  const handleDateSelect = (date: any) => {
    setSelectedDate(new Date(date.dateString));
  };

  const handleOpenLink = (link: string) => {
    Linking.openURL(link).catch(() => {
      Alert.alert('Error', 'No se pudo abrir el enlace');
    });
  };

  const getMarkedDates = () => {
    const marked: any = {};
    
    allInterviews.forEach(interview => {
      const dateStr = format(new Date(interview.scheduled_date), 'yyyy-MM-dd');
      marked[dateStr] = {
        marked: true,
        dotColor: interview.status === 'scheduled' ? Colors.primary : Colors.gray400,
      };
    });

    // Mark selected date
    const selectedStr = format(selectedDate, 'yyyy-MM-dd');
    marked[selectedStr] = {
      ...marked[selectedStr],
      selected: true,
      selectedColor: Colors.primary,
    };

    return marked;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'scheduled':
        return Colors.primary;
      case 'completed':
        return Colors.success;
      case 'cancelled':
        return Colors.error;
      case 'rescheduled':
        return Colors.warning;
      default:
        return Colors.gray400;
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'scheduled':
        return 'Programada';
      case 'completed':
        return 'Completada';
      case 'cancelled':
        return 'Cancelada';
      case 'rescheduled':
        return 'Reprogramada';
      default:
        return status;
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.primary} />
          <Text style={styles.loadingText}>Cargando calendario...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>📅 Mis Entrevistas</Text>
        <Text style={styles.headerSubtitle}>Programadas por empresas</Text>
      </View>

      <ScrollView
        style={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        <Calendar
          current={format(selectedDate, 'yyyy-MM-dd')}
          onDayPress={handleDateSelect}
          markedDates={getMarkedDates()}
          theme={{
            backgroundColor: Colors.surface,
            calendarBackground: Colors.surface,
            textSectionTitleColor: Colors.textSecondary,
            selectedDayBackgroundColor: Colors.primary,
            selectedDayTextColor: Colors.surface,
            todayTextColor: Colors.primary,
            dayTextColor: Colors.textPrimary,
            textDisabledColor: Colors.gray300,
            dotColor: Colors.primary,
            selectedDotColor: Colors.surface,
            arrowColor: Colors.primary,
            monthTextColor: Colors.textPrimary,
            textMonthFontWeight: '700',
            textDayFontSize: 16,
            textMonthFontSize: 18,
          }}
          style={styles.calendar}
        />

        <View style={styles.selectedDateContainer}>
          <Text style={styles.selectedDateText}>
            {format(selectedDate, 'EEEE, d MMMM yyyy')}
          </Text>
          <Text style={styles.interviewCount}>
            {interviews.length} {interviews.length === 1 ? 'entrevista' : 'entrevistas'}
          </Text>
        </View>

        {interviews.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>📭</Text>
            <Text style={styles.emptyTitle}>Sin entrevistas</Text>
            <Text style={styles.emptyText}>
              No tienes entrevistas programadas para este día
            </Text>
          </View>
        ) : (
          <View style={styles.interviewsList}>
            {interviews.map((interview) => (
              <View key={interview.id} style={styles.interviewCard}>
                <View style={styles.interviewHeader}>
                  <View style={styles.timeContainer}>
                    <Text style={styles.timeIcon}>🕐</Text>
                    <Text style={styles.timeText}>
                      {format(new Date(interview.scheduled_date), 'HH:mm')}
                    </Text>
                  </View>
                  <View style={[styles.statusBadge, { backgroundColor: getStatusColor(interview.status) + '20' }]}>
                    <Text style={[styles.statusText, { color: getStatusColor(interview.status) }]}>
                      {getStatusText(interview.status)}
                    </Text>
                  </View>
                </View>

                <Text style={styles.interviewTitle}>{interview.title}</Text>

                <View style={styles.companyInfo}>
                  <View style={styles.companyAvatar}>
                    <Text style={styles.avatarText}>
                      {interview.company?.name?.charAt(0) || '?'}
                    </Text>
                  </View>
                  <View style={styles.companyDetails}>
                    <Text style={styles.companyName}>{interview.company?.name || 'Sin nombre'}</Text>
                    <Text style={styles.companyMeta}>
                      {interview.company?.industry || 'Sin industria'}
                    </Text>
                  </View>
                </View>

                {interview.job && (
                  <View style={styles.jobInfo}>
                    <Text style={styles.jobLabel}>💼 Posición:</Text>
                    <Text style={styles.jobTitle}>{interview.job.title}</Text>
                  </View>
                )}

                {interview.location && (
                  <View style={styles.locationInfo}>
                    <Text style={styles.locationIcon}>📍</Text>
                    <Text style={styles.locationText}>{interview.location}</Text>
                  </View>
                )}

                {interview.meeting_link && (
                  <TouchableOpacity
                    style={styles.linkInfo}
                    onPress={() => handleOpenLink(interview.meeting_link!)}
                  >
                    <Text style={styles.linkIcon}>🔗</Text>
                    <Text style={styles.linkText} numberOfLines={1}>
                      {interview.meeting_link}
                    </Text>
                  </TouchableOpacity>
                )}

                {interview.description && (
                  <Text style={styles.description}>{interview.description}</Text>
                )}

                <View style={styles.duration}>
                  <Text style={styles.durationText}>
                    ⏱️ Duración: {interview.duration_minutes} minutos
                  </Text>
                </View>

                {interview.notes && (
                  <View style={styles.notesContainer}>
                    <Text style={styles.notesLabel}>📝 Notas:</Text>
                    <Text style={styles.notesText}>{interview.notes}</Text>
                  </View>
                )}

                {interview.status === 'scheduled' && (
                  <View style={styles.infoBox}>
                    <Text style={styles.infoText}>
                      💡 Prepárate bien para tu entrevista. ¡Buena suerte!
                    </Text>
                  </View>
                )}
              </View>
            ))}
          </View>
        )}

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: Spacing.md,
    fontSize: 16,
    color: Colors.textSecondary,
  },
  header: {
    padding: Spacing.lg,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  content: {
    flex: 1,
  },
  calendar: {
    marginBottom: Spacing.lg,
    ...Shadows.md,
  },
  selectedDateContainer: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    backgroundColor: Colors.primaryLight,
    marginHorizontal: Spacing.lg,
    marginBottom: Spacing.lg,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.primary + '30',
  },
  selectedDateText: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.primary,
    textTransform: 'capitalize',
    marginBottom: 4,
  },
  interviewCount: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  interviewsList: {
    paddingHorizontal: Spacing.lg,
    gap: Spacing.md,
  },
  interviewCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    ...Shadows.md,
  },
  interviewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  timeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  timeIcon: {
    fontSize: 20,
  },
  timeText: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  statusBadge: {
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderRadius: BorderRadius.full,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '700',
  },
  interviewTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
  },
  companyInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.md,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.md,
    backgroundColor: Colors.background,
    borderRadius: BorderRadius.md,
  },
  companyAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: Colors.accent,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.md,
  },
  avatarText: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.surface,
  },
  companyDetails: {
    flex: 1,
  },
  companyName: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: 2,
  },
  companyMeta: {
    fontSize: 13,
    color: Colors.textSecondary,
  },
  jobInfo: {
    marginBottom: Spacing.sm,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    backgroundColor: Colors.successLight,
    borderRadius: BorderRadius.sm,
  },
  jobLabel: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginBottom: 2,
  },
  jobTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  locationInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.sm,
    gap: Spacing.sm,
  },
  locationIcon: {
    fontSize: 16,
  },
  locationText: {
    fontSize: 14,
    color: Colors.textSecondary,
    flex: 1,
  },
  linkInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.sm,
    gap: Spacing.sm,
    padding: Spacing.sm,
    backgroundColor: Colors.primaryLight,
    borderRadius: BorderRadius.sm,
  },
  linkIcon: {
    fontSize: 16,
  },
  linkText: {
    fontSize: 14,
    color: Colors.primary,
    flex: 1,
    textDecorationLine: 'underline',
  },
  description: {
    fontSize: 14,
    color: Colors.textSecondary,
    lineHeight: 20,
    marginBottom: Spacing.sm,
  },
  duration: {
    marginTop: Spacing.sm,
  },
  durationText: {
    fontSize: 13,
    color: Colors.textSecondary,
  },
  notesContainer: {
    marginTop: Spacing.md,
    padding: Spacing.md,
    backgroundColor: Colors.warningLight,
    borderRadius: BorderRadius.sm,
    borderLeftWidth: 3,
    borderLeftColor: Colors.warning,
  },
  notesLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: 4,
  },
  notesText: {
    fontSize: 13,
    color: Colors.textSecondary,
    lineHeight: 18,
  },
  infoBox: {
    marginTop: Spacing.md,
    padding: Spacing.md,
    backgroundColor: Colors.infoLight,
    borderRadius: BorderRadius.sm,
  },
  infoText: {
    fontSize: 13,
    color: Colors.textSecondary,
    lineHeight: 18,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: Spacing.xxl,
    paddingHorizontal: Spacing.lg,
  },
  emptyIcon: {
    fontSize: 60,
    marginBottom: Spacing.md,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  emptyText: {
    fontSize: 15,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
  },
});
