import { jwtDecode } from "jwt-decode";
import { useOutletContext } from "react-router-dom";

const sessions = {
  customer: { key: "CUSTOMER_TOKEN", login: "/login" },
  admin: { key: "ADMIN_TOKEN", login: "/admin/login" },
  superuser: { key: "Superuser_token", login: "/superuser/login" },
  driver: { key: "DRIVER_TOKEN", login: "/driver/login" },
} as const;

export function readDriverToken() {
  const token = localStorage.getItem("DRIVER_TOKEN");
  if (token) return token;

  const previous = localStorage.getItem("Driver_token");
  if (previous) {
    localStorage.setItem("DRIVER_TOKEN", previous);
    localStorage.removeItem("Driver_token");
  }
  return previous;
}

function isExpired(token: string) {
  if (token.split(".").length !== 3) return false;
  try {
    const { exp } = jwtDecode<{ exp?: number }>(token);
    return typeof exp === "number" && Date.now() >= exp * 1000;
  } catch {
    return false;
  }
}

function sessionFetch(role: keyof typeof sessions): typeof fetch {
  return async (input, init) => {
    const { key, login } = sessions[role];
    const token = role === "driver" ? readDriverToken() : localStorage.getItem(key);
    if (!token || isExpired(token)) {
      localStorage.removeItem(key);
      window.location.replace(login);
      throw new DOMException("Session ended", "AbortError");
    }

    const headers = new Headers(init?.headers ?? (input instanceof Request ? input.headers : undefined));
    const authorization = headers.get("Authorization");
    headers.set("Authorization", authorization?.startsWith("Bearer ") ? `Bearer ${token}` : token);
    return fetch(input, { ...init, headers });
  };
}

export const adminFetch = sessionFetch("admin");
export const customerFetch = sessionFetch("customer");
export const superuserFetch = sessionFetch("superuser");
export const driverFetch = sessionFetch("driver");

export function useAdminAwareFetch() {
  const role = useOutletContext<boolean | "superuser" | null>();
  return role === true ? adminFetch : role === "superuser" ? superuserFetch : fetch;
}
