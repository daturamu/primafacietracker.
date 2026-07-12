import { createServerFn } from "@tanstack/react-start";
import { sql } from "~/db";
import { verifyToken } from "~/lib/auth";

// ---------------------------------------------------------------------------
// Helper: verify auth and return user ID or error Response
// ---------------------------------------------------------------------------

async function requireAuth(token?: string): Promise<
  { userId: string } | Response
> {
  if (!token) {
    return new Response(
      JSON.stringify({ error: "Authentication required" }),
      { status: 401, headers: { "Content-Type": "application/json" } },
    );
  }
  const payload = verifyToken(token);
  if (!payload) {
    return new Response(
      JSON.stringify({ error: "Invalid or expired token" }),
      { status: 401, headers: { "Content-Type": "application/json" } },
    );
  }
  return { userId: payload.sub };
}

// ---------------------------------------------------------------------------
// Create appointment
// ---------------------------------------------------------------------------

export interface CreateAppointmentInput {
  token: string;
  providerId: string;
  scheduledDate: string;
  notes?: string;
}

export const createAppointment = createServerFn({ method: "POST" })
  .validator((input: CreateAppointmentInput) => {
    if (!input.token) throw new Error("Authentication required");
    if (!input.providerId) throw new Error("Provider is required");
    if (!input.scheduledDate) throw new Error("Scheduled date is required");
    return input;
  })
  .handler(async ({ data }) => {
    const auth = await requireAuth(data.token);
    if (auth instanceof Response) return auth;

    const db = sql();
    const result = await db`
      INSERT INTO appointments (user_id, provider_id, scheduled_date, notes)
      VALUES (${auth.userId}, ${data.providerId}, ${data.scheduledDate}, ${data.notes || null})
      RETURNING id, user_id, provider_id, scheduled_date::text, status, notes, created_at::text
    `;

    return new Response(
      JSON.stringify({ appointment: result[0] }),
      { status: 201, headers: { "Content-Type": "application/json" } },
    );
  });

// ---------------------------------------------------------------------------
// List user's appointments
// ---------------------------------------------------------------------------

export interface ListAppointmentsInput {
  token: string;
  status?: string;
  limit?: number;
  offset?: number;
}

export const listAppointments = createServerFn({ method: "GET" })
  .validator((input: ListAppointmentsInput) => {
    if (!input.token) throw new Error("Authentication required");
    return { ...input, limit: input.limit || 20, offset: input.offset || 0 };
  })
  .handler(async ({ data }) => {
    const auth = await requireAuth(data.token);
    if (auth instanceof Response) return auth;

    const db = sql();
    let query = `
      SELECT a.*, p.name as provider_name, p.specialty as provider_specialty
      FROM appointments a
      JOIN providers p ON a.provider_id = p.id
      WHERE a.user_id = $1
    `;
    const params: any[] = [auth.userId];
    let paramIdx = 2;

    if (data.status) {
      query += ` AND a.status = $${paramIdx}`;
      params.push(data.status);
      paramIdx++;
    }

    query += ` ORDER BY a.scheduled_date DESC LIMIT $${paramIdx} OFFSET $${paramIdx + 1}`;
    params.push(data.limit, data.offset);

    const results = await db.query(query, params);

    return new Response(
      JSON.stringify({ appointments: results }),
      { status: 200, headers: { "Content-Type": "application/json" } },
    );
  });

// ---------------------------------------------------------------------------
// Update appointment status
// ---------------------------------------------------------------------------

export interface UpdateAppointmentInput {
  token: string;
  appointmentId: string;
  status: "scheduled" | "completed" | "cancelled" | "no_show";
  notes?: string;
}

export const updateAppointment = createServerFn({ method: "POST" })
  .validator((input: UpdateAppointmentInput) => {
    if (!input.token) throw new Error("Authentication required");
    if (!input.appointmentId) throw new Error("Appointment ID is required");
    if (!input.status) throw new Error("Status is required");
    return input;
  })
  .handler(async ({ data }) => {
    const auth = await requireAuth(data.token);
    if (auth instanceof Response) return auth;

    const db = sql();
    const result = await db`
      UPDATE appointments
      SET status = ${data.status}, notes = COALESCE(${data.notes || null}, notes), updated_at = now()
      WHERE id = ${data.appointmentId} AND user_id = ${auth.userId}
      RETURNING id, user_id, provider_id, scheduled_date::text, status, notes, created_at::text, updated_at::text
    `;

    if (result.length === 0) {
      return new Response(
        JSON.stringify({ error: "Appointment not found" }),
        { status: 404, headers: { "Content-Type": "application/json" } },
      );
    }

    return new Response(
      JSON.stringify({ appointment: result[0] }),
      { status: 200, headers: { "Content-Type": "application/json" } },
    );
  });
