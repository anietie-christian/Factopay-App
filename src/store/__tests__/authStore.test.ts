import { useAuthStore } from '../authStore';
import { TokenStore } from '../../storage/tokenStore';
import { authApi } from '../../api/authApi';
import { queryClient } from '../../lib/queryClient';

jest.mock('../../storage/tokenStore', () => ({
  TokenStore: {
    setTokens: jest.fn(),
    getRefreshToken: jest.fn(),
    clearTokens: jest.fn(),
  }
}));

jest.mock('../../api/authApi', () => ({
  authApi: {
    logout: jest.fn(),
    logoutAll: jest.fn(),
  }
}));

jest.mock('../../lib/queryClient', () => ({
  queryClient: {
    clear: jest.fn(),
  }
}));

describe('authStore', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    useAuthStore.setState({ isAuthenticated: false, user: null });
  });

  it('login sets tokens and updates state', async () => {
    await useAuthStore.getState().login('access', 'refresh', { id: '1' });
    
    expect(TokenStore.setTokens).toHaveBeenCalledWith('access', 'refresh');
    expect(useAuthStore.getState().isAuthenticated).toBe(true);
    expect(useAuthStore.getState().user).toEqual({ id: '1' });
  });

  it('logout clears tokens, calls api, and resets state', async () => {
    (TokenStore.getRefreshToken as jest.Mock).mockResolvedValueOnce('refresh');
    useAuthStore.setState({ isAuthenticated: true, user: { id: '1' } });
    
    await useAuthStore.getState().logout();
    
    expect(TokenStore.getRefreshToken).toHaveBeenCalled();
    expect(authApi.logout).toHaveBeenCalledWith('refresh');
    expect(TokenStore.clearTokens).toHaveBeenCalled();
    expect(queryClient.clear).toHaveBeenCalled();
    
    expect(useAuthStore.getState().isAuthenticated).toBe(false);
    expect(useAuthStore.getState().user).toBeNull();
  });
});
