import React from 'react';
import { StyleSheet, Text } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { COLORS } from '../theme/colors';
import { TYPOGRAPHY } from '../theme/typography';
import { SPACING } from '../theme/spacing';
import { MainScreen } from '../screens/MainScreen';
import { MapScreen } from '../screens/MapScreen';
import { TrendScreen } from '../screens/TrendScreen';
import { SettingsScreen } from '../screens/SettingsScreen';
import { StationDetailScreen } from '../screens/StationDetailScreen';
import type { RealCostResult } from '../core/types';

const colors = COLORS.light;

// 스택 네비게이터 파라미터 타입
export type MainStackParamList = {
  StationList: undefined;
  StationDetail: { result: RealCostResult };
};

// 탭 네비게이터 파라미터 타입
export type TabParamList = {
  주유소: undefined;
  지도: undefined;
  추세: undefined;
  설정: undefined;
};

const Stack = createNativeStackNavigator<MainStackParamList>();
const Tab = createBottomTabNavigator<TabParamList>();

/**
 * 주유소 탭 내부 스택 네비게이터.
 * MainScreen → StationDetailScreen 이동을 담당한다.
 */
function MainStack(): React.JSX.Element {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="StationList" component={MainScreen} />
      <Stack.Screen
        name="StationDetail"
        component={StationDetailScreen}
        options={{
          headerShown: true,
          headerTitle: '주유소 상세',
          headerTintColor: colors.primary,
          headerStyle: {
            backgroundColor: colors.surface,
          },
          headerTitleStyle: {
            ...TYPOGRAPHY.titleMd,
            color: colors.primary,
          },
          headerShadowVisible: false,
        }}
      />
    </Stack.Navigator>
  );
}

// 탭 아이콘 컴포넌트 (이모지 기반, 아이콘 라이브러리 미사용)
function TabIcon({ label, focused }: { label: string; focused: boolean }): React.JSX.Element {
  const iconMap: Record<string, string> = {
    '주유소': '⛽',
    '지도': '🗺️',
    '추세': '📊',
    '설정': '⚙️',
  };

  return (
    <Text style={[styles.tabIcon, focused ? styles.tabIconActive : styles.tabIconInactive]}>
      {iconMap[label] ?? '•'}
    </Text>
  );
}

/**
 * 앱 메인 네비게이터.
 * 하단 탭 4개: 주유소, 지도, 추세, 설정
 */
export function AppNavigator(): React.JSX.Element {
  return (
    <NavigationContainer>
      <Tab.Navigator
        screenOptions={({ route }) => ({
          headerShown: false,
          tabBarIcon: ({ focused }) => (
            <TabIcon label={route.name} focused={focused} />
          ),
          tabBarActiveTintColor: colors.primary,
          tabBarInactiveTintColor: colors.onSurfaceVariant,
          tabBarLabelStyle: styles.tabLabel,
          tabBarStyle: styles.tabBar,
        })}
      >
        <Tab.Screen name="주유소" component={MainStack} />
        <Tab.Screen name="지도" component={MapScreen} />
        <Tab.Screen name="추세" component={TrendScreen} />
        <Tab.Screen name="설정" component={SettingsScreen} />
      </Tab.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  // 탭 바: 반투명 glass-nav 효과
  tabBar: {
    backgroundColor: `${colors.surfaceContainerLowest}ee`,
    paddingTop: SPACING.xs,
    paddingBottom: SPACING.sm,
    height: 60,
    // 보더 없음 (No-Line Rule)
    borderTopWidth: 0,
    elevation: 0,
    // 약한 상단 섀도우로 경계 표현
    shadowColor: colors.onSurface,
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
  },
  // 탭 라벨
  tabLabel: {
    ...TYPOGRAPHY.labelMd,
    fontSize: 10,
  },
  // 탭 아이콘 (이모지)
  tabIcon: {
    fontSize: 20,
  },
  tabIconActive: {
    opacity: 1,
  },
  tabIconInactive: {
    opacity: 0.5,
  },
});
