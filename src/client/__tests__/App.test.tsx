import { TextEncoder, TextDecoder } from 'util';
(global as any).TextEncoder = TextEncoder;
(global as any).TextDecoder = TextDecoder;

// Mock @google/model-viewer before any imports that use it
jest.mock('@google/model-viewer', () => ({}));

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

  test('when reload on /game RedirectOnReload sends user to / (Home)', async () => {
    // Make the browser location be /game before mounting the app
    window.history.pushState({}, 'Game', '/game');

    // Ensure performance.getEntriesByType reports a 'reload'
    const perf = (global as any).performance;
    const originalGetEntries = perf.getEntriesByType;
    perf.getEntriesByType = jest.fn().mockReturnValue([{ type: 'reload' }]);

    // Render the real App (which includes RedirectOnReload + BrowserRouter)
    const App = require('../App').default;
    render(<App />);

    // After the redirect effect runs we should see the Home Page
    expect(await screen.findByText('Home Page')).toBeInTheDocument();

    // restore
    perf.getEntriesByType = originalGetEntries;
  });

  test('when not a reload on /game the app stays on Game Page', async () => {
    window.history.pushState({}, 'Game', '/game');

    const perf = (global as any).performance;
    const originalGetEntries = perf.getEntriesByType;
    perf.getEntriesByType = jest.fn().mockReturnValue([{ type: 'navigate' }]);

    const App = require('../App').default;
    render(<App />);

    expect(await screen.findByText('Game Page')).toBeInTheDocument();

    perf.getEntriesByType = originalGetEntries;
  });

  test('if performance throws, RedirectOnReload swallows error and does not redirect', async () => {
    window.history.pushState({}, 'Game', '/game');

    const perf = (global as any).performance;
    const originalGetEntries = perf.getEntriesByType;
    perf.getEntriesByType = jest.fn(() => { throw new Error('boom'); });

    const App = require('../App').default;
    render(<App />);

    // should still be on Game Page because the error was swallowed
    expect(await screen.findByText('Game Page')).toBeInTheDocument();

    perf.getEntriesByType = originalGetEntries;
  });
});
