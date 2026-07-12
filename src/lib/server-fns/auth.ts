import { createServerFn } from "@tanstack/react-start";
import { sql } from "~/db";
import {
  hashPassword,
  verifyPassword,
  signToken,
  verifyToken,
  type AuthPayload,
} from "~/lib/auth";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface RegisterInput {
  email: string;
  password: string;
  displayName?: string;
  careFocus?: ("postpartum" | "menopause")[];
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface UserResponse {
  id: string;
  email: string;
  role: string;
  createdAt: string;
}

export interface AuthData {
  user: UserResponse;
  token: string;
}

// ---------------------------------------------------------------------------
// Cookie helpers
// ---------------------------------------------------------------------------

function setAuthCookie(token: string): string {
  const secure = process.env.NODE_ENV === "production";
  return `herwell_token=${token}; HttpOnly; Path=/; Max-Age=${7 * 24 * 60 * 60}; SameSite=Lax${secure ? "; Secure" : ""}`;
}

function clearAuthCookie(): string {
  return `herwell_token=; HttpOnly; Path=/; Max-Age=0; SameSite=Lax`;
}

// ---------------------------------------------------------------------------
// Register
// ---------------------------------------------------------------------------

export const register = createServerFn({ method: "POST" })
  .validator((input: RegisterInput) => {
    if (!input.email || !input.password) {
      throw new Error("Email and password are required");
    }
    if (input.password.length < 8) {
      throw new Error("Password must be at least 8 characters");
    }
    if (!input.email.includes("@")) {
      throw new Error("Invalid email address");
    }
    return input;
  })
  .handler(async ({ data }) => {
    const { email, password, displayName, careFocus } = data;

    // Check if user already exists
    const existing = await sql()`SELECT id FROM users WHERE email = ${email}`;
    if (existing.length > 0) {
      return new Response(
        JSON.stringify({ error: "An account with this email already exists" }),
        { status: 409, headers: { "Content-Type": "application/json" } },
      );
    }

    // Create user
    const passwordHash = await hashPassword(password);
    const result = await sql()`
      INSERT INTO users (email, password_hash, role)
      VALUES (${email}, ${passwordHash}, 'user')
      RETURNING id, email, role, created_at::text
    `;
    const user = result[0] as UserResponse & { created_at: string };

    // Create profile
    await sql()`
      INSERT INTO profiles (user_id, display_name, care_focus)
      VALUES (${user.id}, ${displayName || null}, ${careFocus ? JSON.stringify(careFocus) : null})
    `;

    // Generate JWT
    const payload: AuthPayload = { sub: user.id, email: user.email, role: user.role };
    const token = signToken(payload);

    return new Response(
      JSON.stringify({
        user: { id: user.id, email: user.email, role: user.role, createdAt: user.created_at },
        token,
      }),
      {
        status: 201,
        headers: {
          "Content-Type": "application/json",
          "Set-Cookie": setAuthCookie(token),
        },
      },
    );
  });

// ---------------------------------------------------------------------------
// Login
// ---------------------------------------------------------------------------

export const login = createServerFn({ method: "POST" })
  .validator((input: LoginInput) => {
    if (!input.email || !input.password) {
      throw new Error("Email and password are required");
    }
    return input;
  })
  .handler(async ({ data }) => {
    const { email, password } = data;

    // Find user
    const result = await sql()`
      SELECT id, email, password_hash, role, created_at::text
      FROM users WHERE email = ${email}
    `;
    if (result.length === 0) {
      return new Response(
        JSON.stringify({ error: "Invalid email or password" }),
        { status: 401, headers: { "Content-Type": "application/json" } },
      );
    }

    const user = result[0] as {
      id: string; email: string; password_hash: string; role: string; created_at: string;
    };

    // Verify password
    const valid = await verifyPassword(password, user.password_hash);
    if (!valid) {
      return new Response(
        JSON.stringify({ error: "Invalid email or password" }),
        { status: 401, headers: { "Content-Type": "application/json" } },
      );
    }

    // Generate JWT
    const payload: AuthPayload = { sub: user.id, email: user.email, role: user.role };
    const token = signToken(payload);

    return new Response(
      JSON.stringify({
        user: { id: user.id, email: user.email, role: user.role, createdAt: user.created_at },
        token,
      }),
      {
        status: 200,
        headers: {
          "Content-Type": "application/json",
          "Set-Cookie": setAuthCookie(token),
        },
      },
    );
  });

// ---------------------------------------------------------------------------
// Get current user (auth check — reads from Authorization header or cookie)
// ---------------------------------------------------------------------------

export const getCurrentUser = createServerFn({ method: "GET" }).handler(
  async () => {
    // No direct request access in this version, so we rely on the client
    // sending the token. Alternatively, this could be called with data.
    return new Response(
      JSON.stringify({ user: null }),
      { status: 200, headers: { "Content-Type": "application/json" } },
    );
  },
);

// ---------------------------------------------------------------------------
// Logout
// ---------------------------------------------------------------------------

export const logout = createServerFn({ method: "POST" }).handler(async () => {
  return new Response(JSON.stringify({ success: true }), {
    status: 200,
    headers: {
      "Content-Type": "application/json",
      "Set-Cookie": clearAuthCookie(),
    },
  });
});

// ---------------------------------------------------------------------------
// Verify token (client sends stored token)
// ---------------------------------------------------------------------------

export interface VerifyTokenInput {
  token: string;
}

export const verifyAuthToken = createServerFn({ method: "POST" })
  .validator((input: VerifyTokenInput) => {
    if (!input.token) throw new Error("Token is required");
    return input;
  })
  .handler(async ({ data }) => {
    const payload = verifyToken(data.token);
    if (!payload) {
      return new Response(
        JSON.stringify({ valid: false, user: null }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      );
    }

    const result = await sql()`
      SELECT id, email, role, created_at::text FROM users WHERE id = ${payload.sub}
    `;
    if (result.length === 0) {
      return new Response(
        JSON.stringify({ valid: false, user: null }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      );
    }

    const user = result[0] as UserResponse & { created_at: string };
    return new Response(
      JSON.stringify({
        valid: true,
        user: { id: user.id, email: user.email, role: user.role, createdAt: user.created_at },
      }),
      { status: 200, headers: { "Content-Type": "application/json" } },
    );
  });
