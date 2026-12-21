import donationApi from '../services/api/Donation.js';

export async function fetchClubCarpoolearSubscriptionCancelEligibility() {
    const response = await donationApi.getSubscriptionStatus();
    const payload = response?.data ?? response;

    return {
        canCancelInApp: Boolean(payload && payload['can_cancel_in_app']),
        hasAuthorizedSubscription: Boolean(
            payload && payload['has_authorized_subscription']
        )
    };
}

export async function cancelClubCarpoolearSubscription() {
    const response = await donationApi.cancelSubscription();
    return response?.data ?? response;
}
