"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";

type Game = {
  id: string;
  name: string;
  min_players: number;
  max_players: number;
  category: string;
};

type Props = {
  games: Game[];
  favouriteIds: string[];
  userId: string;
};

export default function GamesClient({ games, favouriteIds, userId }: Props) {
  const supabase = createClient();
  const [favourites, setFavourites] = useState(new Set(favouriteIds));
  const [search, setSearch] = useState("");

  async function toggleFavourite(gameId: string) {
    if (favourites.has(gameId)) {
      await supabase
        .from("user_games")
        .delete()
        .eq("user_id", userId)
        .eq("game_id", gameId);
      setFavourites((prev) => {
        const next = new Set(prev);
        next.delete(gameId);
        return next;
      });
    } else {
      await supabase.from("user_games").insert({ user_id: userId, game_id: gameId });
      setFavourites((prev) => new Set(prev).add(gameId));
    }
  }

  const filtered = games.filter((g) =>
    g.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <Input
        placeholder="Search games…"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="mb-6 max-w-sm"
      />
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        {filtered.map((game) => {
          const isFav = favourites.has(game.id);
          return (
            <Card
              key={game.id}
              onClick={() => toggleFavourite(game.id)}
              className={`cursor-pointer transition-all hover:shadow-md ${
                isFav ? "ring-2 ring-primary" : ""
              }`}
            >
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between gap-2">
                  <CardTitle className="text-base leading-tight">{game.name}</CardTitle>
                  {isFav && <Badge>Favourite</Badge>}
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  {game.min_players}–{game.max_players} players
                </p>
                <p className="text-sm text-muted-foreground capitalize">{game.category}</p>
              </CardContent>
            </Card>
          );
        })}
        {filtered.length === 0 && (
          <p className="text-muted-foreground col-span-3">No games found.</p>
        )}
      </div>
    </div>
  );
}
