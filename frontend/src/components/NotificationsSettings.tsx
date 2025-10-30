import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { getVapidPublicKey, subscribeToPushNotifications } from '../api/notifications';
import { useTranslation } from 'react-i18next';

const NotificationsSettings: React.FC = () => {
  const { t } = useTranslation();
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Check current subscription status
    if ('serviceWorker' in navigator && 'PushManager' in window) {
      navigator.serviceWorker.ready.then(registration => {
        registration.pushManager.getSubscription().then(subscription => {
          setIsSubscribed(!!subscription);
        });
      });
    }
  }, []);

  const urlB64ToUint8Array = (base64String: string) => {
    const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
    const base64 = (base64String + padding).replace(/\-/g, '+').replace(/_/g, '/');
    const rawData = window.atob(base64);
    const outputArray = new Uint8Array(rawData.length);
    for (let i = 0; i < rawData.length; ++i) {
      outputArray[i] = rawData.charCodeAt(i);
    }
    return outputArray;
  };

  const handleSubscribe = async () => {
    setLoading(true);
    if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
      toast.warn(t('notifications.browserNotSupport'));
      setLoading(false);
      return;
    }

    try {
      const registration = await navigator.serviceWorker.ready;
      const existingSubscription = await registration.pushManager.getSubscription();

      if (existingSubscription) {
        // Already subscribed, update backend if needed or just confirm
        await subscribeToPushNotifications(existingSubscription);
        setIsSubscribed(true);
        toast.info(t('notifications.alreadySubscribed'));
        setLoading(false);
        return;
      }

      const publicKey = await getVapidPublicKey();
      const convertedVapidKey = urlB64ToUint8Array(publicKey);

      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: convertedVapidKey,
      });

      await subscribeToPushNotifications(subscription);
      setIsSubscribed(true);
      toast.success(t('notifications.subscriptionSuccess'));
    } catch (error: any) {
      console.error('Push subscription failed:', error);
      toast.error(error.message || t('notifications.subscriptionFailed'));
    } finally {
      setLoading(false);
    }
  };

  const handleUnsubscribe = async () => {
    setLoading(true);
    try {
      const registration = await navigator.serviceWorker.ready;
      const subscription = await registration.pushManager.getSubscription();

      if (subscription) {
        await subscription.unsubscribe();
        // Optionally, inform the backend to remove the subscription
        // (Our current backend will clean up on failed push, but an explicit unsubscribe endpoint is better)
        setIsSubscribed(false);
        toast.success(t('notifications.unsubscriptionSuccess'));
      } else {
        toast.info(t('notifications.notSubscribed'));
      }
    } catch (error: any) {
      console.error('Push unsubscription failed:', error);
      toast.error(error.message || t('notifications.unsubscriptionFailed'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h3 className="text-xl font-semibold mb-4 text-gray-800">{t('notifications.title')}</h3>
      <p className="text-gray-700 mb-4">{t('notifications.description')}</p>
      <div className="flex flex-col space-y-3">
        {isSubscribed ? (
          <button
            onClick={handleUnsubscribe}
            disabled={loading}
            className="bg-red-500 hover:bg-red-600 text-white font-bold py-2 px-4 rounded-lg shadow-md transition duration-200 disabled:opacity-50"
          >
            {loading ? t('notifications.unsubscribing') : t('notifications.unsubscribe')}
          </button>
        ) : (
          <button
            onClick={handleSubscribe}
            disabled={loading}
            className="bg-green-500 hover:bg-green-600 text-white font-bold py-2 px-4 rounded-lg shadow-md transition duration-200 disabled:opacity-50"
          >
            {loading ? t('notifications.subscribing') : t('notifications.subscribe')}
          </button>
        )}
      </div>
      {!('serviceWorker' in navigator) || !('PushManager' in window) && (
        <p className="text-red-500 mt-4 text-sm">{t('notifications.browserWarning')}</p>
      )}
    </div>
  );
};

export default NotificationsSettings;
