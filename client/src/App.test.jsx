import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import * as api from './api.js';
import App from './App.jsx';

vi.mock('./api.js', () => ({
  getApplications: vi.fn(),
  getStats: vi.fn(),
}));

vi.mock('./components/ApplicationForm.jsx', () => ({ default: () => null }));
vi.mock('./components/Dashboard.jsx', () => ({ default: () => null }));
vi.mock('./components/ApplicationList.jsx', () => ({
  default: ({ applications }) => (
    <ul>{applications.map(({ _id, company }) => <li key={_id}>{company}</li>)}</ul>
  ),
}));

function deferred() {
  let resolve;
  let reject;
  const promise = new Promise((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

function application(company) {
  return { _id: company, company, role: 'Engineer', status: 'Applied', history: [] };
}

const stats = {
  total: 0,
  byStatus: { Applied: 0, Assessment: 0, Interview: 0, Offer: 0, Rejected: 0 },
  upcoming: [],
};

function searchFor(value) {
  fireEvent.change(screen.getByRole('textbox', { name: 'Search' }), {
    target: { value },
  });
}

describe('latest search request wins', () => {
  afterEach(cleanup);

  beforeEach(() => {
    vi.clearAllMocks();
    api.getStats.mockResolvedValue(stats);
  });

  it('keeps the newer results visible when an older search resolves later', async () => {
    const older = deferred();
    const newer = deferred();
    api.getApplications.mockImplementation(({ search }) => {
      if (search === 'older') return older.promise;
      if (search === 'newer') return newer.promise;
      return Promise.resolve([application('Initial result')]);
    });

    render(<App />);
    expect(await screen.findByText('Initial result')).toBeTruthy();
    searchFor('older');
    searchFor('newer');

    await act(async () => {
      newer.resolve([application('Newer result')]);
    });
    expect(screen.getByText('Newer result')).toBeTruthy();

    await act(async () => {
      older.resolve([application('Older result')]);
    });
    expect(screen.getByText('Newer result')).toBeTruthy();
    expect(screen.queryByText('Older result')).toBeNull();
  });

  it('keeps loading during a stale completion and preserves the latest error', async () => {
    const initial = deferred();
    const older = deferred();
    const newer = deferred();
    api.getApplications.mockImplementation(({ search }) => {
      if (search === 'older') return older.promise;
      if (search === 'newer') return newer.promise;
      return initial.promise;
    });

    render(<App />);
    expect(screen.getByText('Loading…')).toBeTruthy();
    searchFor('older');
    searchFor('newer');

    await act(async () => {
      initial.resolve([application('Stale initial result')]);
    });
    expect(screen.getByText('Loading…')).toBeTruthy();

    await act(async () => {
      newer.reject(new Error('Latest request failed'));
    });
    expect(screen.getByRole('alert').textContent).toBe('Latest request failed');
    expect(screen.queryByText('Loading…')).toBeNull();

    await act(async () => {
      older.reject(new Error('Stale request failed'));
    });
    expect(screen.getByRole('alert').textContent).toBe('Latest request failed');
    expect(screen.queryByText('Loading…')).toBeNull();
  });
});
