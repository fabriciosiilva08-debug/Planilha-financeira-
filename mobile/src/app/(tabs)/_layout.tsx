import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router';
import type { ColorValue } from 'react-native';
import { cor } from '../../lib/tema';

type Nome = React.ComponentProps<typeof Ionicons>['name'];
function icone(nome: Nome) {
  function IconeAba({ color, focused }: { color: ColorValue; focused: boolean }) {
    return <Ionicons name={(focused ? nome : `${nome}-outline`) as Nome} size={24} color={color as string} />;
  }
  return IconeAba;
}

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: cor.hero,
        tabBarInactiveTintColor: '#8A94A6',
        tabBarStyle: { backgroundColor: cor.superficie, borderTopColor: cor.borda },
        tabBarLabelStyle: { fontWeight: '600' },
      }}>
      <Tabs.Screen name="index" options={{ title: 'Início', tabBarIcon: icone('home') }} />
      <Tabs.Screen name="carteira" options={{ title: 'Carteira', tabBarIcon: icone('pie-chart') }} />
      <Tabs.Screen name="lancar" options={{ title: 'Lançar', tabBarIcon: icone('add-circle') }} />
      <Tabs.Screen name="ajustes" options={{ title: 'Ajustes', tabBarIcon: icone('settings') }} />
    </Tabs>
  );
}
