import { loginSchema, registerSchema } from '../schemas';

describe('Auth Schemas', () => {
  describe('loginSchema', () => {
    it('validates a correct payload', () => {
      const result = loginSchema.safeParse({
        email: 'test@example.com',
        password: 'Password123!',
      });
      expect(result.success).toBe(true);
    });

    it('rejects invalid email', () => {
      const result = loginSchema.safeParse({
        email: 'invalid-email',
        password: 'Password123!',
      });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toBe('Invalid email address');
      }
    });

    it('rejects weak passwords', () => {
      const result = loginSchema.safeParse({
        email: 'test@example.com',
        password: 'password', // no uppercase, number, special char
      });
      expect(result.success).toBe(false);
    });
  });

  describe('registerSchema', () => {
    it('validates a correct payload', () => {
      const result = registerSchema.safeParse({
        firstName: 'John',
        lastName: 'Doe',
        email: 'test@example.com',
        phoneNumber: '1234567890',
        password: 'Password123!',
        confirmPassword: 'Password123!',
        acceptedTerms: true,
      });
      expect(result.success).toBe(true);
    });

    it('rejects unmatched passwords', () => {
      const result = registerSchema.safeParse({
        firstName: 'John',
        lastName: 'Doe',
        email: 'test@example.com',
        phoneNumber: '1234567890',
        password: 'Password123!',
        confirmPassword: 'Password456!',
        acceptedTerms: true,
      });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toBe('Passwords do not match');
      }
    });
  });
});
