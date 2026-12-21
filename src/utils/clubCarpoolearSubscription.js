import donationApi from '../services/api/Donation.js';

export async function cancelClubCarpoolearSubscription() {
    const response = await donationApi.cancelSubscription();
    return response?.data ?? response;
}
