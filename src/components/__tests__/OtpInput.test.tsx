import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { OtpInput } from '../OtpInput';

jest.mock('../../theme/theme', () => ({
  useTheme: () => ({
    colors: {
      text: '#000',
      textSecondary: '#666',
      error: '#f00',
      outlineVariant: '#eee',
      primary: '#00f',
      surfaceContainer: '#fff',
    },
    spacing: { xs: 4, sm: 8, md: 16 },
    radii: { md: 8 },
    typography: { h3: {} }
  })
}));

describe('OtpInput', () => {
  it('renders correctly with default 6 length', () => {
    const { getAllByTestId } = render(<OtpInput value="" onChange={() => {}} />);
    const inputs = getAllByTestId(/otp-input-/);
    expect(inputs.length).toBe(6);
  });

  it('updates correctly on change text', () => {
    const onChangeMock = jest.fn();
    const { getAllByTestId } = render(<OtpInput value="" onChange={onChangeMock} />);
    const inputs = getAllByTestId(/otp-input-/);
    
    // Type '1' in first box
    fireEvent.changeText(inputs[0], '1');
    expect(onChangeMock).toHaveBeenCalledWith('1'); 
  });

  it('handles paste correctly', () => {
    const onChangeMock = jest.fn();
    const { getAllByTestId } = render(<OtpInput value="" onChange={onChangeMock} />);
    const inputs = getAllByTestId(/otp-input-/);
    
    // Paste '123456' in first box
    fireEvent.changeText(inputs[0], '123456');
    expect(onChangeMock).toHaveBeenCalledWith('123456'); 
  });

  it('handles backspace correctly', () => {
    const onChangeMock = jest.fn();
    const { getAllByTestId } = render(<OtpInput value="12" onChange={onChangeMock} />);
    const inputs = getAllByTestId(/otp-input-/);
    
    // Press backspace on the second box which is filled
    fireEvent(inputs[1], 'onKeyPress', { nativeEvent: { key: 'Backspace' } });
    expect(onChangeMock).toHaveBeenCalledWith('1'); 
  });
});
