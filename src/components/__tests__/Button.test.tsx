import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { Button } from '../Button';

jest.mock('expo-haptics', () => ({
  impactAsync: jest.fn(),
  ImpactFeedbackStyle: { Light: 'light', Medium: 'medium' },
}));

jest.mock('../../theme/theme', () => ({
  useTheme: () => ({
    colors: {
      primary: '#000',
      secondary: '#fff',
      error: '#f00',
      onPrimary: '#fff',
      onSecondary: '#000',
      surfaceContainer: '#ccc',
      textSecondary: '#666',
      outlineVariant: '#eee'
    },
    spacing: { md: 8, xl: 24 },
    radii: { full: 9999 },
    typography: { button: {} }
  })
}));

describe('Button', () => {
  it('renders correctly with title', () => {
    const { getByText } = render(<Button title="Press Me" />);
    expect(getByText('Press Me')).toBeTruthy();
  });

  it('handles onPress event', () => {
    const onPressMock = jest.fn();
    const { getByText } = render(<Button title="Press Me" onPress={onPressMock} />);
    
    fireEvent.press(getByText('Press Me'));
    expect(onPressMock).toHaveBeenCalledTimes(1);
  });

  it('does not fire onPress when disabled', () => {
    const onPressMock = jest.fn();
    const { getByText } = render(<Button title="Press Me" onPress={onPressMock} disabled />);
    
    fireEvent.press(getByText('Press Me'));
    expect(onPressMock).not.toHaveBeenCalled();
  });

  it('shows ActivityIndicator when isLoading is true and hides text', () => {
    const { queryByText, getByTestId } = render(<Button title="Press Me" isLoading={true} testID="btn" />);
    
    expect(queryByText('Press Me')).toBeNull();
    const button = getByTestId('btn');
    expect(button.children.length).toBeGreaterThan(0);
  });
});
