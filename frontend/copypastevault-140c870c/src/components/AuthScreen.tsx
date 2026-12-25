import { useState, type FormEvent } from "react";
import { Lock, Mail, User, Vault, Sparkles, Eye, EyeOff } from "lucide-react";
import { useAuth } from "@/lib/app-state";
import { api } from "@/config/apiConfig";
import { ArrowLeft } from "lucide-react";

type Mode = "signin" | "signup";

export function AuthScreen() {
  const { login } = useAuth();
  const [mode, setMode] = useState<Mode>("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState("");
  const [loginMethod, setLoginMethod] = useState<"password" | "otp">("password");

const [otpSent, setOtpSent] = useState(false);

const [otp, setOtp] = useState("");

const [otpLoading, setOtpLoading] = useState(false);
  function validate() {
    const e: Record<string, string> = {};

if (mode === "signup" && name.trim().length < 2)
    e.name = "Enter your name";

if (!/^\S+@\S+\.\S+$/.test(email))
    e.email = "Enter a valid email";

if (
    (mode === "signup" || loginMethod === "password") &&
    password.length < 6
) {
    e.password = "Min 6 characters";
}

setErrors(e);

return Object.keys(e).length === 0;
  }

  async function handleSendOtp() {
 if (!/^\S+@\S+\.\S+$/.test(email)) {
    setServerError("Enter a valid email.");
    return;
}

  try {
    setOtpLoading(true);
    setServerError("");

    await api.requestOtp({
      email,
    });

    setOtpSent(true);
  } catch (err) {
    if (err instanceof Error) {
      setServerError(err.message);
    } else {
      setServerError("Failed to send OTP");
    }
  } finally {
    setOtpLoading(false);
  }
}

async function handleVerifyOtp() {
  try {
    setOtpLoading(true);
    setServerError("");

    const res = await api.verifyOtp({
      email,
      otp,
    });

    login({
      userId: res.userId,
      token: res.token,
      email,
      name: email.split("@")[0],
    });

    await api.registerDevice({
      deviceName: `${navigator.platform} - Chrome`,
    });

  } catch (err) {
    if (err instanceof Error) {
      setServerError(err.message);
    } else {
      setServerError("OTP verification failed");
    }
  } finally {
    setOtpLoading(false);
  }
}


  async function handleSubmit(ev: FormEvent) {
  ev.preventDefault();

  if (!validate()) return;

  setLoading(true);
  setServerError("");

  

  try {

    if (mode === "signup") {
      await api.registerUser({ name, email, password });
    }

    const res = await api.login({
      email,
      password,
    });

    login({
      userId: res.userId,
      token: res.token,
      email,
      name: name || email.split("@")[0],
    });
   console.log("LOGIN SUCCESS");

await api.registerDevice({
  deviceName: `${navigator.platform} - Chrome`,
});

console.log("DEVICE REGISTERED");

  } catch (err) {

    if (err instanceof Error) {
      setServerError(err.message);
    } else {
      setServerError("Something went wrong");
    }

  } finally {
    setLoading(false);
  }
}
  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-10 bg-background relative overflow-hidden">
      <div
        aria-hidden
        className="pointer-events-none absolute -top-40 -right-40 h-[480px] w-[480px] rounded-full blur-3xl opacity-30"
        style={{ background: "radial-gradient(circle, var(--color-brand), transparent 70%)" }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-40 -left-40 h-[480px] w-[480px] rounded-full blur-3xl opacity-30"
        style={{ background: "radial-gradient(circle, var(--color-primary), transparent 70%)" }}
      />

      <div className="w-full max-w-md relative">
        <div className="flex items-center gap-2 justify-center mb-8">
          <div className="size-10 rounded-xl flex items-center justify-center bg-primary text-primary-foreground shadow-lg">
            <Vault className="size-5" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight">CopyPasteVault</h1>
        </div>

        <div className="glass-card rounded-2xl p-6 shadow-2xl">
          <div className="flex p-1 bg-muted rounded-lg mb-6">
            {(["signin", "signup"] as Mode[]).map((m) => (
              <button
                key={m}
                onClick={() => {
                  setMode(m);
                  setErrors({});
                }}
                className={`flex-1 text-sm font-medium py-2 rounded-md transition-all ${
                  mode === m
                    ? "bg-card text-foreground shadow"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {m === "signin" ? "Sign In" : "Create Account"}
              </button>
            ))}
          </div>

          <div className="mb-6">
            <h2 className="text-xl font-semibold">
              {mode === "signin" ? "Welcome back" : "Create your vault"}
            </h2>
            <p className="text-sm text-muted-foreground mt-1 flex items-center gap-1">
              <Sparkles className="size-3.5" />
              {mode === "signin"
                ? "Sign in to access your snippets"
                : "A secure home for your clips & code"}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            {mode === "signup" && (
              <Field
                icon={<User className="size-4" />}
                label="Name"
                value={name}
                onChange={setName}
                placeholder="Jane Doe"
                error={errors.name}
              />
            )}
            <Field
              icon={<Mail className="size-4" />}
              label="Email"
              type="email"
              value={email}
              onChange={setEmail}
              placeholder="you@example.com"
              error={errors.email}
            />
            {(mode === "signup" ||
  (mode === "signin" && loginMethod === "password")) && (
  <Field
    icon={<Lock className="size-4" />}
    label="Password"
    type={showPw ? "text" : "password"}
    value={password}
    onChange={setPassword}
    placeholder="••••••••"
    error={errors.password}
    trailing={
      <button
        type="button"
        onClick={() => setShowPw((s) => !s)}
        className="text-muted-foreground hover:text-foreground"
      >
        {showPw ? (
          <EyeOff className="size-4" />
        ) : (
          <Eye className="size-4" />
        )}
      </button>
    }
  />
)}
{mode === "signin" && loginMethod === "otp" && otpSent && (
  <Field
    icon={<Lock className="size-4" />}
    label="OTP"
    value={otp}
    onChange={setOtp}
    placeholder="Enter 6-digit OTP"
  />
)}
{mode === "signin" && (
  <div className="text-center text-sm">

    {loginMethod === "password" ? (
      <button
        type="button"
        onClick={() => {
          setLoginMethod("otp");
setPassword("");
setOtp("");
setOtpSent(false);
setServerError("");
        }}
        className="text-primary hover:underline"
      >
        Login using Email OTP
      </button>
    ) : (
      <button
    type="button"
    onClick={() => {
        setLoginMethod("password");
        setOtp("");
        setOtpSent(false);
        setServerError("");
    }}
    className="flex items-center justify-center gap-1 text-primary hover:underline mx-auto"
>
    <ArrowLeft className="size-4" />
    Back to Password Login
</button>
    )}

  </div>
)}
            {serverError && (
  <div className="rounded-md border border-red-500 bg-red-50 px-3 py-2 text-sm text-red-600">
    {serverError}
  </div>
)}
            {mode === "signin" && loginMethod === "otp" ? (

  !otpSent ? (

    <button
      type="button"
      onClick={handleSendOtp}
      disabled={otpLoading}
      className="btn-primary w-full py-2.5 rounded-lg"
    >
      {otpLoading ? "Sending OTP..." : "Send OTP"}
    </button>

  ) : (

    <button
      type="button"
      onClick={handleVerifyOtp}
      disabled={otpLoading}
      className="btn-primary w-full py-2.5 rounded-lg"
    >
      {otpLoading ? "Verifying..." : "Verify & Login"}
    </button>

  )

) : (

  <button
    type="submit"
    disabled={loading}
    className="btn-primary w-full py-2.5 rounded-lg"
  >
    {loading
      ? "Please wait..."
      : mode === "signin"
      ? "Sign In"
      : "Create Account"}
  </button>

)}
          </form>
        </div>
      </div>
    </div>
  );
}

interface FieldProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  type?: string;
  error?: string;
  trailing?: React.ReactNode;
}

function Field({ icon, label, value, onChange, placeholder, type = "text", error, trailing }: FieldProps) {
  return (
    <div>
      <label className="text-xs font-medium text-muted-foreground">{label}</label>
      <div
        className={`mt-1 flex items-center gap-2 rounded-lg border bg-input/40 px-3 py-2 transition focus-within:ring-2 focus-within:ring-ring ${
          error ? "border-destructive" : "border-border"
        }`}
      >
        <span className="text-muted-foreground">{icon}</span>
        <input
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="flex-1 bg-transparent outline-none text-sm placeholder:text-muted-foreground"
        />
        {trailing}
      </div>
      {error && <p className="text-xs text-destructive mt-1">{error}</p>}
    </div>
  );
}
