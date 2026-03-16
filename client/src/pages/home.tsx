import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import {
  Mail,
  Send,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Loader2,
  Copy,
  Check,
  Cookie,
  ShieldAlert,
} from "lucide-react";
import Layout from "@/components/layout";
import { apiRequest } from "@/lib/queryClient";
import { cn } from "@/lib/utils";

const schema = z.object({
  email: z
    .string()
    .min(1, "Vui lòng nhập email.")
    .email("Địa chỉ email không hợp lệ."),
});

type FormData = z.infer<typeof schema>;

type ResultState =
  | { type: "success"; message: string }
  | { type: "error"; message: string; noCookie?: boolean; blocked?: boolean }
  | null;

export default function Home() {
  const [result, setResult] = useState<ResultState>(null);
  const [copied, setCopied] = useState(false);

  const form = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { email: "" },
  });

  const mutation = useMutation({
    mutationFn: async (data: FormData) => {
      const res = await apiRequest("POST", "/api/send-otp", { email: data.email });
      return res.json();
    },
    onSuccess: (data) => {
      if (data.success) {
        setResult({ type: "success", message: data.message });
      } else {
        setResult({ type: "error", message: data.message || data.error });
      }
    },
    onError: async (err: any) => {
      let msg = "Lỗi không xác định.";
      let noCookie = false;
      let blocked = false;
      try {
        const raw = err.message || "";
        const jsonPart = raw.includes(": ") ? raw.substring(raw.indexOf(": ") + 2) : raw;
        const json = JSON.parse(jsonPart);
        msg = json.message || json.error || msg;
        if (json.error === "no_cookie") noCookie = true;
        if (json.error === "cookie_blocked") blocked = true;
      } catch {
        msg = err.message || msg;
      }
      setResult({ type: "error", message: msg, noCookie, blocked });
    },
  });

  const onSubmit = (data: FormData) => {
    setResult(null);
    mutation.mutate(data);
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <Layout>
      <div className="space-y-5">
        <div className="text-center space-y-1.5 pb-2">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-primary/10 border border-primary/20 mb-3 glow-primary">
            <Mail className="w-7 h-7 text-primary" />
          </div>
          <h2 className="text-xl font-bold text-foreground">Gửi Mã Xác Nhận</h2>
          <p className="text-sm text-muted-foreground">
            Nhập email để nhận mã OTP từ Garena
          </p>
        </div>

        <div className="bg-card border border-card-border rounded-xl p-5 shadow-md space-y-4">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-medium text-foreground flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5 text-muted-foreground" />
                      Email cần lấy mã
                    </FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Input
                          {...field}
                          type="email"
                          placeholder="example@gmail.com"
                          data-testid="input-email"
                          className="bg-background border-input text-foreground placeholder:text-muted-foreground focus-visible:ring-primary pr-10"
                          disabled={mutation.isPending}
                        />
                        <Mail className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      </div>
                    </FormControl>
                    <FormMessage className="text-destructive text-xs" />
                  </FormItem>
                )}
              />

              <Button
                type="submit"
                data-testid="button-send-otp"
                disabled={mutation.isPending}
                className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold py-2.5 rounded-lg shadow-md transition-all duration-200 glow-primary hover-elevate"
              >
                {mutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Đang gửi...
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4 mr-2" />
                    Gửi Mã Ngay
                  </>
                )}
              </Button>
            </form>
          </Form>
        </div>

        {result && (
          <div
            data-testid="result-box"
            className={cn(
              "rounded-xl border p-4 space-y-2 animate-in fade-in slide-in-from-bottom-2 duration-300",
              result.type === "success"
                ? "bg-emerald-500/5 border-emerald-500/30 glow-success"
                : "bg-destructive/5 border-destructive/30 glow-destructive"
            )}
          >
            <div className="flex items-start gap-3">
              {result.type === "success" ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
              ) : result.noCookie || result.blocked ? (
                <ShieldAlert className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
              ) : (
                <XCircle className="w-5 h-5 text-destructive flex-shrink-0 mt-0.5" />
              )}
              <div className="flex-1 min-w-0 space-y-1">
                <p
                  className={cn(
                    "text-sm font-semibold",
                    result.type === "success"
                      ? "text-emerald-400"
                      : result.noCookie || result.blocked
                      ? "text-amber-400"
                      : "text-destructive"
                  )}
                >
                  {result.type === "success" ? "Thành Công!" : "Có Lỗi Xảy Ra"}
                </p>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {result.message}
                </p>
              </div>

              {result.type === "success" && (
                <button
                  onClick={() => handleCopy(form.getValues("email"))}
                  data-testid="button-copy-email"
                  className="flex-shrink-0 p-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
                  title="Sao chép email"
                >
                  {copied ? (
                    <Check className="w-4 h-4 text-emerald-400" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </button>
              )}
            </div>

            {(result.noCookie || result.blocked) && (
              <div className="pt-1 pl-8">
                <Link href="/cookie">
                  <button
                    data-testid="link-go-to-cookie"
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:text-primary/80 transition-colors"
                  >
                    <Cookie className="w-3.5 h-3.5" />
                    Đi tới trang Cài Cookie
                  </button>
                </Link>
              </div>
            )}
          </div>
        )}

        <div className="bg-card/50 border border-card-border rounded-xl p-4">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="text-xs font-medium text-foreground">Lưu ý quan trọng</p>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Tool cần có <span className="text-primary font-medium">Cookie Datadome</span> hợp lệ để hoạt động.
                Nếu gặp lỗi, hãy sang tab <span className="text-primary font-medium">Cài Cookie</span> để cập nhật.
              </p>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
