import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { Input } from '../Input';

jest.mock('../../theme/theme', () => ({
  useTheme: () => ({
    colors: {
      text: '#000',
      textSecondary: '#666',
      error: '#f00',
      outline: '#ccc',
      outlineVariant: '#eee',
      primary: '#00f',
      surfaceContainer: '#fff',
    },
    spacing: { xs: 4, sm: 8, md: 16 },
    radii: { md: 8 },
    typography: { labelSm: {}, bodyMd: {} }
  })
}));

describe('Input', () => {
  it('renders correctly with label', () => {
    const { getByText } = render(<Input label="Email Address" />);
    expect(getByText('Email Address')).toBeTruthy();
  });

  it('renders error message when error prop is provided', () => {
    const { getByText } = render(<Input label="Email" error="Invalid email" />);
    expect(getByText('Invalid email')).toBeTruthy();
  });

  it('toggles password visibility when icon is pressed', () => {
    const { getByTestId } = render(<Input label="Password" secureTextEntry testID="input-field" />);
    
    const input = getByTestId('input-field');
    expect(input.props.secureTextEntry).toBe(true);

    const toggleIcon = getByTestId('password-toggle');
    fireEvent.press(toggleIcon);

    const updatedInput = getByTestId('input-field');
    expect(updatedInput.props.secureTextEntry).toBe(false);
  });
});
