"use client";

import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTransition, useState } from "react";
import { useRouter } from "next/navigation";

import { useT } from "@/hooks/i18n/useT";
import { loginSchema, type LoginInput } from "@/lib/auth/schemas";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { signInWithPassword } from "@/app/actions/auth/signInWithPassword";

export function LoginForm({ next, phoneEnabled }: { next?: string; phoneEnabled?: boolean }) {
  const t = useT();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    control,
    setValue,
    clearErrors,
    handleSubmit,
    formState: { errors, isReady },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { method: "email", email: "", password: "" },
  });

  const method = useWatch({ control, name: "method" }) ?? "email";
  const methods = { email: "邮箱", username: "用户名", phone: "手机号" } as const;
  const onSubmit = (values: LoginInput) => {
    setServerError(null);
    startTransition(async () => {
      // Server Action redirects on success — no return value reaches here.
      // On failure, an error discriminator is returned and rendered inline.
      const res = await signInWithPassword(values, next);
      if (!res) {
        // Should be unreachable (redirect throws), but guard anyway.
        router.replace(next || "/app");
        return;
      }
      if (res.error === "mfa_required") {
        const params = new URLSearchParams();
        if (next) params.set("next", next);
        if (res.challengeId) params.set("factor", res.challengeId);
        router.replace(`/login/mfa${params.toString() ? `?${params}` : ""}`);
        return;
      }
      if (res.error === "invalid_credentials") {
        setServerError("账号或密码不正确，请检查登录方式和绑定信息。");
      } else if (res.error === "rate_limited") {
        setServerError(t("Muitas tentativas. Aguarde alguns minutos."));
      } else if (res.error === "validation_error") {
        setServerError(t("Dados inválidos. Confira os campos."));
      } else {
        setServerError(t("Erro inesperado. Tente novamente."));
      }
    });
  };

  return (
    <form method="post" onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <div className="login-methods" role="group" aria-label="登录方式">
        {(Object.keys(methods) as (keyof typeof methods)[]).map((key) => (
          <button
            type="button"
            key={key}
            disabled={!isReady || isPending}
            aria-pressed={method === key}
            onClick={() => {
              if (key === method) return;
              setValue("method", key);
              setValue("email", "");
              clearErrors("email");
              setServerError(null);
            }}
          >
            {methods[key]}
          </button>
        ))}
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="email">{methods[method]}</Label>
        <Input
          id="email"
          type={method === "email" ? "email" : method === "phone" ? "tel" : "text"}
          autoComplete={method === "phone" ? "tel" : method === "email" ? "email" : "username"}
          placeholder={
            method === "phone"
              ? "手机号或 +国家区号 手机号"
              : method === "username"
                ? "邮箱 @ 前的部分"
                : "name@example.com"
          }
          autoCapitalize="none"
          spellCheck={false}
          aria-describedby={method === "email" ? undefined : "login-hint"}
          autoFocus
          aria-invalid={errors.email ? true : undefined}
          {...register("email")}
        />
        {method !== "email" && (
          <p id="login-hint" className="text-xs text-muted-foreground">
            {method === "username"
              ? "用户名取自已验证邮箱的 @ 前部分。重名时请用完整邮箱。"
              : phoneEnabled === false
                ? "当前站点尚未启用手机认证，请使用邮箱或用户名登录。"
                : "使用已绑定并验证的手机号和账号密码。中国大陆号码可省略 +86。"}
          </p>
        )}
        {errors.email && (
          <p className="text-xs text-destructive">{t(errors.email.message ?? "")}</p>
        )}
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="password">{t("Senha")}</Label>
        <Input
          id="password"
          type="password"
          autoComplete="current-password"
          aria-invalid={errors.password ? true : undefined}
          {...register("password")}
        />
        {errors.password && (
          <p className="text-xs text-destructive">{t(errors.password.message ?? "")}</p>
        )}
      </div>
      {serverError && (
        <div
          className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
          role="alert"
        >
          {serverError}
        </div>
      )}
      <Button
        type="submit"
        className="w-full"
        disabled={!isReady || isPending || (method === "phone" && phoneEnabled === false)}
      >
        {!isReady ? "正在加载登录表单…" : isPending ? t("Entrando...") : t("Entrar")}
      </Button>
      <noscript>请启用 JavaScript 后刷新页面再登录。</noscript>
    </form>
  );
}
