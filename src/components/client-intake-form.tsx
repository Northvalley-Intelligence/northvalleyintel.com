"use client";

import { useEffect, useRef, useState } from "react";
import { CheckCircle2, Loader2, Send } from "lucide-react";

import {
  maxNeedLength,
  normalizeClientIntakeFormData,
  validateClientIntakePayload,
  type ClientIntakeFieldErrors,
  type ClientIntakePayload,
} from "@/lib/client-intake";

declare global {
  interface Window {
    turnstile?: {
      render: (
        element: HTMLElement,
        options: {
          sitekey: string;
          callback: (token: string) => void;
          "expired-callback": () => void;
          "error-callback": () => void;
        },
      ) => string;
      reset: (widgetId: string) => void;
    };
  }
}

type SubmitStatus = "idle" | "submitting" | "sent" | "error";
type FieldName = keyof ClientIntakePayload;

const sentMessage =
  "Thank you. We received it. The founder replies by email or phone.";
const failedMessage = "This could not be sent. Please try again.";

const orderedFieldNames: FieldName[] = [
  "businessName",
  "contactName",
  "contactEmail",
  "phone",
  "need",
  "toolsUsed",
  "timeline",
  "consent",
];

export function ClientIntakeForm() {
  const [status, setStatus] = useState<SubmitStatus>("idle");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<ClientIntakeFieldErrors>({});
  const [turnstileSiteKey, setTurnstileSiteKey] = useState("");
  const [turnstileToken, setTurnstileToken] = useState("");
  const formRef = useRef<HTMLFormElement>(null);
  const turnstileRef = useRef<HTMLDivElement>(null);
  const turnstileWidgetId = useRef("");

  useEffect(() => {
    let cancelled = false;

    async function loadConfig() {
      const response = await fetch("/api/workflow-chat-config", {
        headers: { accept: "application/json" },
      });
      const config = (await response.json().catch(() => ({}))) as {
        turnstileSiteKey?: string;
      };

      if (!cancelled && config.turnstileSiteKey) {
        setTurnstileSiteKey(config.turnstileSiteKey);
      }
    }

    loadConfig().catch(() => undefined);

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!turnstileSiteKey || !turnstileRef.current) {
      return;
    }

    const scriptId = "cf-turnstile-script";
    if (!document.getElementById(scriptId)) {
      const script = document.createElement("script");
      script.id = scriptId;
      script.src =
        "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      script.async = true;
      script.defer = true;
      document.head.appendChild(script);
    }

    const renderWidget = () => {
      if (
        !window.turnstile ||
        !turnstileRef.current ||
        turnstileWidgetId.current
      ) {
        return;
      }

      turnstileWidgetId.current = window.turnstile.render(
        turnstileRef.current,
        {
          sitekey: turnstileSiteKey,
          callback: (token) => setTurnstileToken(token),
          "expired-callback": () => setTurnstileToken(""),
          "error-callback": () => setTurnstileToken(""),
        },
      );
    };

    const interval = window.setInterval(renderWidget, 250);
    renderWidget();

    return () => window.clearInterval(interval);
  }, [turnstileSiteKey]);

  function getCurrentValidationErrors(): ClientIntakeFieldErrors {
    if (!formRef.current) {
      return {};
    }

    const payload = normalizeClientIntakeFormData(
      new FormData(formRef.current),
    );
    return validateClientIntakePayload(payload).errors;
  }

  function validateFields(fieldNames: FieldName[]) {
    const validationErrors = getCurrentValidationErrors();

    setErrors((current) => {
      const next = { ...current };

      for (const fieldName of fieldNames) {
        if (validationErrors[fieldName]) {
          next[fieldName] = validationErrors[fieldName];
        } else {
          delete next[fieldName];
        }
      }

      return next;
    });

    return fieldNames.every((fieldName) => !validationErrors[fieldName]);
  }

  function validateFieldOnBlur(
    event: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) {
    validateFields([event.currentTarget.name as FieldName]);
  }

  function focusFirstError(fieldErrors: ClientIntakeFieldErrors) {
    const firstField = orderedFieldNames.find(
      (fieldName) => fieldErrors[fieldName],
    );

    if (!firstField || !formRef.current) {
      return;
    }

    const target = formRef.current.querySelector<HTMLElement>(
      `[name="${firstField}"]`,
    );
    requestAnimationFrame(() => {
      target?.focus();
      target?.scrollIntoView({ block: "center", behavior: "smooth" });
    });
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");

    const formData = new FormData(event.currentTarget);
    formData.set("turnstileToken", turnstileToken);
    const fieldErrors = getCurrentValidationErrors();

    try {
      if (Object.keys(fieldErrors).length > 0) {
        setErrors(fieldErrors);
        setStatus("error");
        setMessage("Please fix the highlighted fields before sending.");
        focusFirstError(fieldErrors);
        return;
      }

      setStatus("submitting");
      setErrors({});

      const response = await fetch("/api/client-intake", {
        method: "POST",
        body: formData,
      });
      const data = (await response.json().catch(() => ({}))) as {
        message?: string;
        error?: string;
        errors?: ClientIntakeFieldErrors;
      };

      if (!response.ok) {
        const serverErrors = data.errors || {};
        setErrors(serverErrors);
        focusFirstError(serverErrors);
        throw new Error(data.error || failedMessage);
      }

      setStatus("sent");
      setMessage(data.message || sentMessage);
      formRef.current?.reset();
    } catch (error) {
      setStatus("error");
      setMessage(error instanceof Error ? error.message : failedMessage);
    } finally {
      if (turnstileWidgetId.current && window.turnstile) {
        window.turnstile.reset(turnstileWidgetId.current);
        setTurnstileToken("");
      }
    }
  }

  const disabled =
    status === "submitting" || Boolean(turnstileSiteKey && !turnstileToken);

  return (
    <form
      ref={formRef}
      className="grid min-w-0 gap-5"
      noValidate
      onSubmit={submit}
    >
      {message ? (
        <p
          aria-live="polite"
          className={`flex items-start gap-3 rounded-md px-4 py-3 text-sm font-bold leading-6 ${
            status === "error"
              ? "bg-[#fff0e8] text-[#9a3f18]"
              : "bg-[#e8f6f1] text-[#236047]"
          }`}
        >
          {status === "sent" ? (
            <CheckCircle2
              aria-hidden="true"
              className="mt-0.5 shrink-0"
              size={18}
            />
          ) : null}
          <span>{message}</span>
        </p>
      ) : null}

      <div className="grid gap-5 lg:grid-cols-2">
        <TextField
          error={errors.businessName}
          label="Business or organization"
          name="businessName"
          onBlur={validateFieldOnBlur}
          required
        />
        <TextField
          error={errors.contactName}
          label="Your name"
          name="contactName"
          onBlur={validateFieldOnBlur}
          required
        />
        <TextField
          error={errors.contactEmail}
          label="Email"
          name="contactEmail"
          onBlur={validateFieldOnBlur}
          required
          type="email"
        />
        <TextField
          label="Phone"
          name="phone"
          onBlur={validateFieldOnBlur}
          type="tel"
        />
      </div>

      <TextAreaField
        error={errors.need}
        label="What do you need built, or what is not working today?"
        maxLength={maxNeedLength}
        name="need"
        onBlur={validateFieldOnBlur}
        required
        rows={6}
      />
      <TextAreaField
        error={errors.toolsUsed}
        hint="Do not enter passwords, API keys or account logins."
        label="Tools or systems you use today"
        name="toolsUsed"
        onBlur={validateFieldOnBlur}
        rows={3}
      />
      <TextField
        error={errors.timeline}
        label="When do you need it?"
        name="timeline"
        onBlur={validateFieldOnBlur}
      />

      {turnstileSiteKey ? (
        <div className="grid min-h-[88px] gap-2 rounded-md border border-north-line bg-white px-4 py-3">
          <p className="text-xs font-bold uppercase text-north-muted">
            Verification
          </p>
          <div ref={turnstileRef} />
        </div>
      ) : null}

      <label className="flex items-start gap-3 rounded-md border border-north-line bg-white p-4 text-sm font-semibold leading-6 text-north-muted">
        <input
          className="mt-1 h-4 w-4 shrink-0 accent-north-teal"
          name="consent"
          onChange={() => validateFields(["consent"])}
          required
          type="checkbox"
        />
        <span>
          Northvalley can use this intake to prepare for our conversation and
          follow up about missing details.
          {errors.consent ? <FieldError message={errors.consent} /> : null}
        </span>
      </label>

      <button
        className="inline-flex min-h-13 items-center justify-center gap-2 rounded-md bg-north-ink px-6 py-4 text-base font-extrabold text-white shadow-[0_18px_34px_rgba(20,32,42,0.18)] transition hover:-translate-y-0.5 hover:bg-black disabled:cursor-not-allowed disabled:opacity-55"
        disabled={disabled}
        type="submit"
      >
        {status === "submitting" ? (
          <>
            <Loader2 aria-hidden="true" className="animate-spin" size={19} />
            Sending
          </>
        ) : (
          <>
            Send
            <Send aria-hidden="true" size={18} />
          </>
        )}
      </button>
    </form>
  );
}

function RequiredMarker() {
  return <span className="text-xs font-bold text-north-teal">Required</span>;
}

function TextField({
  error,
  label,
  name,
  onBlur,
  required = false,
  type = "text",
}: {
  error?: string;
  label: string;
  name: string;
  onBlur?: React.FocusEventHandler<HTMLInputElement>;
  required?: boolean;
  type?: string;
}) {
  const errorId = `${name}-error`;

  return (
    <label className="grid min-w-0 content-start gap-2 text-sm font-bold text-north-ink">
      <span className="flex items-center justify-between gap-3">
        {label}
        {required ? <RequiredMarker /> : null}
      </span>
      <input
        aria-describedby={error ? errorId : undefined}
        aria-invalid={Boolean(error)}
        className={`min-h-12 min-w-0 rounded-md border bg-white px-3 text-base font-medium outline-none focus:border-north-teal ${
          error ? "border-[#d8614c]" : "border-north-line"
        }`}
        name={name}
        onBlur={onBlur}
        required={required}
        type={type}
      />
      {error ? <FieldError id={errorId} message={error} /> : null}
    </label>
  );
}

function TextAreaField({
  error,
  hint,
  label,
  maxLength,
  name,
  onBlur,
  required = false,
  rows,
}: {
  error?: string;
  hint?: string;
  label: string;
  maxLength?: number;
  name: string;
  onBlur?: React.FocusEventHandler<HTMLTextAreaElement>;
  required?: boolean;
  rows: number;
}) {
  const errorId = `${name}-error`;

  return (
    <label className="grid min-w-0 gap-2 text-sm font-bold text-north-ink">
      <span className="flex items-center justify-between gap-3">
        {label}
        {required ? <RequiredMarker /> : null}
      </span>
      <textarea
        aria-describedby={error ? errorId : undefined}
        aria-invalid={Boolean(error)}
        className={`min-w-0 rounded-md border bg-white px-3 py-3 text-base font-medium leading-7 outline-none focus:border-north-teal ${
          error ? "border-[#d8614c]" : "border-north-line"
        }`}
        maxLength={maxLength}
        name={name}
        onBlur={onBlur}
        required={required}
        rows={rows}
      />
      {hint ? (
        <span className="text-xs font-semibold text-north-muted">{hint}</span>
      ) : null}
      {error ? <FieldError id={errorId} message={error} /> : null}
    </label>
  );
}

function FieldError({ id, message }: { id?: string; message: string }) {
  return (
    <span id={id} className="text-sm font-bold text-[#9a3f18]">
      {message}
    </span>
  );
}
