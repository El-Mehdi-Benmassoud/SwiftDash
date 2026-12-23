import { AxiosInstance } from 'axios';
export declare const apiClient: AxiosInstance;
/**
 * Typed API methods for each service
 */
export declare const api: {
    auth: {
        register: (data: {
            email: string;
            password: string;
            firstName: string;
            lastName: string;
            phone: string;
            role?: string;
        }) => Promise<import("axios").AxiosResponse<any, {
            email: string;
            password: string;
            firstName: string;
            lastName: string;
            phone: string;
            role?: string;
        }, {}, any>>;
        login: (data: {
            email: string;
            password: string;
        }) => Promise<import("axios").AxiosResponse<any, {
            email: string;
            password: string;
        }, {}, any>>;
        refresh: () => Promise<import("axios").AxiosResponse<any, any, {}, any>>;
        me: () => Promise<import("axios").AxiosResponse<any, any, {}, any>>;
    };
    restaurants: {
        list: (params?: {
            page?: number;
            size?: number;
            cuisine?: string;
            isOnline?: boolean;
        }) => Promise<import("axios").AxiosResponse<any, any, {}, {
            page?: number;
            size?: number;
            cuisine?: string;
            isOnline?: boolean;
        }>>;
        get: (id: string) => Promise<import("axios").AxiosResponse<any, any, {}, any>>;
        setAvailability: (id: string, isOnline: boolean) => Promise<import("axios").AxiosResponse<any, {
            isOnline: boolean;
        }, {}, any>>;
    };
    menu: {
        listCategories: (restaurantId: string, params?: {
            page?: number;
            size?: number;
        }) => Promise<import("axios").AxiosResponse<any, any, {}, {
            page?: number;
            size?: number;
            restaurantId: string;
        }>>;
        listItems: (params?: {
            restaurantId?: string;
            categoryId?: string;
            availableOnly?: boolean;
            page?: number;
            size?: number;
        }) => Promise<import("axios").AxiosResponse<any, any, {}, {
            restaurantId?: string;
            categoryId?: string;
            availableOnly?: boolean;
            page?: number;
            size?: number;
        }>>;
        createCategory: (data: {
            restaurantId: string;
            name: string;
            description?: string;
            sortOrder?: number;
        }) => Promise<import("axios").AxiosResponse<any, {
            restaurantId: string;
            name: string;
            description?: string;
            sortOrder?: number;
        }, {}, any>>;
        updateCategory: (id: string, data: {
            name?: string;
            description?: string;
            sortOrder?: number;
        }) => Promise<import("axios").AxiosResponse<any, {
            name?: string;
            description?: string;
            sortOrder?: number;
        }, {}, any>>;
        deleteCategory: (id: string) => Promise<import("axios").AxiosResponse<any, any, {}, any>>;
        createItem: (data: {
            categoryId: string;
            name: string;
            price: number;
            description?: string;
            imageUrl?: string;
            sortOrder?: number;
        }) => Promise<import("axios").AxiosResponse<any, {
            categoryId: string;
            name: string;
            price: number;
            description?: string;
            imageUrl?: string;
            sortOrder?: number;
        }, {}, any>>;
        updateItem: (id: string, data: {
            name?: string;
            price?: number;
            description?: string;
            imageUrl?: string;
            sortOrder?: number;
        }) => Promise<import("axios").AxiosResponse<any, {
            name?: string;
            price?: number;
            description?: string;
            imageUrl?: string;
            sortOrder?: number;
        }, {}, any>>;
        deleteItem: (id: string) => Promise<import("axios").AxiosResponse<any, any, {}, any>>;
        setAvailability: (id: string, isAvailable: boolean) => Promise<import("axios").AxiosResponse<any, {
            isOnline: boolean;
        }, {}, any>>;
    };
    cart: {
        get: () => Promise<import("axios").AxiosResponse<any, any, {}, any>>;
        addItem: (data: {
            menuItemId: string;
            quantity: number;
            notes?: string;
        }) => Promise<import("axios").AxiosResponse<any, {
            menuItemId: string;
            quantity: number;
            notes?: string;
        }, {}, any>>;
        updateItem: (itemId: string, quantity: number) => Promise<import("axios").AxiosResponse<any, {
            quantity: number;
        }, {}, any>>;
        removeItem: (itemId: string) => Promise<import("axios").AxiosResponse<any, any, {}, any>>;
        checkout: (data: {
            idempotencyKey: string;
            deliveryAddress: string;
            tip?: number;
            promoCode?: string;
            paymentMethodId: string;
        }) => Promise<import("axios").AxiosResponse<any, {
            idempotencyKey: string;
            deliveryAddress: string;
            tip?: number;
            promoCode?: string;
            paymentMethodId: string;
        }, {}, any>>;
    };
    orders: {
        list: (params?: {
            status?: string;
            page?: number;
            size?: number;
        }) => Promise<import("axios").AxiosResponse<any, any, {}, {
            status?: string;
            page?: number;
            size?: number;
        }>>;
        get: (id: string) => Promise<import("axios").AxiosResponse<any, any, {}, any>>;
        cancel: (id: string, data: {
            cancelledBy: string;
            cancellationReason?: string;
        }) => Promise<import("axios").AxiosResponse<any, {
            cancelledBy: string;
            cancellationReason?: string;
        }, {}, any>>;
        fsmTransition: (id: string, to: string, actor?: string) => Promise<import("axios").AxiosResponse<any, {
            to: string;
            actor: string | undefined;
        }, {}, any>>;
        getStatus: (id: string) => Promise<import("axios").AxiosResponse<any, any, {}, any>>;
        submitPOD: (id: string, data: {
            pin?: string;
            photoUrl?: string;
        }) => Promise<import("axios").AxiosResponse<any, {
            pin?: string;
            photoUrl?: string;
        }, {}, any>>;
        rate: (id: string, data: {
            orderRating: number;
            driverRating: number;
            comment?: string;
        }) => Promise<import("axios").AxiosResponse<any, {
            orderRating: number;
            driverRating: number;
            comment?: string;
        }, {}, any>>;
    };
    payments: {
        create: (data: {
            orderId: string;
            amount: number;
            currency: string;
            paymentMethodId: string;
        }) => Promise<import("axios").AxiosResponse<any, {
            orderId: string;
            amount: number;
            currency: string;
            paymentMethodId: string;
        }, {}, any>>;
        get: (id: string) => Promise<import("axios").AxiosResponse<any, any, {}, any>>;
        refund: (id: string, amount: number, reason: string) => Promise<import("axios").AxiosResponse<any, {
            amount: number;
            reason: string;
        }, {}, any>>;
        listRefunds: (params?: {
            page?: number;
            size?: number;
        }) => Promise<import("axios").AxiosResponse<any, any, {}, {
            page?: number;
            size?: number;
        }>>;
        webhook: (data: unknown) => Promise<import("axios").AxiosResponse<any, unknown, {}, any>>;
    };
    dispatch: {
        updateLocation: (data: {
            latitude: number;
            longitude: number;
            accuracyM?: number;
            heading?: number;
            speedMps?: number;
        }) => Promise<import("axios").AxiosResponse<any, {
            latitude: number;
            longitude: number;
            accuracyM?: number;
            heading?: number;
            speedMps?: number;
        }, {}, any>>;
        getLocation: (driverId: string) => Promise<import("axios").AxiosResponse<any, any, {}, any>>;
        findNearby: (params: {
            longitude: number;
            latitude: number;
            radiusKm?: number;
            zoneId?: string;
            page?: number;
            size?: number;
        }) => Promise<import("axios").AxiosResponse<any, any, {}, {
            longitude: number;
            latitude: number;
            radiusKm?: number;
            zoneId?: string;
            page?: number;
            size?: number;
        }>>;
        listOffers: (params?: {
            orderId?: string;
            driverId?: string;
            status?: string;
            page?: number;
            size?: number;
        }) => Promise<import("axios").AxiosResponse<any, any, {}, {
            orderId?: string;
            driverId?: string;
            status?: string;
            page?: number;
            size?: number;
        }>>;
        getOffer: (offerId: string) => Promise<import("axios").AxiosResponse<any, any, {}, any>>;
        respondToOffer: (offerId: string, response: "accept" | "reject") => Promise<import("axios").AxiosResponse<any, {
            response: "accept" | "reject";
        }, {}, any>>;
        getTracking: (orderId: string) => Promise<import("axios").AxiosResponse<any, any, {}, any>>;
        recordEvent: (dispatchId: string, data: {
            event: "arrived_at_merchant" | "picked_up" | "out_for_delivery";
            timestamp?: string;
        }) => Promise<import("axios").AxiosResponse<any, {
            event: "arrived_at_merchant" | "picked_up" | "out_for_delivery";
            timestamp?: string;
        }, {}, any>>;
        setAvailability: (isOnline: boolean) => Promise<import("axios").AxiosResponse<any, {
            isOnline: boolean;
        }, {}, any>>;
    };
    notifications: {
        list: (params?: {
            page?: number;
            size?: number;
        }) => Promise<import("axios").AxiosResponse<any, any, {}, {
            page?: number;
            size?: number;
        }>>;
        get: (id: string) => Promise<import("axios").AxiosResponse<any, any, {}, any>>;
        markRead: (id: string) => Promise<import("axios").AxiosResponse<any, any, {}, any>>;
        getPreferences: () => Promise<import("axios").AxiosResponse<any, any, {}, any>>;
        updatePreferences: (data: Record<string, unknown>) => Promise<import("axios").AxiosResponse<any, Record<string, unknown>, {}, any>>;
    };
    admin: {
        listZones: (params?: {
            page?: number;
            size?: number;
        }) => Promise<import("axios").AxiosResponse<any, any, {}, {
            page?: number;
            size?: number;
        }>>;
        createZone: (data: {
            name: string;
            coveragePolygon: object;
            baseDeliveryFee: number;
            isActive?: boolean;
        }) => Promise<import("axios").AxiosResponse<any, {
            name: string;
            coveragePolygon: object;
            baseDeliveryFee: number;
            isActive?: boolean;
        }, {}, any>>;
        updateZone: (id: string, data: {
            name?: string;
            coveragePolygon?: object;
            baseDeliveryFee?: number;
            isActive?: boolean;
        }) => Promise<import("axios").AxiosResponse<any, {
            name?: string;
            coveragePolygon?: object;
            baseDeliveryFee?: number;
            isActive?: boolean;
        }, {}, any>>;
        deleteZone: (id: string) => Promise<import("axios").AxiosResponse<any, any, {}, any>>;
        listPromotions: (params?: {
            page?: number;
            size?: number;
        }) => Promise<import("axios").AxiosResponse<any, any, {}, {
            page?: number;
            size?: number;
        }>>;
        createPromotion: (data: {
            code: string;
            discountType: "percent" | "fixed";
            discountValue: number;
            minOrder?: number;
            maxDiscount?: number;
            startsAt: string;
            expiresAt: string;
            isActive?: boolean;
            usageLimit?: number;
        }) => Promise<import("axios").AxiosResponse<any, {
            code: string;
            discountType: "percent" | "fixed";
            discountValue: number;
            minOrder?: number;
            maxDiscount?: number;
            startsAt: string;
            expiresAt: string;
            isActive?: boolean;
            usageLimit?: number;
        }, {}, any>>;
        updatePromotion: (id: string, data: {
            code?: string;
            discountType?: "percent" | "fixed";
            discountValue?: number;
            minOrder?: number;
            maxDiscount?: number;
            startsAt?: string;
            expiresAt?: string;
            isActive?: boolean;
            usageLimit?: number;
        }) => Promise<import("axios").AxiosResponse<any, {
            code?: string;
            discountType?: "percent" | "fixed";
            discountValue?: number;
            minOrder?: number;
            maxDiscount?: number;
            startsAt?: string;
            expiresAt?: string;
            isActive?: boolean;
            usageLimit?: number;
        }, {}, any>>;
        deletePromotion: (id: string) => Promise<import("axios").AxiosResponse<any, any, {}, any>>;
        validatePromotion: (code: string, orderTotal: number) => Promise<import("axios").AxiosResponse<any, {
            code: string;
            orderTotal: number;
        }, {}, any>>;
        getThrottling: () => Promise<import("axios").AxiosResponse<any, any, {}, any>>;
        updateThrottling: (data: Array<{
            role: string;
            path: string;
            rpm: number;
            burst: number;
        }>) => Promise<import("axios").AxiosResponse<any, {
            role: string;
            path: string;
            rpm: number;
            burst: number;
        }[], {}, any>>;
        listUsers: (params?: {
            role?: string;
            isActive?: boolean;
            page?: number;
            size?: number;
        }) => Promise<import("axios").AxiosResponse<any, any, {}, {
            role?: string;
            isActive?: boolean;
            page?: number;
            size?: number;
        }>>;
        updateUser: (id: string, data: {
            role?: string;
            isActive?: boolean;
        }) => Promise<import("axios").AxiosResponse<any, {
            role?: string;
            isActive?: boolean;
        }, {}, any>>;
        getDashboardStats: () => Promise<import("axios").AxiosResponse<any, any, {}, any>>;
    };
};
//# sourceMappingURL=index.d.ts.map