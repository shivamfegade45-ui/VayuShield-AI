/** @module components/ErrorBoundary.test — Component tests for Root ErrorBoundary recovery UI. */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { ErrorBoundary } from './ErrorBoundary';

function ThrowingChild(): never {
  throw new Error('Simulated telemetry component crash');
}

describe('ErrorBoundary', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('renders healthy child components cleanly', () => {
    render(
      <ErrorBoundary>
        <div>VayuShield Live Dashboard</div>
      </ErrorBoundary>,
    );

    expect(screen.getByText('VayuShield Live Dashboard')).toBeTruthy();
  });

  it('isolates runtime render errors with an accessible alert and reload control', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});

    render(
      <ErrorBoundary>
        <ThrowingChild />
      </ErrorBoundary>,
    );

    const alertBox = screen.getByRole('alert');
    expect(alertBox).toBeTruthy();
    expect(alertBox.getAttribute('aria-live')).toBe('assertive');
    expect(screen.getByText('VayuShield AI encountered an unexpected issue')).toBeTruthy();
    expect(screen.getByText('Simulated telemetry component crash')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Reload VayuShield AI application' })).toBeTruthy();
  });
});
