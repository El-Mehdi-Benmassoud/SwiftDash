import { ScrollView, StyleSheet, View } from 'react-native';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { User } from '@swiftdash/shared';
import { ErrorState, LoadingState } from '@/components/ui';
import { DriverProfileCard } from '@/components/driver/dashboard';

type DriverProfile = User & { isOnline?: boolean };

export default function DriverDashboardScreen() {
  const queryClient = useQueryClient();

  const profileQuery = useQuery({
    queryKey: ['driver', 'profile'],
    queryFn: () => api.auth.me().then(res => res.data as User),
  });

  const availabilityMutation = useMutation({
    mutationFn: (isOnline: boolean) => api.dispatch.setAvailability(isOnline).then(res => res.data),
    onMutate: async isOnline => {
      await queryClient.cancelQueries({ queryKey: ['driver', 'profile'] });
      const previous = queryClient.getQueryData<User>(['driver', 'profile']);
      queryClient.setQueryData<DriverProfile>(['driver', 'profile'], old =>
        old ? { ...old, isOnline } : undefined
      );
      return { previous };
    },
    onError: (_err, _isOnline, context) => {
      queryClient.setQueryData(['driver', 'profile'], context?.previous);
    },
    onSuccess: data => {
      queryClient.setQueryData<DriverProfile>(['driver', 'profile'], old =>
        old ? { ...old, isOnline: data.isOnline } : undefined
      );
    },
  });

  const driver = profileQuery.data as DriverProfile | undefined;
  const isOnline = driver?.isOnline ?? false;
  const isToggling = availabilityMutation.isPending;

  if (profileQuery.isLoading) {
    return <LoadingState />;
  }

  if (profileQuery.isError) {
    return (
      <View style={styles.errorWrapper}>
        <ErrorState
          message="Failed to load driver profile. Please try again."
          onRetry={() => {
            void profileQuery.refetch();
          }}
        />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      <DriverProfileCard
        driver={driver ?? null}
        isOnline={isOnline}
        isToggling={isToggling}
        onToggle={() => availabilityMutation.mutate(!isOnline)}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fa' },
  contentContainer: { padding: 16, gap: 16, alignItems: 'stretch' },
  errorWrapper: { flex: 1 },
});
