import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import Colors from '../utils/colors';

// Student Screens
import BrowseJobsScreen from '../screens/BrowseJobsScreen';
import SavedJobsScreen from '../screens/SavedJobsScreen';
import ConversationsScreen from '../screens/messages/ConversationsScreen';
import SubscriptionsScreen from '../screens/student/SubscriptionsScreen';
import CalendarScreen from '../screens/student/CalendarScreen';

const Tab = createBottomTabNavigator();

export default function StudentTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: keyof typeof Ionicons.glyphMap = 'alert-circle';

          if (route.name === 'BrowseJobs') {
            iconName = focused ? 'briefcase' : 'briefcase-outline';
          } else if (route.name === 'SavedJobs') {
            iconName = focused ? 'bookmark' : 'bookmark-outline';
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
        name="BrowseJobs" 
        component={BrowseJobsScreen}
        options={{ tabBarLabel: 'Find Jobs' }}
      />
      <Tab.Screen 
        name="SavedJobs" 
        component={SavedJobsScreen}
        options={{ tabBarLabel: 'Saved' }}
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
