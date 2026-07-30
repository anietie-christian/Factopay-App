import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { CompositeScreenProps } from '@react-navigation/native';
import { TabParamList, MainStackParamList } from '../../navigation/types';

type Props = CompositeScreenProps<
  BottomTabScreenProps<TabParamList, 'HistoryTab'>,
  NativeStackScreenProps<MainStackParamList>
>;
import React, { useState } from 'react';
import { View, StyleSheet, SafeAreaView, TouchableOpacity, FlatList, RefreshControl, ScrollView } from 'react-native';
import { useInfiniteQuery } from '@tanstack/react-query';
import { Typography } from '../../components/Typography';
import { Card } from '../../components/Card';
import { EmptyState } from '../../components/EmptyState';
import { Skeleton } from '../../components/Skeleton';
import { TransactionRow } from '../../components/TransactionRow';
import { useTheme } from '../../theme/theme';
import { MaterialIcons } from '@expo/vector-icons';
import { transferApi } from '../../api/transferApi';
import { TransferResponse, TransferStatus } from '../../api/types';

type FilterType = 'ALL' | 'SENT' | 'RECEIVED' | 'PENDING';

interface PaginatedResponse {
  data: TransferResponse[];
  meta?: {
    currentPage: number;
    totalPages: number;
  };
}

export const TransactionHistoryScreen = ({ navigation }: Props) => {
  const { colors, spacing, radii } = useTheme();
  const [filter, setFilter] = useState<FilterType>('ALL');

  const {
    data,
    isLoading,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
    refetch,
    isRefetching
  } = useInfiniteQuery({
    queryKey: ['transfers', filter],
    queryFn: async ({ pageParam = 1 }) => {
      const response = await transferApi.listTransfers(pageParam, 50);
      return response;
    },
    initialPageParam: 1,
    getNextPageParam: (lastPageData) => {
      const totalPages = Math.ceil((lastPageData as any)?.total / 50) || 1;
      const currentPage = pageParam || 1;
      return currentPage < totalPages ? currentPage + 1 : undefined;
    },
  });

  const transactions = data?.pages.flatMap(page => (page as any).items) || [];

  // In a real app, backend would filter this, but for now we'll do best-effort local filtering if needed,
  // or rely on the backend if we pass it as a param. 
  // Given we don't have the current user's address here, we'll just show all from the backend as 'Sent' for MVP,
  // since the user is initiating transfers.
  
  const FilterPill = ({ label, value }: { label: string, value: FilterType }) => (
    <TouchableOpacity 
      style={[
        styles.filterPill, 
        { 
          backgroundColor: filter === value ? colors.primary : colors.surface,
          borderColor: filter === value ? colors.primary : colors.border
        }
      ]}
      onPress={() => setFilter(value)}
    >
      <Typography variant="labelSm" color={filter === value ? colors.onPrimary : colors.textSecondary}>
        {label}
      </Typography>
    </TouchableOpacity>
  );



  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { backgroundColor: colors.surface, paddingHorizontal: spacing.marginMobile }]}>
        <View style={{ width: 24 }} />
        <Typography variant="h2" color={colors.text}>History</Typography>
        <View style={{ width: 24 }} />
      </View>

      <View style={[styles.filterScroll, { backgroundColor: colors.surface }]}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: spacing.marginMobile }}>
          <FilterPill label="All" value="ALL" />
          <FilterPill label="Pending" value="PENDING" />
          <FilterPill label="Sent" value="SENT" />
          <FilterPill label="Received" value="RECEIVED" />
        </ScrollView>
      </View>

      {isLoading ? (
        <View style={{ padding: spacing.marginMobile, gap: spacing.sm }}>
          <Skeleton height={80} borderRadius={radii.md} />
          <Skeleton height={80} borderRadius={radii.md} />
          <Skeleton height={80} borderRadius={radii.md} />
          <Skeleton height={80} borderRadius={radii.md} />
        </View>
      ) : (
        <FlatList
          data={transactions}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ padding: spacing.marginMobile, paddingBottom: 100, flexGrow: 1 }}
          refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor={colors.primary} />}
          onEndReached={() => {
            if (hasNextPage) fetchNextPage();
          }}
          onEndReachedThreshold={0.5}
          ListEmptyComponent={
            <EmptyState 
              iconName="receipt" 
              title="No transactions" 
              message="Your transaction history will appear here." 
            />
          }
          ListFooterComponent={
            isFetchingNextPage ? <View style={{ padding: spacing.md }}><Skeleton height={80} borderRadius={radii.md} /></View> : null
          }
          renderItem={({ item }) => (
            <View style={{ marginBottom: spacing.sm }}>
              <TransactionRow 
                transaction={item} 
                onPress={() => navigation.navigate('TransactionDetail', { transferId: item.id })} 
              />
            </View>
          )}
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  header: { 
    height: 56, 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'space-between',
  },
  filterScroll: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB'
  },
  filterPill: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    marginRight: 8,
  },
  iconWrap: {
    width: 44, height: 44, borderRadius: 22,
    justifyContent: 'center', alignItems: 'center',
  },
});

export default TransactionHistoryScreen;
