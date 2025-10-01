import { render, screen, fireEvent } from '@testing-library/react';
import App from '../App';

test('renders input and sends message', () => {
  render(<App />);
  const input = screen.getByPlaceholderText('Type a message');
  const button = screen.getByText('Send');

  expect(input).toBeInTheDocument();
  fireEvent.change(input, { target: { value: 'Hello' } });
  fireEvent.click(button);
});
