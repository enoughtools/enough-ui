import { expect, test } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TanStackChat, demoConnection } from '../../examples/agentic-ui/tanstack-chat';

for (const decision of ['Approve', 'Deny']) {
  test(`TanStack streaming example resumes after ${decision.toLowerCase()}`, async () => {
    const user = userEvent.setup();
    render(<TanStackChat connection={demoConnection(0)} />);
    await user.click(screen.getByRole('button', { name: 'Send', exact: true }));
    await user.click(await screen.findByRole('button', { name: decision, exact: true }));
    expect(await screen.findByText(decision === 'Approve'
      ? 'The source matches the pinned contract.' : 'The tool was denied.')).toBeVisible();
  });
}
