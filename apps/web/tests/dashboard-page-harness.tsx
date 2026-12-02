import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';

import type { ReactNode } from 'react';

import {
  DashboardPageTestProbe,
} from './DashboardPageTestProbe';

import {
  DashboardMetricCard,
} from '../src/admin/dashboard/DashboardMetricCard';

import {
  DashboardDistribution,
} from '../src/admin/dashboard/DashboardDistribution';

import type {
  DashboardDistributionItem,
} from '../src/admin/dashboard/DashboardDistribution';

import {
  DashboardStatistics,
} from '../src/admin/dashboard/DashboardStatistics';

import type {
  AdminPermission,
} from '../src/admin/admin-access.types';

import type {
  DashboardOverview,
} from '../src/admin/dashboard.types';

const base: readonly AdminPermission[] = [
  'admin.access',
  'dashboard.read',
];

const full: readonly AdminPermission[] = [
  ...base,
  'users.read',
  'roles.read',
  'permissions.read',
  'news.read',
  'audit.read',
];

const fixture: DashboardOverview = {
  generatedAt: '2026-12-02T10:00:00.000Z',
  users: {
    total: 98765,
    active: 98760,
    inactive: 3,
    suspended: 2,
  },
  administrators: {
    activeAdministrators: 4321,
  },
  authorization: {
    roles: 67,
    permissions: 89,
  },
  news: {
    total: 321,
    draft: 100,
    review: 20,
    published: 200,
    archived: 1,
    categories: 12,
  },
  audit: {
    total: 76543,
    last24Hours: 123,
    last7Days: 456,
  },
};

const items: readonly DashboardDistributionItem[] = [
  {
    id: 'first',
    label: 'First category',
    value: 25,
    tone: 'success',
  },
  {
    id: 'second',
    label: 'Second category',
    value: 75,
    tone: 'warning',
  },
];

function assert(
  condition: unknown,
  message: string,
): asserts condition {
  if (!condition) {
    throw new Error(message);
  }
}

export async function runDashboardTests(
  host: HTMLElement,
  report: HTMLElement,
): Promise<void> {
  const root = createRoot(host);

  const originalFetch = window.fetch;

  let passed = 0;
  let failed = 0;
  let total = 0;
  let requests = 0;

  let respond:
    | ((response: Response) => void)
    | undefined;

  const output: string[] = [];

  function render(node: ReactNode) {
    flushSync(() => {
      root.render(node);
    });
  }

  function text(): string {
    return host.textContent ?? '';
  }

  function contains(value: string) {
    assert(
      text().includes(value),
      `Expected visible text: ${value}`,
    );
  }

  function absent(value: string) {
    assert(
      !text().includes(value),
      `Unexpected visible text: ${value}`,
    );
  }

  function noPrivateStatistics() {
    for (const value of [
      '98,765',
      '4,321',
      '76,543',
      'Last updated:',
    ]) {
      absent(value);
    }
  }

  function section(label: string): HTMLElement {
    const element = host.querySelector<HTMLElement>(
      `section[aria-label="${label}"]`,
    );

    assert(element, `Missing section: ${label}`);

    return element;
  }

  function metric(
    label: string,
    expected: string,
  ) {
    const card = section(label);

    assert(
      Array.from(card.querySelectorAll('p')).some(
        (element) =>
          element.textContent === expected,
      ),
      `Incorrect metric: ${label}`,
    );
  }

  function stats(
    permissions: readonly AdminPermission[],
    data: DashboardOverview | null = fixture,
    loading = false,
  ) {
    render(
      <DashboardPageTestProbe permissions={permissions}>
        <DashboardStatistics
          data={data}
          loading={loading}
        />
      </DashboardPageTestProbe>,
    );
  }

  async function waitFor(
    condition: () => boolean,
    message: string,
  ) {
    const deadline = performance.now() + 4000;

    while (!condition()) {
      if (performance.now() >= deadline) {
        throw new Error(message);
      }

      await new Promise<void>((resolve) => {
        window.setTimeout(resolve, 10);
      });
    }
  }

  async function test(
    name: string,
    execute: () => void | Promise<void>,
  ) {
    total += 1;

    try {
      render(null);

      if (respond) {
        respond(new Response(null, { status: 503 }));
        respond = undefined;
      }

      requests = 0;

      await execute();

      passed += 1;
      output.push(`PASS ${name}`);
    } catch (error) {
      failed += 1;

      output.push(
        `FAIL ${name}: ${
          error instanceof Error
            ? error.message
            : String(error)
        }`,
      );
    } finally {
      render(null);

      if (respond) {
        respond(new Response(null, { status: 503 }));
        respond = undefined;
      }

      report.textContent = output.join('\n');
    }
  }

  function sendOverview(
    data: DashboardOverview = fixture,
  ) {
    assert(respond, 'No pending dashboard request');

    const resolve = respond;
    respond = undefined;

    resolve(
      new Response(JSON.stringify(data), {
        status: 200,
        headers: {
          'Content-Type': 'application/json',
        },
      }),
    );
  }

  window.fetch = (input, init) => {
    const raw = input instanceof Request
      ? input.url
      : String(input);

    const url = new URL(raw, window.location.origin);

    if (
      url.origin !== window.location.origin ||
      url.pathname !== '/api/v1/admin/dashboard' ||
      url.search !== ''
    ) {
      return Promise.reject(
        new Error('Unexpected test network request'),
      );
    }

    requests += 1;

    assert(
      new Headers(init?.headers).get('Authorization') ===
        'Bearer dashboard-test-token',
      'Missing test authorization header',
    );

    return new Promise<Response>((resolve) => {
      respond = resolve;
    });
  };

  try {
    await test('DP01: Metric zero is displayed', () => {
      render(<DashboardMetricCard label="Test metric" value={0} />);
      metric('Test metric', '0');
    });

    await test('DP02: Large metric formatting', () => {
      render(<DashboardMetricCard label="Test metric" value={98765} />);
      metric('Test metric', '98,765');
    });

    await test('DP03: Missing metric unavailable', () => {
      render(<DashboardMetricCard label="Test metric" />);
      metric('Test metric', 'Unavailable');
    });

    await test('DP04: Negative metric rejected', () => {
      render(<DashboardMetricCard label="Test metric" value={-1} />);
      metric('Test metric', 'Unavailable');
    });

    await test('DP05: Fractional metric rejected', () => {
      render(<DashboardMetricCard label="Test metric" value={1.5} />);
      metric('Test metric', 'Unavailable');
    });

    await test('DP06: Unsafe numeric values rejected', () => {
      for (const value of [
        NaN,
        Infinity,
        Number.MAX_SAFE_INTEGER + 1,
      ]) {
        render(<DashboardMetricCard label="Test metric" value={value} />);
        metric('Test metric', 'Unavailable');
      }
    });

    await test('DP07: Loading hides previous metric', () => {
      render(
        <DashboardMetricCard
          label="Test metric"
          value={98765}
          loading
        />,
      );

      absent('98,765');

      assert(
        section('Test metric').getAttribute('aria-busy') === 'true',
        'Missing metric loading state',
      );
    });

    await test('DP08: Donut distribution values', () => {
      render(<DashboardDistribution title="Test chart" items={items} />);
      contains('First category');
      contains('Second category');
      contains('25%');
      contains('75%');
    });

    await test('DP09: Bar distribution values', () => {
      render(
        <DashboardDistribution
          title="Test chart"
          items={items}
          variant="bars"
        />,
      );

      contains('25%');
      contains('75%');
      contains('100');
    });

    await test('DP10: Zero distribution', () => {
      render(
        <DashboardDistribution
          title="Test chart"
          items={items.map((item) => ({ ...item, value: 0 }))}
        />,
      );

      contains('No records available.');
      contains('0%');
      absent('NaN');
    });

    await test('DP11: Duplicate distribution IDs rejected', () => {
      render(
        <DashboardDistribution
          title="Test chart"
          items={[items[0], items[0]]}
        />,
      );

      contains('Statistics unavailable.');
      absent('First category');
    });

    await test('DP12: Invalid distribution values rejected', () => {
      for (const value of [-1, 1.5, NaN, Infinity]) {
        render(
          <DashboardDistribution
            title="Test chart"
            items={[{ ...items[0], value }]}
          />,
        );

        contains('Statistics unavailable.');
        absent('First category');
      }
    });

    await test('DP13: Distribution total overflow rejected', () => {
      render(
        <DashboardDistribution
          title="Test chart"
          items={[
            { ...items[0], value: Number.MAX_SAFE_INTEGER },
            { ...items[1], value: 1 },
          ]}
        />,
      );

      contains('Statistics unavailable.');
    });

    await test('DP14: Loading hides distribution values', () => {
      render(
        <DashboardDistribution
          title="Test chart"
          items={items}
          loading
        />,
      );

      absent('First category');
      absent('25%');
    });

    await test('DP15: Full authorized statistics', () => {
      stats(full);

      metric('Total users', '98,765');
      metric('Active administrators', '4,321');
      metric('System roles', '67');
      metric('System permissions', '89');
      metric('News articles', '321');
      metric('Total audit events', '76,543');
    });

    await test('DP16: News-only permission', () => {
      stats([...base, 'news.read']);

      metric('News articles', '321');

      absent('User management');
      absent('Roles and permissions');
      absent('Audit activity');

      noPrivateStatistics();
    });

    await test('DP17: Users permission excludes administrator count', () => {
      stats([...base, 'users.read']);

      metric('Total users', '98,765');
      absent('Active administrators');
      absent('System roles');
    });

    await test('DP18: Roles permission independent', () => {
      stats([...base, 'roles.read']);

      metric('System roles', '67');

      absent('System permissions');
      absent('Total users');
      absent('Active administrators');
    });

    await test('DP19: Permissions permission independent', () => {
      stats([...base, 'permissions.read']);

      metric('System permissions', '89');

      absent('System roles');
      absent('Total users');
    });

    await test('DP20: No statistics permissions', () => {
      stats(base);

      contains('No statistics are available for your current access.');
      noPrivateStatistics();
      absent('News management');
    });

    await test('DP21: Missing dashboard permission', () => {
      stats(['admin.access', 'users.read']);

      absent('User management');
      noPrivateStatistics();
    });

    await test('DP22: Missing admin access', () => {
      stats(['dashboard.read', 'users.read']);

      absent('User management');
      noPrivateStatistics();
    });

    await test('DP23: Missing optional sections', () => {
      stats(full, {
        generatedAt: fixture.generatedAt,
      });

      contains('No statistics are available for your current access.');
      noPrivateStatistics();
    });

    await test('DP24: Loading removes old statistics', () => {
      stats(full);
      metric('Total users', '98,765');

      stats(full, fixture, true);

      noPrivateStatistics();

      assert(
        host.querySelector('[aria-busy="true"]'),
        'Missing loading state',
      );
    });

    await test('DP25: Permission reduction hides old sections', () => {
      stats(full);
      metric('Total users', '98,765');

      stats([...base, 'news.read']);

      metric('News articles', '321');
      noPrivateStatistics();
      absent('Audit activity');
    });

    await test('DP26: Denied context hides statistics', () => {
      render(
        <DashboardPageTestProbe
          permissions={full}
          status="denied"
        >
          <DashboardStatistics data={fixture} />
        </DashboardPageTestProbe>,
      );

      noPrivateStatistics();
      absent('News management');
    });

    await test('DP27: Unauthenticated dashboard', async () => {
      render(
        <DashboardPageTestProbe
          permissions={full}
          user={null}
        />,
      );

      contains('Sign in to access');
      noPrivateStatistics();

      await new Promise<void>((resolve) => {
        window.setTimeout(resolve, 30);
      });

      assert(requests === 0, 'Unauthorized dashboard request');
    });

    await test('DP28: Mismatched account identity', async () => {
      render(
        <DashboardPageTestProbe
          permissions={full}
          accessUserId="22222222-2222-4222-8222-222222222222"
        />,
      );

      contains('You do not have permission');
      noPrivateStatistics();

      await new Promise<void>((resolve) => {
        window.setTimeout(resolve, 30);
      });

      assert(requests === 0, 'Mismatched account request');
    });

    await test('DP29: Dashboard ready and timestamp', async () => {
      render(<DashboardPageTestProbe permissions={full} />);

      await waitFor(
        () => Boolean(respond),
        'Dashboard request missing',
      );

      noPrivateStatistics();

      sendOverview();

      await waitFor(
        () => text().includes('98,765'),
        'Dashboard did not become ready',
      );

      contains('Statistics available');
      contains('Last updated:');

      assert(
        host.querySelector('time')?.dateTime === fixture.generatedAt,
        'Incorrect dashboard timestamp',
      );

      metric('Total users', '98,765');
    });

    await test('DP30: Refresh hides previous dashboard data', async () => {
      render(<DashboardPageTestProbe permissions={full} />);

      await waitFor(
        () => Boolean(respond),
        'Initial request missing',
      );

      sendOverview();

      await waitFor(
        () => text().includes('98,765'),
        'Initial statistics missing',
      );

      const button = Array.from(
        host.querySelectorAll('button'),
      ).find(
        (element) =>
          element.textContent?.includes('Refresh statistics'),
      );

      assert(button && !button.disabled, 'Refresh unavailable');

      flushSync(() => {
        button.click();
      });

      noPrivateStatistics();

      await waitFor(
        () => Boolean(respond),
        'Refresh request missing',
      );

      assert(button.disabled, 'Refresh not disabled while loading');

      sendOverview();

      await waitFor(
        () => text().includes('98,765'),
        'Refreshed statistics missing',
      );

      assert(requests === 2, 'Unexpected refresh request count');
    });

    await test('DP31: Server error sanitized', async () => {
      render(<DashboardPageTestProbe permissions={full} />);

      await waitFor(
        () => Boolean(respond),
        'Dashboard request missing',
      );

      const resolve = respond;
      respond = undefined;

      assert(resolve, 'Missing response handler');

      resolve(
        new Response(
          JSON.stringify({ message: 'PRIVATE_DATABASE_ERROR' }),
          {
            status: 503,
            headers: {
              'Content-Type': 'application/json',
            },
          },
        ),
      );

      await waitFor(
        () => text().includes('Unable to load dashboard statistics.'),
        'Sanitized error missing',
      );

      absent('PRIVATE_DATABASE_ERROR');
      noPrivateStatistics();
      contains('Retry');
    });

    await test('DP32: Authorization revoked after ready', async () => {
      render(<DashboardPageTestProbe permissions={full} />);

      await waitFor(
        () => Boolean(respond),
        'Dashboard request missing',
      );

      sendOverview();

      await waitFor(
        () => text().includes('98,765'),
        'Initial statistics missing',
      );

      render(
        <DashboardPageTestProbe
          permissions={full}
          status="denied"
        />,
      );

      noPrivateStatistics();
      absent('News management');
      contains('You do not have permission');
    });
  } finally {
    root.unmount();
    window.fetch = originalFetch;
  }

  output.push(
    '',
    `TOTAL: ${total}`,
    `PASSED: ${passed}`,
    `FAILED: ${failed}`,
    failed === 0 && total === 32
      ? 'PHASE 7F-4G-3 PASSED'
      : 'PHASE 7F-4G-3 FAILED',
  );

  report.textContent = output.join('\n');
}