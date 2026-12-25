import assert from 'node:assert/strict';
import test from 'node:test';
import {
  createDefaultQaAgent,
  isStepCount,
  ToolLoopAgent,
} from './agent/toolLoopAgent.js';

test('ToolLoopAgent halts strictly at 15 steps via stopWhen: isStepCount(15)', async () => {
  let invocations = 0;
  const agent = createDefaultQaAgent({
    scan_env_secrets: async () => {
      invocations += 1;
      return { findingCount: 0, findings: [] };
    },
  });

  const result = await agent.run(() => ({
    toolName: 'scan_env_secrets',
    args: { targetDir: '.' },
  }));

  assert.equal(result.stoppedReason, 'step_limit_reached');
  assert.equal(result.stepsExecuted, 15);
  assert.equal(invocations, 15);
});

test('ToolLoopAgent blocks propose_a11y_patch without explicit human approval', async () => {
  let patchExecuted = false;
  const agent = new ToolLoopAgent({
    stopWhen: isStepCount(15),
    toolApproval: { propose_a11y_patch: 'user-approval' },
    tools: {
      propose_a11y_patch: async () => {
        patchExecuted = true;
        return { applied: true };
      },
    },
  });

  const result = await agent.run((history) =>
    history.length === 0
      ? { toolName: 'propose_a11y_patch', args: { filePath: 'Card.tsx', apply: true } }
      : null
  );

  assert.equal(result.stoppedReason, 'approval_denied');
  assert.equal(patchExecuted, false);
  assert.equal(result.history[0]?.status, 'blocked_pending_user_approval');
});

test('ToolLoopAgent executes propose_a11y_patch only after explicit user approval', async () => {
  let receivedHumanApproved = false;
  const agent = createDefaultQaAgent(
    {
      propose_a11y_patch: async (args) => {
        receivedHumanApproved = args.humanApproved === true;
        return { status: 'applied', applied: true };
      },
    },
    async (call) => call.toolName === 'propose_a11y_patch'
  );

  const result = await agent.run((history) =>
    history.length === 0
      ? { toolName: 'propose_a11y_patch', args: { filePath: 'Card.tsx', apply: true } }
      : null
  );

  assert.equal(result.stoppedReason, 'completed');
  assert.equal(receivedHumanApproved, true);
  assert.equal(result.history[0]?.status, 'executed');
});
