export type AuthStackParamList = {
  Welcome: undefined;
  Login: undefined;
  Register: undefined;
  OtpVerification: { userId: string; email: string };
  MfaVerification: { mfaToken: string; email: string };
  ForgotPassword: undefined;
  ResetPassword: { token: string };
};

export type MainStackParamList = {
  Tabs: undefined;
  SendMoney: undefined;
  SelectRecipient: { quote: any; amount: number };
  AddRecipient: { quote: any; amount: number };
  TransferReview: { quote: any; amount: number; recipient: any };
  TransferStatus: { transferId: string };
  TransactionDetail: { transferId: string };
  Notifications: undefined;
  KycIntro: undefined;
  KycDocument: undefined;
  KycSelfie: undefined;
  KycSubmit: undefined;
  KycStatus: undefined;
  KycRejected: undefined;
  Settings: undefined;
  EditProfile: undefined;
  ActiveSessions: undefined;
  ChangePassword: undefined;
  MfaSetup: undefined;
};

export type TabParamList = {
  WalletTab: undefined;
  HistoryTab: undefined;
  SendTab: undefined;
  RewardsTab: undefined;
  ProfileTab: undefined;
};
