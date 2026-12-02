import { Metadata } from "next"

import { ForgotPasswordForm } from "@modules/account/components/password-reset"

export const metadata: Metadata = {
  title: "Forgot password | SITLINE",
  robots: { index: false },
}

export default function ForgotPasswordPage() {
  return <ForgotPasswordForm />
}
