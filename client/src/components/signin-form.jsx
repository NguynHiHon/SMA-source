import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, Link } from "react-router-dom";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { signInUser } from "@/services/authService"; // Import từ authService của bạn

// 1. Định nghĩa Schema Validation bằng Zod
const signinSchema = z.object({
  username: z.string().min(1, "Vui lòng nhập username"),
  password: z.string().min(1, "Vui lòng nhập mật khẩu"),
});

export function SignInForm({ className, ...props }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  // Lấy trạng thái loading và error từ authSlice
  const { isFetching, error } = useSelector((state) => state.auth);

  // 2. Khởi tạo React Hook Form
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(signinSchema),
    defaultValues: {
      username: "",
      password: "",
    },
  });

  // 3. Hàm xử lý submit đăng nhập
  const onSubmit = async (data) => {
    try {
      // Gọi service để xử lý đăng nhập, lưu token và điều hướng
      await signInUser(data, dispatch, navigate);
    } catch (err) {
      console.error("Sign in error:", err);
    }
  };

  return (
    <form
      className={cn("flex flex-col gap-6", className)}
      onSubmit={handleSubmit(onSubmit)}
      {...props}
    >
      <FieldGroup>
        <div className="flex flex-col items-center gap-1 text-center">
          <h1 className="text-2xl font-bold">Chào mừng quay lại</h1>
          <p className="text-muted-foreground text-sm text-balance">
            Nhập thông tin tài khoản SMA của bạn để đăng nhập
          </p>
        </div>

        {/* Username Field */}
        <Field>
          <FieldLabel htmlFor="username">Username</FieldLabel>
          <Input
            id="username"
            type="text"
            placeholder="binh_phung"
            {...register("username")}
          />
          {errors.username && (
            <p className="text-sm text-destructive">
              {errors.username.message}
            </p>
          )}
        </Field>

        {/* Password Field */}
        <Field>
          <div className="flex items-center justify-between">
            <FieldLabel htmlFor="password">Mật khẩu</FieldLabel>
            <a
              href="#"
              className="text-sm underline underline-offset-4 hover:text-primary"
            >
              Quên mật khẩu?
            </a>
          </div>
          <Input id="password" type="password" {...register("password")} />
          {errors.password && (
            <p className="text-sm text-destructive">
              {errors.password.message}
            </p>
          )}
        </Field>

        {/* Hiển thị lỗi từ Backend (ví dụ: WRONG_PASSWORD, USER_NOT_FOUND) */}
        {error && (
          <Alert variant="destructive">
            <AlertDescription>
              Tên đăng nhập hoặc mật khẩu không chính xác.
            </AlertDescription>
          </Alert>
        )}

        <Field>
          <Button type="submit" className="w-full" disabled={isFetching}>
            {isFetching ? "Đang xử lý..." : "Đăng nhập"}
          </Button>
        </Field>

        <div className="text-center text-sm">
          Chưa có tài khoản?{" "}
          <Link to="/signup" className="underline underline-offset-4">
            Đăng ký ngay
          </Link>
        </div>
      </FieldGroup>
    </form>
  );
}
