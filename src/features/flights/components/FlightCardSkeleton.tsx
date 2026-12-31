import { StyleSheet, View } from 'react-native';

import { Card } from '@/shared/components/Card';
import { Skeleton } from '@/shared/components/Skeleton';

export function FlightCardSkeleton() {
  return (
    <View style={styles.container}>
      <Card>
        <Skeleton width="45%" height={28} />
        <View style={styles.row}>
          <Skeleton width="28%" height={46} />
          <Skeleton width="28%" height={46} />
        </View>
        <View style={styles.row}>
          <Skeleton width="22%" height={36} />
          <Skeleton width="22%" height={36} />
          <Skeleton width="22%" height={36} />
        </View>
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
});
