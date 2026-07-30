import { getFriendlyErrorMessage, ErrorMap } from '../errorMapper';

describe('errorMapper', () => {
  it('maps known error codes correctly', () => {
    expect(getFriendlyErrorMessage('INSUFFICIENT_BALANCE')).toBe(ErrorMap['INSUFFICIENT_BALANCE']);
    expect(getFriendlyErrorMessage('INVALID_CREDENTIALS')).toBe(ErrorMap['INVALID_CREDENTIALS']);
  });

  it('matches partial error codes', () => {
    // Backend sometimes wraps error codes like "AuthException: RATE_LIMITED"
    expect(getFriendlyErrorMessage('AuthException: RATE_LIMITED')).toBe(ErrorMap['RATE_LIMITED']);
    expect(getFriendlyErrorMessage('Some string with KYC_NOT_APPROVED in it')).toBe(ErrorMap['KYC_NOT_APPROVED']);
  });

  it('returns default message for unknown codes', () => {
    expect(getFriendlyErrorMessage('SOMETHING_WEIRD')).toBe(ErrorMap['DEFAULT']);
    expect(getFriendlyErrorMessage('12345')).toBe(ErrorMap['DEFAULT']);
  });
});
