import { DrawerContentScrollView, DrawerItem, DrawerItemList } from '@react-navigation/drawer';
import { useNavigation } from '@react-navigation/native';
import { Drawer } from 'expo-router/drawer';
import { StyleSheet, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

function CustomDrawerContent(props: any) {
  const navigation = useNavigation<any>();

  const handleLogout = () => {
    // Reseta toda a pilha de navegação e vai para o Login (index raiz)
    navigation.reset({
      index: 0,
      routes: [{ name: 'index' }],
    });
  };

  return (
    <View style={{ flex: 1 }}>
      <DrawerContentScrollView {...props} contentContainerStyle={{ flexGrow: 1 }}>
        <DrawerItemList {...props} />
      </DrawerContentScrollView>

      {/* Botão fixado na parte inferior */}
      <View style={styles.logoutContainer}>
        <DrawerItem
          label="Sair / Logout"
          onPress={handleLogout}
          labelStyle={styles.logoutLabel}
          style={styles.logoutButton}
        />
      </View>
    </View>
  );
}

export default function DrawerLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <Drawer
        drawerContent={(props) => <CustomDrawerContent {...props} />}
        screenOptions={{
          headerStyle: { backgroundColor: '#003366' },
          headerTintColor: '#fff',
        }}
      >
        <Drawer.Screen name="index" options={{ drawerLabel: 'Home', title: 'Portal' }} />
        <Drawer.Screen name="Forum" options={{ drawerLabel: 'Fórum', title: 'Fórum' }} />
        <Drawer.Screen name="Boletim" options={{ drawerLabel: 'Boletim' }} />
        <Drawer.Screen name="Financeiro" options={{ drawerLabel: 'Financeiro' }} />
      </Drawer>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  logoutContainer: {
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    paddingBottom: 24,
    backgroundColor: '#fff',
  },
  logoutButton: {
    marginHorizontal: 8,
  },
  logoutLabel: {
    color: '#d32f2f',
    fontWeight: 'bold',
    fontSize: 15,
  },
});