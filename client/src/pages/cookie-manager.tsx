import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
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
import {
  Cookie,
  Clock,
  ShieldCheck,
  ShieldX,
  ExternalLink,
  Save,
  RefreshCw,
  Loader2,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Info,
  Link as LinkIcon,
} from "lucide-react";
import Layout from "@/components/layout";
import { apiRequest } from "@/lib/queryClient";
import { cn } from "@/lib/utils";

const cookieSchema = z.object({
  cookie: z.string().min(1, "Vui lòng nhập cookie."),
});

type CookieFormData = z.infer<typeof cookieSchema>;

type ResultState =
  | { type: "success"; message: string }
  | { type: "error"; message: string }
  | { type: "captcha"; message: string; captchaUrl: string }
  | { type: "info"; message: string }
  | null;

interface CookieStatus {
  hasValidCookie: boolean;
  timeLeft: number;
  hoursLeft: number;
}

function formatTimeLeft(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  if (h > 0) return `${h}h ${m}m`;
  return `${m} phút`;
}

export default function CookieManager() {
  const [result, setResult] = useState<ResultState>(null);
  const queryClientInstance = useQueryClient();

  const form = useForm<CookieFormData>({
    resolver: zodResolver(cookieSchema),
    defaultValues: { cookie: "" },
  });

  const { data: status, isLoading: statusLoading } = useQuery<CookieStatus>({
    queryKey: ["/api/cookie-status"],
    refetchInterval: 30000,
  });

  const captchaMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/get-captcha-link", {});
      return res.json();
    },
    onSuccess: (data) => {
      if (data.captchaUrl) {
        setResult({
          type: "captcha",
          message: data.message,
          captchaUrl: data.captchaUrl,
        });
      } else {
        setResult({ type: "info", message: data.message });
      }
    },
    onError: async (err: any) => {
      let msg = "Lỗi khi lấy link captcha.";
      try {
        const raw = err.message || "";
        const jsonPart = raw.includes(": ") ? raw.substring(raw.indexOf(": ") + 2) : raw;
        const json = JSON.parse(jsonPart);
        msg = json.error || json.message || msg;
      } catch {
        msg = err.message || msg;
      }
      setResult({ type: "error", message: msg });
    },
  });

  const saveMutation = useMutation({
    mutationFn: async (data: CookieFormData) => {
      const res = await apiRequest("POST", "/api/save-cookie", { cookie: data.cookie });
      return res.json();
    },
    onSuccess: (data) => {
      setResult({ type: "success", message: data.message });
      form.reset();
      queryClientInstance.invalidateQueries({ queryKey: ["/api/cookie-status"] });
    },
    onError: async (err: any) => {
      let msg = "Lỗi khi lưu cookie.";
      try {
        const raw = err.message || "";
        const jsonPart = raw.includes(": ") ? raw.substring(raw.indexOf(": ") + 2) : raw;
        const json = JSON.parse(jsonPart);
        msg = json.error || json.message || msg;
      } catch {
        msg = err.message || msg;
      }
      setResult({ type: "error", message: msg });
    },
  });

  const onSave = (data: CookieFormData) => {
    setResult(null);
    saveMutation.mutate(data);
  };

  const timerPercent = status
    ? Math.round((status.timeLeft / (24 * 3600)) * 100)
    : 0;

  return (
    <Layout>
      <div className="space-y-5">
        <div className="text-center space-y-1.5 pb-2">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-accent/10 border border-accent/20 mb-3 glow-accent">
            <Cookie className="w-7 h-7 text-accent" />
          </div>
          <h2 className="text-xl font-bold text-foreground">Quản Lý Cookie</h2>
          <p className="text-sm text-muted-foreground">
            Cập nhật Cookie Datadome để xác thực với Garena
          </p>
        </div>

        <div className="bg-card border border-card-border rounded-xl p-4 shadow-md">
          <div className="flex items-center gap-2 mb-3">
            <Clock className="w-4 h-4 text-muted-foreground" />
            <span className="text-sm font-medium text-foreground">Trạng thái Cookie</span>
          </div>

          {statusLoading ? (
            <div className="flex items-center gap-2 text-muted-foreground py-2">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span className="text-sm">Đang kiểm tra...</span>
            </div>
          ) : status ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {status.hasValidCookie ? (
                    <ShieldCheck className="w-5 h-5 text-emerald-400" />
                  ) : (
                    <ShieldX className="w-5 h-5 text-destructive" />
                  )}
                  <span
                    data-testid="status-cookie"
                    className={cn(
                      "text-sm font-semibold",
                      status.hasValidCookie ? "text-emerald-400" : "text-destructive"
                    )}
                  >
                    {status.hasValidCookie ? "Cookie hợp lệ" : "Chưa có Cookie"}
                  </span>
                </div>
                {status.hasValidCookie && (
                  <span
                    data-testid="text-time-left"
                    className="text-xs text-muted-foreground bg-secondary px-2 py-1 rounded-md"
                  >
                    Còn {formatTimeLeft(status.timeLeft)}
                  </span>
                )}
              </div>

              {status.hasValidCookie && (
                <div className="space-y-1">
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>Thời gian còn lại</span>
                    <span>{status.hoursLeft}h / 24h</span>
                  </div>
                  <div className="w-full h-1.5 bg-secondary rounded-full overflow-hidden">
                    <div
                      data-testid="progress-cookie"
                      className={cn(
                        "h-full rounded-full transition-all duration-500",
                        timerPercent > 50
                          ? "bg-emerald-400"
                          : timerPercent > 20
                          ? "bg-amber-400"
                          : "bg-destructive"
                      )}
                      style={{ width: `${timerPercent}%` }}
                    />
                  </div>
                </div>
              )}
            </div>
          ) : null}
        </div>

        <div className="bg-card border border-card-border rounded-xl p-5 shadow-md space-y-3">
          <div className="flex items-center gap-2 mb-1">
            <div className="w-5 h-5 rounded-full bg-amber-400/10 border border-amber-400/20 flex items-center justify-center text-xs font-bold text-amber-400">
              1
            </div>
            <span className="text-sm font-medium text-foreground">Lấy Link Captcha</span>
          </div>
          <p className="text-xs text-muted-foreground pl-7">
            Nhấn nút bên dưới để kích hoạt và lấy đường link giải Captcha DataDome.
          </p>
          <Button
            onClick={() => {
              setResult(null);
              captchaMutation.mutate();
            }}
            data-testid="button-get-captcha"
            disabled={captchaMutation.isPending}
            variant="secondary"
            className="w-full font-semibold border border-amber-400/20 bg-amber-400/5 hover:bg-amber-400/10 text-amber-300 hover-elevate"
          >
            {captchaMutation.isPending ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Đang lấy link...
              </>
            ) : (
              <>
                <RefreshCw className="w-4 h-4 mr-2" />
                Kích hoạt lấy Link Captcha
              </>
            )}
          </Button>
        </div>

        <div className="bg-card border border-card-border rounded-xl p-5 shadow-md space-y-4">
          <div className="flex items-center gap-2 mb-1">
            <div className="w-5 h-5 rounded-full bg-accent/10 border border-accent/20 flex items-center justify-center text-xs font-bold text-accent">
              2
            </div>
            <span className="text-sm font-medium text-foreground">Nhập Cookie Mới</span>
          </div>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSave)} className="space-y-4">
              <FormField
                control={form.control}
                name="cookie"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-medium text-foreground flex items-center gap-1.5">
                      <Cookie className="w-3.5 h-3.5 text-muted-foreground" />
                      Cookie Datadome
                    </FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        type="text"
                        placeholder="Ví dụ: datadome=nKQerwa..."
                        data-testid="input-cookie"
                        className="bg-background border-input text-foreground placeholder:text-muted-foreground focus-visible:ring-accent font-mono text-xs"
                        disabled={saveMutation.isPending}
                      />
                    </FormControl>
                    <FormMessage className="text-destructive text-xs" />
                  </FormItem>
                )}
              />
              <Button
                type="submit"
                data-testid="button-save-cookie"
                disabled={saveMutation.isPending}
                className="w-full bg-accent hover:bg-accent/90 text-accent-foreground font-semibold py-2.5 rounded-lg shadow-md transition-all duration-200 glow-accent hover-elevate"
              >
                {saveMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Đang lưu...
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4 mr-2" />
                    Lưu Cookie Này
                  </>
                )}
              </Button>
            </form>
          </Form>
        </div>

        {result && (
          <div
            data-testid="result-message"
            className={cn(
              "rounded-xl border p-4 space-y-2 animate-in fade-in slide-in-from-bottom-2 duration-300",
              result.type === "success"
                ? "bg-emerald-500/5 border-emerald-500/30 glow-success"
                : result.type === "captcha"
                ? "bg-amber-500/5 border-amber-500/30"
                : result.type === "info"
                ? "bg-accent/5 border-accent/30 glow-accent"
                : "bg-destructive/5 border-destructive/30 glow-destructive"
            )}
          >
            <div className="flex items-start gap-3">
              {result.type === "success" ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
              ) : result.type === "captcha" ? (
                <AlertTriangle className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
              ) : result.type === "info" ? (
                <Info className="w-5 h-5 text-accent flex-shrink-0 mt-0.5" />
              ) : (
                <XCircle className="w-5 h-5 text-destructive flex-shrink-0 mt-0.5" />
              )}
              <div className="flex-1 min-w-0 space-y-1">
                <p
                  className={cn(
                    "text-sm font-semibold",
                    result.type === "success"
                      ? "text-emerald-400"
                      : result.type === "captcha"
                      ? "text-amber-400"
                      : result.type === "info"
                      ? "text-accent"
                      : "text-destructive"
                  )}
                >
                  {result.type === "success"
                    ? "Lưu Thành Công!"
                    : result.type === "captcha"
                    ? "Link Captcha Sẵn Sàng"
                    : result.type === "info"
                    ? "Thông Báo"
                    : "Có Lỗi Xảy Ra"}
                </p>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {result.message}
                </p>
              </div>
            </div>

            {result.type === "captcha" && result.captchaUrl && (
              <div className="pt-1 pl-8">
                <a
                  href={result.captchaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-testid="link-captcha-url"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-400 hover:text-amber-300 bg-amber-400/10 hover:bg-amber-400/15 border border-amber-400/20 px-3 py-1.5 rounded-lg transition-colors"
                >
                  <LinkIcon className="w-3.5 h-3.5" />
                  Nhấn vào đây để giải Captcha
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            )}
          </div>
        )}

        <div className="bg-card/50 border border-card-border rounded-xl p-4">
          <div className="flex items-start gap-3">
            <Info className="w-4 h-4 text-accent flex-shrink-0 mt-0.5" />
            <div className="space-y-1.5">
              <p className="text-xs font-medium text-foreground">Hướng dẫn cập nhật Cookie</p>
              <ol className="text-xs text-muted-foreground space-y-1 list-decimal list-inside">
                <li>Nhấn <span className="text-amber-400 font-medium">Kích hoạt lấy Link Captcha</span> để lấy link</li>
                <li>Mở link đó trên trình duyệt và giải captcha</li>
                <li>Dùng extension để lấy cookie <span className="text-primary font-medium">datadome</span></li>
                <li>Dán cookie vào ô bên trên và nhấn Lưu</li>
              </ol>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
