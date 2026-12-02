import { Metadata } from "next"

import LoginTemplate from "@modules/account/templates/login-template"

export const metadata: Metadata = {
  title: "Sign in | SITLINE",
  description: "Sign in to your SITLINE account.",
}

export default function Login() {
  return <LoginTemplate />
}
