import { createClient } from "@/lib/supabase/server";
import SessionsClient from "./SessionsClient";

export default async function SessionsPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: sessions } = await supabase
    .from("sessions")
    .select("*, session_rsvps(user_id), games(name)")
    .order("scheduled_at");

  const { data: myRsvps } = await supabase
    .from("session_rsvps")
    .select("session_id")
    .eq("user_id", user!.id);

  const myRsvpIds = new Set((myRsvps ?? []).map((r) => r.session_id));

  return (
    <div>
      <h1 className="text-2xl font-bold mb-1">Sessions</h1>
      <p className="text-muted-foreground mb-6">
        Browse upcoming game sessions and RSVP to join.
      </p>
      <SessionsClient
        sessions={sessions ?? []}
        myRsvpIds={[...myRsvpIds]}
        userId={user!.id}
      />
    </div>
  );
}
