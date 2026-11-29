/** @module components/ErrorBoundary.test — Component tests for Root ErrorBoundary recovery UI. */
import { act, type ReactElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ErrorBoundary } from './ErrorBoundary';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

function ThrowingChild(): never {
  throw new Error('Simulated telemetry component crash');
}

describe('ErrorBoundary', () => {
  let root: Root | null = null;
  let container: HTMLDivElement | null = null;

  const mount = (element: ReactElement): HTMLDivElement => {
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
    act(() => {
      root?.render(element);
    });
    return container;
  };

  afterEach(() => {
    act(() => {
      root?.unmount();
    });
    container?.remove();
    root = null;
    container = null;
    vi.restoreAllMocks();
  });

  it('renders healthy child components cleanly', () => {
    const host = mount(
      <ErrorBoundary>
        <div>VayuShield Live Dashboard</div>
      </ErrorBoundary>,
    );

    expect(host.textContent).toContain('VayuShield Live Dashboard');
  });

  it('isolates runtime render errors with an accessible alert and reload control', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});

    const host = mount(
      <ErrorBoundary>
        <ThrowingChild />
      </ErrorBoundary>,
    );

    const alertBox = host.querySelector('[role="alert"]');
    expect(alertBox).not.toBeNull();
    expect(alertBox?.getAttribute('aria-live')).toBe('assertive');
    expect(host.textContent).toContain('VayuShield AI encountered an unexpected issue');
    expect(host.textContent).toContain('Simulated telemetry component crash');

    const reloadButton = host.querySelector(
      'button[aria-label="Reload VayuShield AI application"]',
    );
    expect(reloadButton).not.toBeNull();
  });
});
