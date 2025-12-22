
import React from 'react';
import { View, Button } from 'react-native';
import { useAuth } from '@/components/AuthProvider';

export default function ProfileScreen() {
  const { logout } = useAuth();

  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      <Button title="Logout" onPress={() => logout()} />
    </View>
  );
}
