import { useState } from 'react';
import { Platform, StyleSheet, TextInput, View } from 'react-native';

import { Icon } from '@/shared/components/Icon';
import { IconButton } from '@/shared/components/IconButton';
import { radius, spacing } from '@/shared/theme/tokens';
import { useTheme } from '@/shared/theme/useTheme';

interface SearchFieldProps {
  value: string;
  placeholder: string;
  onChange: (value: string) => void;
}

export function SearchField({ value, placeholder, onChange }: SearchFieldProps) {
  const theme = useTheme();
  const [isFocused, setIsFocused] = useState(false);
  const borderColor = isFocused ? theme.primary : theme.border;
  return (
    <View style={[styles.container, { backgroundColor: theme.surface, borderColor }]}>
      <Icon name="search" color={theme.textMuted} />
      <TextInput
        accessibilityLabel={placeholder}
        placeholder={placeholder}
        placeholderTextColor={theme.textMuted}
        value={value}
        onChangeText={onChange}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        autoCorrect={false}
        autoCapitalize="none"
        returnKeyType="search"
        style={[styles.input, { color: theme.text }]}
      />
      {value.length > 0 && (
        <IconButton
          icon="clear"
          label="Clear search"
          color={theme.textMuted}
          onPress={() => onChange('')}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 48,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingLeft: spacing.md,
    borderWidth: 1,
    borderRadius: radius.md,
  },
  input: {
    flex: 1,
    height: '100%',
    fontSize: 16,
    ...Platform.select({ web: { outlineStyle: 'none' as 'solid' } }),
  },
});
