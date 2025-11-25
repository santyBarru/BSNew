import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import { AuthProvider } from './src/context/AuthContext';
import { JobsProvider } from './src/context/JobsContext';
import { StudentsProvider } from './src/context/StudentsContext';

// Auth Screens
import LoginScreen from './src/screens/auth/LoginScreen';
import RegisterTypeScreen from './src/screens/auth/RegisterTypeScreen';
import StudentRegisterScreen from './src/screens/auth/StudentRegisterScreen';
import CompanyRegisterScreen from './src/screens/auth/CompanyRegisterScreen';

// Tab Navigators
import StudentTabs from './src/navigation/StudentTabs';
import CompanyTabs from './src/navigation/CompanyTabs';

// Shared Screens
import ProfileScreen from './src/screens/ProfileScreen';
import ChatScreen from './src/screens/messages/ChatScreen';
import AIAssistantScreen from './src/screens/AIAssistantScreen';

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <AuthProvider>
      <JobsProvider>
        <StudentsProvider>
          <StatusBar style="auto" />
          <NavigationContainer>
          <Stack.Navigator
            initialRouteName="Login"
            screenOptions={{
              headerShown: false,
            }}
          >
            {/* Auth Screens */}
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="RegisterType" component={RegisterTypeScreen} />
            <Stack.Screen name="StudentRegister" component={StudentRegisterScreen} />
            <Stack.Screen name="CompanyRegister" component={CompanyRegisterScreen} />
            
            {/* Main Tab Navigators */}
            <Stack.Screen name="StudentTabs" component={StudentTabs} />
            <Stack.Screen name="CompanyTabs" component={CompanyTabs} />
            
            {/* Shared Screens */}
            <Stack.Screen name="Profile" component={ProfileScreen} />
            <Stack.Screen name="Chat" component={ChatScreen} />
            <Stack.Screen name="AIAssistant" component={AIAssistantScreen} />
          </Stack.Navigator>
        </NavigationContainer>
        </StudentsProvider>
      </JobsProvider>
    </AuthProvider>
  );
}
