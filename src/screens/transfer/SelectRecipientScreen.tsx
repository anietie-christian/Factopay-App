import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { MainStackParamList } from '../../navigation/types';
import React, { useState, useEffect } from 'react';
import { View, StyleSheet, SafeAreaView, TouchableOpacity, FlatList, ActivityIndicator } from 'react-native';
import { Typography } from '../../components/Typography';
import { Button } from '../../components/Button';
import { Avatar } from '../../components/Avatar';
import { Card } from '../../components/Card';
import { EmptyState } from '../../components/EmptyState';
import { useTheme } from '../../theme/theme';
import { MaterialIcons } from '@expo/vector-icons';
import { recipientApi } from '../../api/recipientApi';
import { Recipient } from '../../api/types';

export const SelectRecipientScreen = ({ navigation, route }: NativeStackScreenProps<MainStackParamList, 'SelectRecipient'>) => {
  const { quote, amount } = route.params;
  const { colors, spacing } = useTheme();
  const [recipients, setRecipients] = useState<Recipient[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchRecipients = async () => {
      try {
        const res = await recipientApi.listRecipients().catch(() => []);
        setRecipients(res || []);
      } catch (err) {
        console.error('Failed to fetch recipients', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchRecipients();
  }, []);

  const handleSelect = (recipient: Recipient) => {
    navigation.navigate('TransferReview', {
      quote,
      amount,
      recipient
    });
  };

  const renderItem = ({ item }: { item: Recipient }) => (
    <Card elevationVariant="flat" onPress={() => handleSelect(item)} style={{ marginBottom: spacing.sm }}>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <Avatar name={item.name} size={40} />
        <View style={{ flex: 1, marginLeft: spacing.md }}>
          <Typography variant="bodyLg" color={colors.text}>{item.name}</Typography>
          <Typography variant="caption" color={colors.textSecondary}>
            {item.bankName} • {item.accountNumber?.slice(-4)}
          </Typography>
        </View>
        <MaterialIcons name="chevron-right" size={24} color={colors.outlineVariant} />
      </View>
    </Card>
  );

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { backgroundColor: colors.surface, paddingHorizontal: spacing.marginMobile }]}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <MaterialIcons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Typography variant="h2" color={colors.text}>Select Recipient</Typography>
        <View style={{ width: 24 }} />
      </View>

      <View style={styles.container}>
        {isLoading ? (
          <ActivityIndicator size="large" color={colors.primary} style={{ marginTop: spacing.xl }} />
        ) : (
          <FlatList
            data={recipients}
            keyExtractor={item => item.id}
            renderItem={renderItem}
            contentContainerStyle={{ padding: spacing.marginMobile }}
            ListEmptyComponent={
              <EmptyState 
                iconName="people-outline" 
                title="No saved recipients" 
                message="Add a recipient to start sending money." 
              />
            }
          />
        )}
      </View>

      <View style={[styles.footer, { padding: spacing.marginMobile, backgroundColor: colors.surface, borderTopWidth: 1, borderTopColor: colors.outlineVariant }]}>
        <Button 
          title="Add New Recipient" 
          onPress={() => navigation.navigate('AddRecipient', { quote, amount })} 
          variant="outline"
        />
      </View>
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
  container: { flex: 1 },
  footer: { 
    position: 'absolute',
    bottom: 0, left: 0, right: 0
  },
});
export default SelectRecipientScreen;
