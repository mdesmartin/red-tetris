import { TextEncoder, TextDecoder } from 'util';
(global as any).TextEncoder = TextEncoder;
(global as any).TextDecoder = TextDecoder;

import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AppRoutes } from '../App';

jest.mock('../pages/HomePage.tsx', () => () => <div>Home Page</div>);
jest.mock('../pages/GamePage.tsx', () => () => <div>Game Page</div>);
jest.mock('../pages/LobbyPage.tsx', () => () => <div>Lobby Page</div>);

describe('AppRoutes', () => {
  test('renders HomePage', () => {
    render(<MemoryRouter initialEntries={['/']}><AppRoutes /></MemoryRouter>);
    expect(screen.getByText('Home Page')).toBeInTheDocument();
  });

  test('renders GamePage', () => {
    render(<MemoryRouter initialEntries={['/game']}><AppRoutes /></MemoryRouter>);
    expect(screen.getByText('Game Page')).toBeInTheDocument();
  });

  test('renders LobbyPage', () => {
    render(<MemoryRouter initialEntries={['/room123/userABC']}><AppRoutes /></MemoryRouter>);
    expect(screen.getByText('Lobby Page')).toBeInTheDocument();
  });
});
