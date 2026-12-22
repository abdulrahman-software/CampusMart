"use client";

import { useActionState } from "react";
import { useState } from "react";
import { register } from "@/app/actions";

export function RegisterForm() {
  const [state, action, pending] = useActionState(register, {});
  const [accountType, setAccountType] = useState<"BUYER" | "VENDOR">("BUYER");
  return (
    <form action={action}>
      <label htmlFor="register-name">Name</label>
      <input autoComplete="name" className="input" id="register-name" name="name" maxLength={80} required />
      <label htmlFor="register-email">Email</label>
      <input autoComplete="email" className="input" id="register-email" name="email" type="email" required />
      <label htmlFor="register-password">Password</label>
      <input autoComplete="new-password" className="input" id="register-password" name="password" type="password" minLength={8} maxLength={72} required />
      <label htmlFor="register-account-type">Account type</label>
      <select
        className="input"
        id="register-account-type"
        name="accountType"
        onChange={(event) => setAccountType(event.target.value === "VENDOR" ? "VENDOR" : "BUYER")}
        value={accountType}
      >
        <option value="BUYER">Buyer</option>
        <option value="VENDOR">Vendor</option>
      </select>
      {accountType === "VENDOR" && (
        <>
          <label htmlFor="register-vendor-name">Vendor or society name</label>
          <input className="input" id="register-vendor-name" maxLength={100} name="vendorName" required />
        </>
      )}
      {state.error && <p className="form-error" role="alert">{state.error}</p>}
      <button className="btn" disabled={pending}>{pending ? "Creating account..." : "Create account"}</button>
    </form>
  );
}
