import {
  CredentialResponse,
  GoogleLogin,
  GoogleOAuthProvider,
} from "@react-oauth/google"
import { useState } from "react"
import { config } from "@/configurations/config"
import { Mode } from "../AuthScreen"

export function GoogleAuthOption({ mode }: { mode: Mode }) {
  const [message, setMessage] = useState("")
  const handleSuccess = (response: CredentialResponse) => {
    setMessage(
      response.credential
        ? "Google đã xác thực thành công."
        : "Không nhận được thông tin xác thực."
    )
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3 text-xs text-muted-foreground before:h-px before:flex-1 before:bg-border after:h-px after:flex-1 after:bg-border">
        hoặc
      </div>
      <GoogleOAuthProvider clientId={config.GOOGLE_CLIENT_ID as string}>
        <GoogleLogin
          onSuccess={handleSuccess}
          onError={() => setMessage("Không thể đăng nhập bằng Google.")}
          width="100%"
          shape="rectangular"
          theme="outline"
          text={mode === Mode.SIGN_IN ? "signin_with" : "signup_with"}
          size="large"
        />
      </GoogleOAuthProvider>
      {message ? (
        <p role="status" className="text-center text-xs text-muted-foreground">
          {message}
        </p>
      ) : null}
    </div>
  )
}
