export enum TransferStatus {
  CREATED = 'CREATED',
  PENDING_KYC = 'PENDING_KYC',
  FX_LOCKED = 'FX_LOCKED',
  WALLET_DEBITED = 'WALLET_DEBITED',
  BLOCKCHAIN_PENDING = 'BLOCKCHAIN_PENDING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
  CANCELLED = 'CANCELLED',
  DISPUTED = 'DISPUTED',
}

export enum ErrorCode {
  INSUFFICIENT_BALANCE = 'INSUFFICIENT_BALANCE',
  IDEMPOTENCY_CONFLICT = 'IDEMPOTENCY_CONFLICT',
  KYC_NOT_APPROVED = 'KYC_NOT_APPROVED',
  FX_QUOTE_EXPIRED = 'FX_QUOTE_EXPIRED',
  TRANSFER_NOT_FOUND = 'TRANSFER_NOT_FOUND',
  BLOCKCHAIN_FAILED = 'BLOCKCHAIN_FAILED',
  RATE_LIMIT_EXCEEDED = 'RATE_LIMIT_EXCEEDED',
  EMAIL_ALREADY_REGISTERED = 'EMAIL_ALREADY_REGISTERED',
  PHONE_ALREADY_REGISTERED = 'PHONE_ALREADY_REGISTERED',
  INVALID_OTP = 'INVALID_OTP',
  USER_NOT_FOUND = 'USER_NOT_FOUND',
  INVALID_CREDENTIALS = 'INVALID_CREDENTIALS',
  ACCOUNT_DEACTIVATED = 'ACCOUNT_DEACTIVATED',
  KYC_LIMIT_EXCEEDED = 'KYC_LIMIT_EXCEEDED',
}

export interface ApiErrorResponse {
  code: ErrorCode;
  message: string;
}

// -- Auth DTOs --
export interface RegisterRequest {
  email: string;
  phone: string;
  password?: string;
  firstName: string;
  lastName: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface LoginRequest {
  email: string;
  password?: string;
}

export interface RefreshRequest {
  refreshToken: string;
}

// -- KYC DTOs --
export interface KycSubmitRequest {
  documentId: string;
  selfieId: string;
}

export interface KycStatusResponse {
  status: 'NOT_STARTED' | 'PENDING' | 'APPROVED' | 'REJECTED';
  rejectionReason?: string;
  kycTier?: 'NONE' | 'TIER_1' | 'TIER_2' | 'TIER_3';
  limits?: {
    daily: number;
    monthly: number;
    perTransaction: number;
  };
  usage?: {
    dailyUsed: number;
    monthlyUsed: number;
  };
}

// -- Wallet DTOs --
export interface WalletBalanceResponse {
  balance: number;
  currency: string;
}

// -- Rates DTOs --
export interface RatesLiveResponse {
  base: string;
  target: string;
  rate: number;
}

export interface RatesQuoteResponse {
  quoteId: string;
  rate: number;
  expiresAt: string;
}

// -- Transfer DTOs --
export interface TransferInitiateRequest {
  amount: number;
  currency: string;
  destinationAddress: string;
  quoteId?: string;
}

export interface TransferResponse {
  id: string;
  userId: string;
  amount: number;
  sourceCurrency: string;
  targetCurrency: string;
  feeAmount: number;
  corridor: string;
  status: TransferStatus;
  recipientId: string;
  fxQuoteId: string | null;
  failureReason: string | null;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Recipient {
  id: string;
  userId: string;
  name: string;
  accountNumber: string;
  bankName: string;
  createdAt: string;
  updatedAt: string;
}

export interface AuthSession {
  id: string;
  ipAddress: string;
  userAgent: string | null;
  createdAt: string;
  expiresAt: string;
}

export interface LoginResponse extends AuthTokens {
  mfaRequired?: boolean;
  mfaToken?: string;
}

export interface TransferStatusResponse {
  id: string;
  status: TransferStatus;
}

// -- Blockchain DTOs --
export interface BlockchainTransactionResponse {
  id: string;
  hash: string;
  confirmations: number;
  status: 'PENDING' | 'CONFIRMED' | 'FAILED';
}
