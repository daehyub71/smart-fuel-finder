import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { COLORS } from '../theme/colors';
import { TYPOGRAPHY } from '../theme/typography';
import { SPACING, RADIUS } from '../theme/spacing';

interface AlertBannerProps {
  message: string;
  visible: boolean;
}

/**
 * 알림 배너 컴포넌트.
 * secondary-container 배경, 전구 아이콘, 닫기 가능
 */
export function AlertBanner({ message, visible }: AlertBannerProps): React.JSX.Element | null {
  const [dismissed, setDismissed] = useState(false);

  // 외부 visible 제어 또는 내부 dismissed 상태로 숨김
  if (!visible || dismissed) {
    return null;
  }

  return (
    <View style={styles.container}>
      {/* 전구 아이콘 (텍스트 이모지 대체) */}
      <Text style={styles.icon}>💡</Text>
      {/* 메시지 */}
      <Text style={styles.message}>{message}</Text>
      {/* 닫기 버튼 */}
      <TouchableOpacity
        style={styles.closeButton}
        onPress={() => setDismissed(true)}
        activeOpacity={0.7}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
      >
        <Text style={styles.closeText}>✕</Text>
      </TouchableOpacity>
    </View>
  );
}

const c = COLORS.light;

const styles = StyleSheet.create({
  // secondary-container 배경, xl 라운드
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: c.secondaryContainer,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    gap: SPACING.md,
    marginBottom: SPACING['3xl'],
  },
  icon: {
    fontSize: 18,
  },
  // 메시지 텍스트 — on-secondary-container 컬러
  message: {
    ...TYPOGRAPHY.bodySm,
    fontWeight: '500',
    color: c.onSecondaryContainer,
    flex: 1,
  },
  // 닫기 버튼
  closeButton: {
    padding: SPACING.xs,
  },
  closeText: {
    ...TYPOGRAPHY.labelLg,
    color: c.onSecondaryContainer,
  },
});
