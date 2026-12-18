import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import {
  registerSchema,
  signInSchema,
  type AuthMode,
  type RegisterPayload,
  type SignInPayload,
} from '../schemas/auth';

export interface AuthDialogProps {
  isOpen: boolean;
  mode: AuthMode;
  onModeChange: (mode: AuthMode) => void;
  onClose: () => void;
  onSignIn: (payload: SignInPayload) => Promise<void>;
  onRegister: (payload: RegisterPayload) => Promise<void>;
}

interface FieldErrors {
  username?: string;
  email?: string;
  password?: string;
}

export function AuthDialog({
  isOpen,
  mode,
  onModeChange,
  onClose,
  onSignIn,
  onRegister,
}: AuthDialogProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);

  const titleId = useId();
  const usernameId = useId();
  const usernameErrorId = useId();
  const emailId = useId();
  const emailErrorId = useId();
  const passwordId = useId();
  const passwordErrorId = useId();

  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) {
      return;
    }

    if (isOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  const resetMessages = () => {
    setFieldErrors({});
    setSubmitError(null);
  };

  const handleModeSwitch = (nextMode: AuthMode) => {
    if (nextMode === mode) {
      return;
    }
    resetMessages();
    onModeChange(nextMode);
  };

  const handleDialogClose = () => {
    resetMessages();
    onClose();
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) {
      return;
    }

    resetMessages();

    if (mode === 'signIn') {
      const parsed = signInSchema.safeParse({ email, password });
      if (!parsed.success) {
        const nextErrors: FieldErrors = {};
        for (const issue of parsed.error.issues) {
          const field = issue.path[0];
          if (field === 'email' && !nextErrors.email) {
            nextErrors.email = issue.message;
          }
          if (field === 'password' && !nextErrors.password) {
            nextErrors.password = issue.message;
          }
        }
        setFieldErrors(nextErrors);
        return;
      }

      setIsSubmitting(true);
      try {
        await onSignIn(parsed.data);
        setPassword('');
        onClose();
      } catch (error: unknown) {
        setSubmitError(error instanceof Error ? error.message : 'Sign in failed.');
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

    const parsed = registerSchema.safeParse({ username, email, password });
    if (!parsed.success) {
      const nextErrors: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const field = issue.path[0];
        if (field === 'username' && !nextErrors.username) {
          nextErrors.username = issue.message;
        }
        if (field === 'email' && !nextErrors.email) {
          nextErrors.email = issue.message;
        }
        if (field === 'password' && !nextErrors.password) {
          nextErrors.password = issue.message;
        }
      }
      setFieldErrors(nextErrors);
      return;
    }

    setIsSubmitting(true);
    try {
      await onRegister(parsed.data);
      setPassword('');
      onClose();
    } catch (error: unknown) {
      setSubmitError(error instanceof Error ? error.message : 'Registration failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      className="auth-dialog"
      aria-labelledby={titleId}
      onClose={handleDialogClose}
    >
      <div className="auth-dialog__header">
        <h2 id={titleId}>{mode === 'signIn' ? 'Sign In' : 'Create Account'}</h2>
        <button
          type="button"
          className="auth-dialog__close"
          onClick={handleDialogClose}
          aria-label="Close authentication dialog"
        >
          ×
        </button>
      </div>

      <div className="auth-dialog__tabs" role="group" aria-label="Authentication mode">
        <button
          type="button"
          className={mode === 'signIn' ? 'tab-btn tab-btn--active' : 'tab-btn'}
          aria-pressed={mode === 'signIn'}
          onClick={() => handleModeSwitch('signIn')}
        >
          Sign In
        </button>
        <button
          type="button"
          className={mode === 'register' ? 'tab-btn tab-btn--active' : 'tab-btn'}
          aria-pressed={mode === 'register'}
          onClick={() => handleModeSwitch('register')}
        >
          Register
        </button>
      </div>

      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        {mode === 'register' && (
          <div className="form-field">
            <label htmlFor={usernameId}>Username</label>
            <input
              id={usernameId}
              name="username"
              type="text"
              autoComplete="username"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              aria-invalid={Boolean(fieldErrors.username)}
              aria-describedby={fieldErrors.username ? usernameErrorId : undefined}
              required
            />
            {fieldErrors.username && (
              <p id={usernameErrorId} className="field-error" role="alert">
                {fieldErrors.username}
              </p>
            )}
          </div>
        )}

        <div className="form-field">
          <label htmlFor={emailId}>Email</label>
          <input
            id={emailId}
            name="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            aria-invalid={Boolean(fieldErrors.email)}
            aria-describedby={fieldErrors.email ? emailErrorId : undefined}
            required
          />
          {fieldErrors.email && (
            <p id={emailErrorId} className="field-error" role="alert">
              {fieldErrors.email}
            </p>
          )}
        </div>

        <div className="form-field">
          <label htmlFor={passwordId}>Password</label>
          <input
            id={passwordId}
            name="password"
            type="password"
            autoComplete={mode === 'signIn' ? 'current-password' : 'new-password'}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            aria-invalid={Boolean(fieldErrors.password)}
            aria-describedby={fieldErrors.password ? passwordErrorId : undefined}
            required
          />
          {fieldErrors.password && (
            <p id={passwordErrorId} className="field-error" role="alert">
              {fieldErrors.password}
            </p>
          )}
        </div>

        {submitError && (
          <p className="form-error" role="alert">
            {submitError}
          </p>
        )}

        <div className="auth-form__actions">
          <button type="button" className="btn-secondary" onClick={handleDialogClose}>
            Cancel
          </button>
          <button type="submit" className="btn-primary" disabled={isSubmitting}>
            {isSubmitting
              ? 'Processing...'
              : mode === 'signIn'
                ? 'Sign In'
                : 'Create Account'}
          </button>
        </div>
      </form>
    </dialog>
  );
}
