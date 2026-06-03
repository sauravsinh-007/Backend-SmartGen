import React from 'react';
import {
  View, Text, StyleSheet, ScrollView, RefreshControl, Dimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { PieChart, BarChart } from 'react-native-chart-kit';
import { useQuery } from '@tanstack/react-query';

import { analyticsService } from '../../services/analytics.service';
import { Card, ScreenLoader, EmptyState, Badge } from '../../components/ui';
import { colors, typography, spacing, radius } from '../../theme';
import { capitalizeWords } from '../../utils/format';

const SCREEN_WIDTH = Dimensions.get('window').width;
const CHART_WIDTH = SCREEN_WIDTH - spacing.base * 2;

export default function AnalyticsScreen() {
  const insets = useSafeAreaInsets();
  const [refreshing, setRefreshing] = React.useState(false);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['analytics'],
    queryFn: analyticsService.getDashboard,
    staleTime: 5 * 60_000,
  });

  const handleRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  if (isLoading) return <ScreenLoader />;

  const chartConfig = {
    backgroundColor: colors.background.card,
    backgroundGradientFrom: colors.background.card,
    backgroundGradientTo: colors.background.tertiary,
    decimalPlaces: 0,
    color: (opacity = 1) => `rgba(124, 77, 255, ${opacity})`,
    labelColor: () => colors.text.tertiary,
    style: { borderRadius: radius.lg },
    propsForDots: { r: '4', strokeWidth: '2', stroke: colors.primary },
    barPercentage: 0.6,
  };

  const pieData = (data?.categoryBreakdown ?? []).slice(0, 6).map((item, i) => ({
    name: capitalizeWords(item.category),
    count: item.count,
    color: [colors.primary, colors.secondary, colors.accent, colors.warning, colors.success, colors.info][i % 6],
    legendFontColor: colors.text.secondary,
    legendFontSize: 12,
  }));

  const barData = {
    labels: (data?.categoryBreakdown ?? []).slice(0, 5).map((item) => capitalizeWords(item.category).slice(0, 5)),
    datasets: [{
      data: (data?.categoryBreakdown ?? []).slice(0, 5).map((item) => item.count),
    }],
  };

  return (
    <ScrollView
      style={[styles.container, { paddingTop: insets.top }]}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={colors.primary} />}
    >
      <Text style={styles.title}>Analytics</Text>

      {!data ? (
        <EmptyState
          icon="stats-chart-outline"
          title="No analytics yet"
          message="Start wearing outfits to see statistics about your wardrobe usage."
        />
      ) : (
        <>
          {/* Overview cards */}
          <View style={styles.overviewGrid}>
            <OverviewCard
              icon="shirt-outline"
              label="Total Items"
              value={String(data.overview.totalItems)}
              color={colors.primary}
            />
            <OverviewCard
              icon="sparkles-outline"
              label="Outfits"
              value={String(data.overview.totalOutfits)}
              color={colors.secondary}
            />
            <OverviewCard
              icon="trending-up-outline"
              label="Wear Rate"
              value={`${Math.round(data.overview.avgWearRate * 100)}%`}
              color={colors.success}
            />
            <OverviewCard
              icon="alert-circle-outline"
              label="Never Worn"
              value={String(data.overview.neverWornCount)}
              color={colors.warning}
            />
          </View>

          {/* Category pie chart */}
          {pieData.length > 0 && (
            <Card style={styles.chartCard}>
              <Text style={styles.chartTitle}>Category Breakdown</Text>
              <PieChart
                data={pieData}
                width={CHART_WIDTH - spacing.base * 2}
                height={200}
                chartConfig={chartConfig}
                accessor="count"
                backgroundColor="transparent"
                paddingLeft="15"
                center={[10, 0]}
                absolute
              />
            </Card>
          )}

          {/* Bar chart */}
          {barData.labels.length > 0 && (
            <Card style={styles.chartCard}>
              <Text style={styles.chartTitle}>Items per Category</Text>
              <BarChart
                data={barData}
                width={CHART_WIDTH - spacing.base * 2}
                height={180}
                chartConfig={chartConfig}
                style={{ borderRadius: radius.md }}
                yAxisLabel=""
                yAxisSuffix=""
                showValuesOnTopOfBars
              />
            </Card>
          )}

          {/* Top worn */}
          {data.topWornItems.length > 0 && (
            <Card style={styles.listCard}>
              <Text style={styles.chartTitle}>Most Worn Items</Text>
              {data.topWornItems.slice(0, 5).map((entry, i) => {
                const item = entry.item as { name: string; color?: { primary: string } };
                return (
                  <View key={i} style={styles.rankItem}>
                    <View style={[styles.rank, { backgroundColor: i === 0 ? colors.warning + '20' : colors.background.tertiary }]}>
                      <Text style={[styles.rankNum, { color: i === 0 ? colors.warning : colors.text.tertiary }]}>
                        #{i + 1}
                      </Text>
                    </View>
                    <View style={styles.rankBody}>
                      <Text style={styles.rankName} numberOfLines={1}>{item.name}</Text>
                      {item.color?.primary && (
                        <Text style={styles.rankSub}>{capitalizeWords(item.color.primary)}</Text>
                      )}
                    </View>
                    <Badge label={`${entry.wornCount}×`} variant={i === 0 ? 'warning' : 'neutral'} />
                  </View>
                );
              })}
            </Card>
          )}

          {/* Least worn */}
          {data.leastWornItems.length > 0 && (
            <Card style={styles.listCard}>
              <Text style={styles.chartTitle}>Underused Items</Text>
              <Text style={styles.chartSubtitle}>Items you rarely wear</Text>
              {data.leastWornItems.slice(0, 5).map((entry, i) => {
                const item = entry.item as { name: string };
                return (
                  <View key={i} style={styles.rankItem}>
                    <Ionicons name="shirt-outline" size={18} color={colors.text.tertiary} />
                    <Text style={[styles.rankName, { flex: 1 }]} numberOfLines={1}>{item.name}</Text>
                    <Badge label={entry.wornCount === 0 ? 'Never worn' : `${entry.wornCount}×`} variant={entry.wornCount === 0 ? 'warning' : 'neutral'} />
                  </View>
                );
              })}
            </Card>
          )}
        </>
      )}

      <View style={{ height: 100 }} />
    </ScrollView>
  );
}

function OverviewCard({ icon, label, value, color }: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: string;
  color: string;
}) {
  return (
    <View style={[ovStyles.card, { borderColor: color + '30' }]}>
      <Ionicons name={icon} size={20} color={color} />
      <Text style={ovStyles.value}>{value}</Text>
      <Text style={ovStyles.label}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background.primary },
  content: { paddingHorizontal: spacing.base },
  title: { ...typography.heading.h1, color: colors.text.primary, marginBottom: spacing.xl },
  overviewGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginBottom: spacing.xl },
  chartCard: { marginBottom: spacing.base, padding: spacing.base },
  chartTitle: { ...typography.heading.h4, color: colors.text.primary, marginBottom: spacing.sm },
  chartSubtitle: { ...typography.body.small, color: colors.text.tertiary, marginBottom: spacing.md },
  listCard: { marginBottom: spacing.base, padding: spacing.base },
  rankItem: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginBottom: spacing.md },
  rank: { width: 32, height: 32, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  rankNum: { ...typography.label.medium },
  rankBody: { flex: 1 },
  rankName: { ...typography.label.large, color: colors.text.primary },
  rankSub: { ...typography.caption, color: colors.text.tertiary },
});

const ovStyles = StyleSheet.create({
  card: {
    width: '47%',
    backgroundColor: colors.background.card,
    borderRadius: radius.lg,
    padding: spacing.base,
    alignItems: 'flex-start',
    gap: spacing.xs,
    borderWidth: 1,
    borderColor: colors.border.default,
  },
  value: { ...typography.heading.h2, color: colors.text.primary },
  label: { ...typography.caption, color: colors.text.tertiary },
});
