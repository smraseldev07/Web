"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight, Camera, Check, Eye, EyeOff, Lock, Mail, ShoppingBag, Store, Trash2, User,
} from "lucide-react";
import { authClient, describeAuthNetworkError } from "@/lib/auth-client";
import { apiFetch, ApiError, dashboardPathForRole, fetchMe } from "@/lib/api";
import { GoogleButton } from "@/components/google-button";
import { useToast } from "@/components/toaster";

const inputClass =
  "h-11 w-full rounded-xl border border-border bg-card pl-10 pr-3 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-emerald-600 focus:ring-3 focus:ring-emerald-600/20";

const MIN_PASSWORD_LENGTH = 6;
const MAX_IMAGE_MB = 5;

export default function SignupPage() {
  const router = useRouter();
  const toast = useToast();
  const fileRef = React.useRef<HTMLInputElement>(null);

  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [role, setRole] = React.useState<"user" | "seller">("user");
  const [showPassword, setShowPassword] = React.useState(false);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [submitError, setSubmitError] = React.useState("");

  const [imageFile, setImageFile] = React.useState<File | null>(null);
  const [imagePreview, setImagePreview] = React.useState("");
  const [uploadState, setUploadState] = React.useState<"idle" | "uploading" | "error">("idle");

  function handleImageChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    setSubmitError("");
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp", "image/gif"].includes(file.type)) {
      setSubmitError("Profile image must be a JPG, PNG, WebP or GIF.");
      return;
    }
    if (file.size > MAX_IMAGE_MB * 1024 * 1024) {
      setSubmitError(`Profile image must be ${MAX_IMAGE_MB} MB or smaller.`);
      return;
    }
    if (imagePreview) URL.revokeObjectURL(imagePreview);
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
    setUploadState("idle");
  }

  function removeImage() {
    if (imagePreview) URL.revokeObjectURL(imagePreview);
    setImageFile(null);
    setImagePreview("");
    setUploadState("idle");
    if (fileRef.current) fileRef.current.value = "";
  }

  async function uploadProfileImage(): Promise<string | undefined> {
    if (!imageFile) return undefined;
    setUploadState("uploading");
    const form = new FormData();
    form.append("image", imageFile);
    try {
      const data = await apiFetch<{ url: string }>("/api/upload/profile-image", { auth: false, formData: form });
      setUploadState("idle");
      return data.url;
    } catch (e) {
      setUploadState("error");
      throw e instanceof ApiError ? e : new Error("Image upload failed.");
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitError("");
    if (password.length < MIN_PASSWORD_LENGTH) return setSubmitError(`Password must be at least ${MIN_PASSWORD_LENGTH} characters.`);
    if (!/[A-Z]/.test(password)) return setSubmitError("Password needs at least one uppercase letter.");
    if (!/[a-z]/.test(password)) return setSubmitError("Password needs at least one lowercase letter.");

    setIsSubmitting(true);
    try {
      const imageUrl = await uploadProfileImage();
      const { error } = await (
        authClient.signUp.email as unknown as (
          input: Record<string, unknown>
        ) => Promise<{ error: { message?: string } | null }>
      )({
        email: email.trim(),
        password,
        name: name.trim(),
        image: imageUrl,
        role, // "user" (buyer, active now) or "seller" (pending admin approval)
      });
      if (error) {
        setSubmitError(error.message ?? "Could not create the account. Try again.");
        return;
      }
      toast(
        role === "seller"
          ? "Account created as a pending seller. An admin must approve you before you can list products."
          : "Account created. Welcome to Bechedaw.com!"
      );
      const me = await fetchMe();
      router.push(dashboardPathForRole(me?.role || role));
      router.refresh();
    } catch (e) {
      setSubmitError(
        describeAuthNetworkError(e) ??
          (e instanceof Error ? e.message : "Something went wrong. Try again.")
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-[calc(100vh-57px)] items-center justify-center bg-muted px-4 py-12">
      <main className="w-full max-w-md rounded-3xl border border-border bg-card px-7 py-9 shadow-sm sm:px-9">
        <div className="flex justify-center">
          <div className="flex size-14 items-center justify-center rounded-2xl bg-emerald-700 shadow-sm ring-4 ring-emerald-700/15">
            <Store className="size-7 text-white" />
          </div>
        </div>
        <h1 className="mt-4 text-center font-display text-3xl font-extrabold tracking-tight text-foreground">Create Account</h1>
        <p className="mt-2 text-center text-sm text-emerald-800/80 dark:text-emerald-300/80">
          Buy pre-loved goods, or sell yours to the community
        </p>

        <div className="mt-7">
          <GoogleButton onError={setSubmitError} />
          <p className="mt-2 text-center text-[11px] text-muted-foreground">Google sign-up creates a buyer account.</p>
        </div>
        <div className="my-5 flex items-center gap-3 text-xs text-muted-foreground">
          <span className="h-px flex-1 bg-border" />
          or with email
          <span className="h-px flex-1 bg-border" />
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <div className="grid grid-cols-2 gap-3" role="radiogroup" aria-label="Account type">
            <RoleOption checked={role === "user"} onClick={() => setRole("user")} icon={<ShoppingBag className="size-5" />} title="Buy" text="Buyer account — active immediately" />
            <RoleOption checked={role === "seller"} onClick={() => setRole("seller")} icon={<Store className="size-5" />} title="Sell" text="Seller — pending admin approval" />
          </div>

          <Field label="Full Name" htmlFor="name" icon={<User className="size-4" />}>
            <input id="name" required placeholder="Tanvir Ahmed" value={name} onChange={(e) => setName(e.target.value)} className={inputClass} />
          </Field>
          <Field label="Email Address" htmlFor="email" icon={<Mail className="size-4" />}>
            <input id="email" type="email" required placeholder="name@example.com" value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass} />
          </Field>

          <div className="flex flex-col gap-1.5">
            <span className="text-sm font-medium text-foreground">Profile Photo <span className="font-normal text-muted-foreground">(optional)</span></span>
            <input ref={fileRef} id="profileImage" type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={handleImageChange} className="sr-only" />
            {imagePreview ? (
              <div className="flex items-center gap-3 rounded-xl border border-border bg-muted/50 p-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={imagePreview} alt="Profile preview" className="size-14 rounded-full object-cover ring-2 ring-emerald-700/20" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-foreground">{imageFile?.name}</p>
                  <p className="text-xs text-muted-foreground">{uploadState === "uploading" ? "Uploading…" : "Will upload when you create your account"}</p>
                </div>
                <button type="button" onClick={() => fileRef.current?.click()} className="rounded-lg border border-border bg-card px-3 py-1.5 text-xs font-bold text-foreground hover:border-emerald-700">Change</button>
                <button type="button" onClick={removeImage} aria-label="Remove image" className="rounded-lg border border-border bg-card p-2 text-emerald-700 hover:border-emerald-700 dark:text-emerald-400">
                  <Trash2 className="size-4" />
                </button>
              </div>
            ) : (
              <button type="button" onClick={() => fileRef.current?.click()} className="flex items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-muted/40 px-4 py-4 text-sm font-medium text-muted-foreground transition hover:border-emerald-700 hover:text-emerald-800 dark:hover:text-emerald-300">
                <Camera className="size-4" /> Upload a photo (max {MAX_IMAGE_MB} MB)
              </button>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="password" className="text-sm font-medium text-foreground">Password</label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <input id="password" type={showPassword ? "text" : "password"} required placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} className={`${inputClass} pr-10`} />
              <button type="button" aria-label={showPassword ? "Hide password" : "Show password"} onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
            </div>
            <ul className="mt-1 flex flex-col gap-1">
              <PasswordRule text={`Minimum ${MIN_PASSWORD_LENGTH} characters length`} valid={password.length >= MIN_PASSWORD_LENGTH} />
              <PasswordRule text="At least one uppercase letter (A-Z)" valid={/[A-Z]/.test(password)} />
              <PasswordRule text="At least one lowercase letter (a-z)" valid={/[a-z]/.test(password)} />
            </ul>
            {role === "seller" ? (
              <p className="mt-1 rounded-lg bg-amber-600/10 px-3 py-2 text-xs text-amber-900 dark:text-amber-200">
                Seller accounts start as <strong>pending</strong>. You can log in and browse immediately, but listing products unlocks after admin approval.
              </p>
            ) : null}
          </div>

          {submitError ? (
            <p role="alert" className="rounded-lg bg-red-600/10 px-3 py-2 text-xs font-medium text-red-800 dark:text-red-300">{submitError}</p>
          ) : null}

          <button type="submit" disabled={isSubmitting} className="group flex h-11 items-center justify-center gap-2 rounded-xl bg-emerald-700 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-800 disabled:opacity-50">
            {isSubmitting ? (uploadState === "uploading" ? "Uploading photo…" : "Creating account…") : "Register"}
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
          </button>

          <p className="text-center text-xs text-muted-foreground">
            Already have an account?{" "}
            <Link href="/login" className="font-bold text-emerald-800 hover:text-emerald-900 dark:text-emerald-400">Login here</Link>
          </p>
        </form>
      </main>
    </div>
  );
}

function Field({ label, htmlFor, icon, children }: { label: string; htmlFor: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={htmlFor} className="text-sm font-medium text-foreground">{label}</label>
      <div className="relative">
        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground [&>svg]:size-4">{icon}</span>
        {children}
      </div>
    </div>
  );
}

function RoleOption({ checked, onClick, icon, title, text }: { checked: boolean; onClick: () => void; icon: React.ReactNode; title: string; text: string }) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={checked}
      onClick={onClick}
      className={`flex flex-col items-start gap-1.5 rounded-2xl border p-3.5 text-left transition ${
        checked ? "border-emerald-600 bg-emerald-700/5 ring-2 ring-emerald-700/20 dark:border-emerald-400" : "border-border bg-card hover:border-emerald-600/40"
      }`}
    >
      <span className={checked ? "text-emerald-700 dark:text-emerald-400" : "text-muted-foreground"}>{icon}</span>
      <span className="font-display text-base font-bold text-foreground">{title}</span>
      <span className="text-xs text-muted-foreground">{text}</span>
    </button>
  );
}

function PasswordRule({ text, valid }: { text: string; valid: boolean }) {
  return (
    <li className="flex items-center gap-1.5 text-xs">
      <Check className={`size-3.5 ${valid ? "text-emerald-700 dark:text-emerald-400" : "text-muted-foreground"}`} />
      <span className={valid ? "text-emerald-900 dark:text-emerald-200" : "text-muted-foreground"}>{text}</span>
    </li>
  );
}
