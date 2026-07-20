import * as Sentry from '@sentry/react-native';

export const initSentry = () => {
  Sentry.init({
    dsn: process.env.EXPO_PUBLIC_SENTRY_DSN || '',
    tracesSampleRate: 1.0,
    beforeSend(event) {
      // Scrub token and KYC data
      if (event.request?.headers) {
        delete event.request.headers['Authorization'];
      }
      
      if (event.request?.data) {
        try {
          const data = JSON.parse(event.request.data as string);
          if (data.accessToken) data.accessToken = '[SCRUBBED]';
          if (data.refreshToken) data.refreshToken = '[SCRUBBED]';
          if (data.password) data.password = '[SCRUBBED]';
          if (data.documentId) data.documentId = '[SCRUBBED]';
          if (data.selfieId) data.selfieId = '[SCRUBBED]';
          
          event.request.data = JSON.stringify(data);
        } catch (e) {
          // If it's not JSON or parsing fails, we ignore
        }
      }
      
      return event;
    },
  });
};
