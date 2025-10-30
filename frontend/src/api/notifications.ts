import api from './axiosConfig';

export const getVapidPublicKey = async (): Promise<string> => {
  const response = await api.get('/notifications/vapid-public-key');
  return response.data.publicKey;
};

export const subscribeToPushNotifications = async (subscription: PushSubscription): Promise<any> => {
  const response = await api.post('/notifications/subscribe', subscription);
  return response.data;
};
