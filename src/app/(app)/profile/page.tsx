import { createClient } from "@/lib/supabase/server";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function ProfilePage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: userGames } = await supabase
    .from("user_games")
    .select("games(id, name, category)")
    .eq("user_id", user!.id);

  const { data: rsvps } = await supabase
    .from("session_rsvps")
    .select("sessions(id, title, scheduled_at)")
    .eq("user_id", user!.id);

  const initials = (user!.email ?? "?").slice(0, 2).toUpperCase();

  return (
    <div className="space-y-8 max-w-xl">
      <div className="flex items-center gap-4">
        <Avatar className="h-16 w-16">
          <AvatarFallback className="text-xl">{initials}</AvatarFallback>
        </Avatar>
        <div>
          <p className="font-semibold text-lg">{user!.email}</p>
          <p className="text-sm text-muted-foreground">
            Member since {new Date(user!.created_at).toLocaleDateString()}
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Favourite Games</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          {userGames && userGames.length > 0 ? (
            userGames.map((ug) => {
              const game = Array.isArray(ug.games) ? ug.games[0] : ug.games;
              if (!game) return null;
              return (
                <Badge key={game.id} variant="secondary">
                  {game.name}
                </Badge>
              );
            })
          ) : (
            <p className="text-sm text-muted-foreground">No favourite games yet.</p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Upcoming Sessions</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {rsvps && rsvps.length > 0 ? (
            rsvps.map((r) => {
              const session = Array.isArray(r.sessions) ? r.sessions[0] : r.sessions;
              if (!session) return null;
              return (
                <div key={session.id} className="flex items-center justify-between text-sm">
                  <span>{session.title}</span>
                  <span className="text-muted-foreground">
                    {new Date(session.scheduled_at).toLocaleDateString()}
                  </span>
                </div>
              );
            })
          ) : (
            <p className="text-sm text-muted-foreground">No sessions RSVPd yet.</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
