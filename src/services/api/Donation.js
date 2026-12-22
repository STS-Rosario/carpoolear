import TaggedApi from '../../classes/TaggedApi';

class DonationApi extends TaggedApi {
    getTiers() {
        return this.get('/api/donation-tiers', {});
    }

    checkoutOnce(data) {
        return this.post('/api/donations/checkout/once', data);
    }

    checkoutMonthly(data) {
        return this.post('/api/donations/checkout/monthly', data);
    }

    checkoutQrOrder(data) {
        return this.post('/api/donations/checkout/qr-order', data);
    }

    getPaymentStatus(paymentId) {
        return this.get(`/api/donations/payments/${paymentId}`, {});
    }

    markWelcomeShown() {
        return this.post('/api/club-carpoolear/welcome-shown', {});
    }

    getSubscriptionStatus() {
        return this.get('/api/users/me/donations/subscription', {});
    }

    cancelSubscription() {
        return this.delete('/api/users/me/donations/subscription', {});
    }
}

export default new DonationApi();
