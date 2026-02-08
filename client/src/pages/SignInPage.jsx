import { useEffect } from "react"
import { useSelector } from "react-redux"
import { useNavigate } from "react-router-dom"
import { GalleryVerticalEnd } from "lucide-react"
import { SignInForm } from "@/components/signin-form" // Sửa tên theo file mình vừa làm

export default function SigninPage() {
  const navigate = useNavigate()
  // Lấy trạng thái isAuthenticated từ authSlice
  const { isAuthenticated, currentUser } = useSelector((state) => state.auth)

  // Kiểm tra nếu đã login thì không cho ở lại trang này
  useEffect(() => {
    if (isAuthenticated) {
      if (currentUser?.role === 'admin') {
        navigate("/admin/dashboard")
      } else {
        navigate("/")
      }
    }
  }, [isAuthenticated, currentUser, navigate])

  return (
    <div className="grid min-h-svh lg:grid-cols-2">
      <div className="flex flex-col gap-4 p-6 md:p-10">
        <div className="flex justify-center gap-2 md:justify-start">
          <a href="/" className="flex items-center gap-2 font-medium">
            <div className="bg-primary text-primary-foreground flex size-6 items-center justify-center rounded-md">
              <GalleryVerticalEnd className="size-4" />
            </div>
            SMA Smart Device
          </a>
        </div>
        <div className="flex flex-1 items-center justify-center">
          <div className="w-full max-w-xs">
            <SignInForm />
          </div>
        </div>
      </div>
      <div className="bg-muted relative hidden lg:block">
        <img
          src="https://images.unsplash.com/photo-1517524206127-48bbd363f3d7?q=80&w=1000&auto=format&fit=crop" 
          alt="SMA Garage System"
          className="absolute inset-0 h-full w-full object-cover dark:brightness-[0.2] dark:grayscale"
        />
        {/* Lớp phủ overlay để hình ảnh trông chuyên nghiệp hơn */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end p-12 lg:block">
           <p className="text-white text-lg font-medium">
             Hệ thống quản lý và phân phối thiết bị thông minh cho Garage - SMA.
           </p>
        </div>
      </div>
    </div>
  )
}