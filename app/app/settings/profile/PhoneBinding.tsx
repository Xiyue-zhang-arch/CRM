"use client";
import { useState, useTransition } from "react";
import { bindPhone } from "@/app/actions/auth/bindPhone";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
const messages = {
  forbidden: "请先完成身份验证，或使用本人账号操作。",
  invalid: "请检查手机号或验证码。",
  limited: "请求过于频繁，请稍后重试。",
  bound: "账号已绑定验证过的手机号。",
  failed: "验证码无效或已过期，请重新获取。",
  verified: "绑定成功，可以使用手机号和原密码登录。",
  unavailable: "无法发送验证码，请核对号码并确认已启用短信服务。",
  sent: "请输入收到的短信验证码。",
};
export function PhoneBinding({ username, enabled }: { username: string; enabled?: boolean }) {
  const [phone, setPhone] = useState(""),
    [code, setCode] = useState("");
  const [sent, setSent] = useState(false);
  const [notice, setNotice] = useState<keyof typeof messages>();
  const [busy, start] = useTransition();
  return (
    <Card className="max-w-xl space-y-3 p-6">
      <h2 className="text-lg font-semibold">登录方式</h2>
      <p className="text-sm text-muted-foreground">
        用户名为 {username || "邮箱前缀"}
        ，如有重名请使用完整邮箱。绑定手机号后也可以用手机号和密码登录。
      </p>
      {enabled === false && (
        <p className="text-sm text-muted-foreground">
          管理员启用手机认证和短信服务后，可在此绑定手机号。
        </p>
      )}
      {enabled !== false && notice !== "verified" && notice !== "bound" && (
        <form
          className="flex flex-wrap gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            start(async () => {
              try {
                const result = await bindPhone(sent ? { phone, code } : { phone });
                setNotice(result);
                if (result === "sent") setSent(true);
              } catch {
                setNotice("unavailable");
              }
            });
          }}
        >
          <Input
            className="min-w-36 flex-1"
            type="tel"
            required
            autoComplete="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            disabled={busy || sent}
            placeholder="手机号，国际号码含区号"
            aria-label="绑定手机号"
          />
          {sent && (
            <Input
              className="w-32"
              required
              autoComplete="one-time-code"
              inputMode="numeric"
              maxLength={10}
              aria-label="短信验证码"
              placeholder="验证码"
              value={code}
              onChange={(e) => setCode(e.target.value)}
            />
          )}
          <Button type="submit" disabled={busy}>
            {busy ? "处理中…" : sent ? "验证并绑定" : "获取验证码"}
          </Button>
          {sent && (
            <Button
              type="button"
              variant="outline"
              disabled={busy}
              onClick={() => {
                setCode("");
                setSent(false);
                setNotice(undefined);
              }}
            >
              重新填写
            </Button>
          )}
        </form>
      )}
      {notice && (
        <p role="status" className="text-sm">
          {messages[notice]}
        </p>
      )}
    </Card>
  );
}
