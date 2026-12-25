export type ToolApprovalPolicy = 'autonomous' | 'user-approval';

export type StopCondition = (stepCount: number) => boolean;

export function isStepCount(limit: number): StopCondition {
  if (!Number.isInteger(limit) || limit <= 0) {
    throw new Error('Step limit must be a positive integer');
  }
  return (stepCount: number) => stepCount >= limit;
}

export interface AgentToolCall {
  toolName: string;
  args: Record<string, unknown>;
}

export interface AgentStepResult {
  step: number;
  toolName: string;
  status: 'executed' | 'blocked_pending_user_approval';
  output?: unknown;
  reason?: string;
}

export interface ToolLoopAgentConfig {
  stopWhen?: StopCondition;
  toolApproval?: Record<string, ToolApprovalPolicy>;
  tools: Record<string, (args: Record<string, unknown>) => Promise<unknown>>;
  requestUserApproval?: (call: AgentToolCall) => Promise<boolean>;
}

export interface ToolLoopRunResult {
  stepsExecuted: number;
  stoppedReason: 'completed' | 'step_limit_reached' | 'approval_denied';
  history: AgentStepResult[];
}

export const DEFAULT_TOOL_APPROVAL: Record<string, ToolApprovalPolicy> = {
  scan_env_secrets: 'autonomous',
  audit_wcag_route: 'autonomous',
  propose_a11y_patch: 'user-approval',
};

export class ToolLoopAgent {
  public readonly stopWhen: StopCondition;
  public readonly toolApproval: Record<string, ToolApprovalPolicy>;
  private readonly tools: Record<
    string,
    (args: Record<string, unknown>) => Promise<unknown>
  >;
  private readonly requestUserApproval?: (call: AgentToolCall) => Promise<boolean>;

  constructor(config: ToolLoopAgentConfig) {
    this.stopWhen = config.stopWhen ?? isStepCount(15);
    this.toolApproval = {
      ...DEFAULT_TOOL_APPROVAL,
      ...config.toolApproval,
      propose_a11y_patch: 'user-approval',
    };
    this.tools = config.tools;
    this.requestUserApproval = config.requestUserApproval;
  }

  public async run(
    nextAction: (
      history: readonly AgentStepResult[]
    ) => Promise<AgentToolCall | null> | AgentToolCall | null
  ): Promise<ToolLoopRunResult> {
    const history: AgentStepResult[] = [];
    let stepCount = 0;

    while (!this.stopWhen(stepCount)) {
      const call = await nextAction(history);
      if (!call) {
        return {
          stepsExecuted: stepCount,
          stoppedReason: 'completed',
          history,
        };
      }

      stepCount += 1;
      const handler = this.tools[call.toolName];
      if (!handler) {
        throw new Error(`Unknown tool requested by agent: ${call.toolName}`);
      }

      const policy = this.toolApproval[call.toolName] ?? 'user-approval';
      if (policy === 'user-approval') {
        const approved = this.requestUserApproval
          ? await this.requestUserApproval(call)
          : false;

        if (!approved) {
          history.push({
            step: stepCount,
            toolName: call.toolName,
            status: 'blocked_pending_user_approval',
            reason: `Tool "${call.toolName}" requires explicit human approval before execution.`,
          });
          return {
            stepsExecuted: stepCount,
            stoppedReason: 'approval_denied',
            history,
          };
        }

        const output = await handler({ ...call.args, humanApproved: true });
        history.push({
          step: stepCount,
          toolName: call.toolName,
          status: 'executed',
          output,
        });
        continue;
      }

      const output = await handler(call.args);
      history.push({
        step: stepCount,
        toolName: call.toolName,
        status: 'executed',
        output,
      });
    }

    return {
      stepsExecuted: stepCount,
      stoppedReason: 'step_limit_reached',
      history,
    };
  }
}

export function createDefaultQaAgent(
  tools: ToolLoopAgentConfig['tools'],
  requestUserApproval?: ToolLoopAgentConfig['requestUserApproval']
): ToolLoopAgent {
  return new ToolLoopAgent({
    stopWhen: isStepCount(15),
    toolApproval: { propose_a11y_patch: 'user-approval' },
    tools,
    requestUserApproval,
  });
}
