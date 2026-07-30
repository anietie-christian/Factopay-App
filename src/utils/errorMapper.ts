// Error mappings to translate technical constants into human-readable, non-technical copy.

export const ErrorMap: Record<string, string> = {
  INSUFFICIENT_BALANCE: "You don't have enough funds for this transaction. Please top up your wallet and try again.",
  IDEMPOTENCY_CONFLICT: "This transaction is already being processed. Please check your transaction history.",
  KYC_NOT_APPROVED: "To keep our community safe, please complete your identity verification before sending money.",
  FX_QUOTE_EXPIRED: "Your exchange rate lock has expired. We've refreshed the rate for you.",
  TRANSFER_NOT_FOUND: "We couldn't find that transfer. It may have been completed or cancelled.",
  BLOCKCHAIN_FAILED: "The blockchain network is experiencing issues. Your funds are safe, please try again later.",
  RATE_LIMIT_EXCEEDED: "You're doing that too fast! Please wait a moment and try again.",
  RATE_LIMITED: "Too many attempts. Please try again later.",
  EMAIL_ALREADY_REGISTERED: "An account with this email already exists. Please log in.",
  PHONE_ALREADY_REGISTERED: "An account with this phone number already exists. Please log in.",
  INVALID_OTP: "The code you entered is incorrect. Please check and try again.",
  USER_NOT_FOUND: "We couldn't find an account with those details.",
  INVALID_CREDENTIALS: "The email or password you entered is incorrect.",
  ACCOUNT_DEACTIVATED: "Your account has been deactivated. Please contact support.",
  KYC_LIMIT_EXCEEDED: "You have exceeded the maximum number of verification attempts. Please contact support.",
  NETWORK_ERROR: "It looks like you're offline. Please check your connection and try again.",
  API_TIMEOUT: "The connection timed out. Don't worry, your funds are safe. Please try again.",
  DEFAULT: "Something went wrong on our end. Please try again or contact support if the issue persists."
};

export const getFriendlyErrorMessage = (errorCode: string): string => {
  if (ErrorMap[errorCode]) {
    return ErrorMap[errorCode];
  }
  // Try to match partial strings for messy error payloads
  for (const [key, message] of Object.entries(ErrorMap)) {
    if (errorCode.includes(key)) {
      return message;
    }
  }
  return ErrorMap.DEFAULT;
};
