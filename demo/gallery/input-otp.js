import { InputOTP, InputOTPGroup, InputOTPSeparator, InputOTPSlot, REGEXP_ONLY_DIGITS, REGEXP_ONLY_DIGITS_AND_CHARS } from "../components/ui/input-otp.js";
import { Field, FieldDescription, FieldLabel } from "../components/ui/field.js";

const six = (props = {}) => [0, 1, 2, 3, 4, 5].map((i) => <InputOTPSlot index={i} {...props} />);

export default [
  { title: "Default", render: () => <InputOTP id="otp-demo" maxLength={6}>
    <InputOTPGroup><InputOTPSlot index={0} /><InputOTPSlot index={1} /><InputOTPSlot index={2} /></InputOTPGroup>
    <InputOTPSeparator />
    <InputOTPGroup><InputOTPSlot index={3} /><InputOTPSlot index={4} /><InputOTPSlot index={5} /></InputOTPGroup>
  </InputOTP> },
  { title: "Pattern (digits only) + onChange", render: () => <div class="flex flex-col items-center gap-2">
    <InputOTP id="otp-digits" maxLength={6} pattern={REGEXP_ONLY_DIGITS}
      onChange={(v) => { document.$("#otp-digits-text").textContent = v ? `You entered: ${v}` : "Enter your one-time password."; }}>
      <InputOTPGroup>{six()}</InputOTPGroup>
    </InputOTP>
    <div id="otp-digits-text" class="text-center text-sm">Enter your one-time password.</div>
  </div> },
  { title: "Separators / letters and digits", render: () => <InputOTP maxLength={6} pattern={REGEXP_ONLY_DIGITS_AND_CHARS} defaultValue="A1">
    <InputOTPGroup><InputOTPSlot index={0} /><InputOTPSlot index={1} /></InputOTPGroup>
    <InputOTPSeparator />
    <InputOTPGroup><InputOTPSlot index={2} /><InputOTPSlot index={3} /></InputOTPGroup>
    <InputOTPSeparator />
    <InputOTPGroup><InputOTPSlot index={4} /><InputOTPSlot index={5} /></InputOTPGroup>
  </InputOTP> },
  { title: "Field / invalid / disabled", render: () => <div class="flex flex-col gap-6">
    <Field class="w-fit">
      <FieldLabel>Verification code</FieldLabel>
      <InputOTP maxLength={6} defaultValue="000000"><InputOTPGroup>{six({ "aria-invalid": "true" })}</InputOTPGroup></InputOTP>
      <FieldDescription>Invalid code. Try again.</FieldDescription>
    </Field>
    <InputOTP maxLength={6} disabled defaultValue="123456"><InputOTPGroup>{six()}</InputOTPGroup></InputOTP>
  </div> },
];
