'use client';

import { forwardRef, useImperativeHandle, useRef } from 'react';
import ReCAPTCHA from 'react-google-recaptcha';

export interface RecaptchaHandle {
  getToken: () => string | null;
  reset: () => void;
}

interface Props {
  theme?: 'dark' | 'light';
  onVerify?: (token: string) => void;
  onExpire?: () => void;
}

const RecaptchaWidget = forwardRef<RecaptchaHandle, Props>(
  ({ theme = 'dark', onVerify, onExpire }, ref) => {
    const captchaRef = useRef<ReCAPTCHA>(null);

    useImperativeHandle(ref, () => ({
      getToken: () => captchaRef.current?.getValue() ?? null,
      reset:    () => captchaRef.current?.reset(),
    }));

    const siteKey =
      process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY ||
      '6LeIxAcTAAAAAJcZVRqyHh71UMIEGNQ_MXjiZKhI';

    return (
      <div className="flex justify-center">
        <ReCAPTCHA
          ref={captchaRef}
          sitekey={siteKey}
          theme={theme}
          size="normal"
          onChange={token => token && onVerify?.(token)}
          onExpired={onExpire}
        />
      </div>
    );
  }
);

RecaptchaWidget.displayName = 'RecaptchaWidget';
export default RecaptchaWidget;

/** Verify a reCAPTCHA token with the server */
export async function verifyRecaptcha(token: string | null): Promise<boolean> {
  if (!token) return false;
  try {
    const res = await fetch('/api/recaptcha/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token }),
    });
    const data = await res.json() as { success: boolean };
    return data.success === true;
  } catch {
    return false;
  }
}
