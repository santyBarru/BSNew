import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { supabase } from './supabase';

// Configurar comportamiento de notificaciones
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

class NotificationService {
  private expoPushToken: string | null = null;

  // Registrar dispositivo y obtener token
  async registerForPushNotifications(): Promise<string | null> {
    try {
      if (Platform.OS === 'android') {
        await Notifications.setNotificationChannelAsync('default', {
          name: 'default',
          importance: Notifications.AndroidImportance.MAX,
          vibrationPattern: [0, 250, 250, 250],
          lightColor: '#3B82F6',
        });
      }

      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;

      if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }

      if (finalStatus !== 'granted') {
        console.log('Permission not granted for notifications');
        return null;
      }

      const token = (await Notifications.getExpoPushTokenAsync()).data;
      this.expoPushToken = token;

      // Guardar token en base de datos
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        await supabase
          .from('profiles')
          .update({ push_token: token })
          .eq('id', user.id);
      }

      return token;
    } catch (error) {
      console.error('Error registering for push notifications:', error);
      return null;
    }
  }

  // Enviar notificación local
  async sendLocalNotification(title: string, body: string, data?: any) {
    await Notifications.scheduleNotificationAsync({
      content: {
        title,
        body,
        data,
        sound: true,
      },
      trigger: null, // Inmediatamente
    });
  }

  // Notificar nueva aplicación a trabajo
  async notifyNewApplication(companyId: string, studentName: string, jobTitle: string) {
    try {
      const { data: company } = await supabase
        .from('profiles')
        .select('push_token')
        .eq('id', companyId)
        .single();

      if (company?.push_token) {
        await this.sendPushNotification(
          company.push_token,
          'Nueva Aplicación',
          `${studentName} aplicó a ${jobTitle}`,
          { type: 'new_application' }
        );
      }
    } catch (error) {
      console.error('Error sending application notification:', error);
    }
  }

  // Notificar entrevista agendada
  async notifyInterviewScheduled(studentId: string, companyName: string, interviewDate: string) {
    try {
      const { data: student } = await supabase
        .from('profiles')
        .select('push_token')
        .eq('id', studentId)
        .single();

      if (student?.push_token) {
        await this.sendPushNotification(
          student.push_token,
          'Entrevista Agendada',
          `${companyName} agendó una entrevista para ${interviewDate}`,
          { type: 'interview_scheduled' }
        );
      }
    } catch (error) {
      console.error('Error sending interview notification:', error);
    }
  }

  // Notificar cambio de status de aplicación
  async notifyApplicationStatusChange(
    studentId: string,
    jobTitle: string,
    status: 'accepted' | 'rejected'
  ) {
    try {
      const { data: student } = await supabase
        .from('profiles')
        .select('push_token')
        .eq('id', studentId)
        .single();

      if (student?.push_token) {
        const message = status === 'accepted'
          ? `¡Felicitaciones! Tu aplicación a ${jobTitle} fue aceptada`
          : `Tu aplicación a ${jobTitle} no fue seleccionada esta vez`;

        await this.sendPushNotification(
          student.push_token,
          status === 'accepted' ? '🎉 Aplicación Aceptada' : 'Estado de Aplicación',
          message,
          { type: 'status_change', status }
        );
      }
    } catch (error) {
      console.error('Error sending status change notification:', error);
    }
  }

  // Enviar push notification via Expo
  private async sendPushNotification(
    expoPushToken: string,
    title: string,
    body: string,
    data?: any
  ) {
    const message = {
      to: expoPushToken,
      sound: 'default',
      title,
      body,
      data,
    };

    await fetch('https://exp.host/--/api/v2/push/send', {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Accept-encoding': 'gzip, deflate',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(message),
    });
  }

  // Configurar listener para notificaciones recibidas
  addNotificationReceivedListener(callback: (notification: Notifications.Notification) => void) {
    return Notifications.addNotificationReceivedListener(callback);
  }

  // Configurar listener para cuando el usuario toca una notificación
  addNotificationResponseReceivedListener(
    callback: (response: Notifications.NotificationResponse) => void
  ) {
    return Notifications.addNotificationResponseReceivedListener(callback);
  }
}

export const notificationService = new NotificationService();
