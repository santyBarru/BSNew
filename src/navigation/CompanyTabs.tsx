import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import Colors from '../utils/colors';

// Company Screens
import CompanyJobsScreen from '../screens/company/CompanyJobsScreen';
import FindStudentsScreen from '../screens/company/FindStudentsScreen';
import ConversationsScreen from '../screens/messages/ConversationsScreen';
import SubscriptionsScreen from '../screens/company/SubscriptionsScreen';
import CalendarScreen from '../screens/company/CalendarScreen';

const Tab = createBottomTabNavigator();

export default function CompanyTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: keyof typeof Ionicons.glyphMap = 'alert-circle';

          if (route.name === 'CompanyJobs') {
            iconName = focused ? 'create' : 'create-outline';
          } else if (route.name === 'FindStudents') {
            iconName = focused ? 'people' : 'people-outline';
          } else if (route.name === 'Calendar') {
            iconName = focused ? 'calendar' : 'calendar-outline';
          } else if (route.name === 'Conversations') {
            iconName = focused ? 'chatbubbles' : 'chatbubbles-outline';
          } else if (route.name === 'Subscriptions') {
            iconName = focused ? 'star' : 'star-outline';
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: Colors.primary,
        tabBarInactiveTintColor: Colors.gray400,
        tabBarStyle: {
          height: 56,
          paddingBottom: 4,
          paddingTop: 4,
          borderTopWidth: 1,
          borderTopColor: Colors.border,
          backgroundColor: Colors.surface,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
        },
      })}
    >
      <Tab.Screen 
        name="CompanyJobs" 
        component={CompanyJobsScreen}
        options={{ tabBarLabel: 'My Jobs' }}
      />
      <Tab.Screen 
        name="FindStudents" 
        component={FindStudentsScreen}
        options={{ tabBarLabel: 'Find Talent' }}
      />
      <Tab.Screen 
        name="Calendar" 
        component={CalendarScreen}
        options={{ tabBarLabel: 'Calendar' }}
      />
      <Tab.Screen 
        name="Conversations" 
        component={ConversationsScreen}
        options={{ tabBarLabel: 'Messages' }}
      />
      <Tab.Screen 
        name="Subscriptions" 
        component={SubscriptionsScreen}
        options={{ tabBarLabel: 'Premium' }}
      />
    </Tab.Navigator>
  );
}
