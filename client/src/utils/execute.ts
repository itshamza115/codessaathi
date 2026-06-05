/** Client helper for the backend code-execution endpoint. */
import { SERVER_URL } from '../config';

export type ExecuteStatus = 'success' | 'error';
export type ErrorType = 'compile' | 'runtime' | 'unsupported';

export interface ExecuteResult {
  status: ExecuteStatus;
  output: string;
  error: string;
  executionTime: string;
  language: string;
  errorType?: ErrorType;
}

export async function runCode(
  language: string,
  code: string,
  stdin: string,
): Promise<ExecuteResult> {
  let response: Response;
  try {
    response = await fetch(`${SERVER_URL}/api/execute`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ language, code, stdin }),
    });
  } catch {
    throw new Error('Could not reach the execution service. Is the server running?');
  }

  let data: ExecuteResult;
  try {
    data = (await response.json()) as ExecuteResult;
  } catch {
    throw new Error(`Execution service returned an unexpected response (HTTP ${response.status}).`);
  }

  return data;
}
