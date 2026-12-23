import * as SecureStore from 'expo-secure-store';
const REFRESH_TOKEN_KEY = 'swiftdash.refresh_token';
export const SecureStoreAuth = {
    async setRefreshToken(token) {
        await SecureStore.setItemAsync(REFRESH_TOKEN_KEY, token);
    },
    async getRefreshToken() {
        return await SecureStore.getItemAsync(REFRESH_TOKEN_KEY);
    },
    async deleteRefreshToken() {
        await SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY);
    },
};
//# sourceMappingURL=secureStore.js.map