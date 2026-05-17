import { createClient } from "@/lib/supabase/server";
import GamesClient from "./GamesClient";

export default async function GamesPage() {
  const supabase = await createClient();

  const { data: allGames } = await supabase
    .from("games")
    .select("*")
    .order("name");

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: userGames } = await supabase
    .from("user_games")
    .select("game_id")
    .eq("user_id", user!.id);

  const favouriteIds = new Set((userGames ?? []).map((r) => r.game_id));

  return (
    <div>
      <h1 className="text-2xl font-bold mb-1">Board Games</h1>
      <p className="text-muted-foreground mb-6">
        Select your favourites — other players will see them on your profile.
      </p>
      <GamesClient
        games={allGames ?? []}
        favouriteIds={[...favouriteIds]}
        userId={user!.id}
      />
    </div>
  );
}
