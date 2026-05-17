"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";

type Session = {
  id: string;
  title: string;
  scheduled_at: string;
  location: string;
  max_players: number;
  games: { name: string } | null;
  session_rsvps: { user_id: string }[];
};

type Props = {
  sessions: Session[];
  myRsvpIds: string[];
  userId: string;
};

export default function SessionsClient({ sessions, myRsvpIds, userId }: Props) {
  const supabase = createClient();
  const [rsvps, setRsvps] = useState(new Set(myRsvpIds));
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);

  const sessionDates = sessions.map((s) => new Date(s.scheduled_at));

  const filtered = selectedDate
    ? sessions.filter((s) => {
        const d = new Date(s.scheduled_at);
        return (
          d.getFullYear() === selectedDate.getFullYear() &&
          d.getMonth() === selectedDate.getMonth() &&
          d.getDate() === selectedDate.getDate()
        );
      })
    : sessions;

  async function toggleRsvp(sessionId: string) {
    if (rsvps.has(sessionId)) {
      await supabase
        .from("session_rsvps")
        .delete()
        .eq("session_id", sessionId)
        .eq("user_id", userId);
      setRsvps((prev) => {
        const next = new Set(prev);
        next.delete(sessionId);
        return next;
      });
    } else {
      await supabase.from("session_rsvps").insert({ session_id: sessionId, user_id: userId });
      setRsvps((prev) => new Set(prev).add(sessionId));
    }
  }

  return (
    <div className="flex flex-col md:flex-row gap-8">
      <div className="shrink-0">
        <Calendar
          mode="single"
          selected={selectedDate}
          onSelect={setSelectedDate}
          modifiers={{ hasSession: sessionDates }}
          modifiersClassNames={{ hasSession: "font-bold underline" }}
        />
        {selectedDate && (
          <Button variant="ghost" size="sm" className="mt-2 w-full" onClick={() => setSelectedDate(undefined)}>
            Clear filter
          </Button>
        )}
      </div>

      <div className="flex-1 space-y-4">
        {filtered.map((session) => {
          const isGoing = rsvps.has(session.id);
          const attendeeCount = session.session_rsvps.length;

          return (
            <Card key={session.id}>
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between gap-2">
                  <CardTitle className="text-base">{session.title}</CardTitle>
                  {isGoing && <Badge variant="default">Going</Badge>}
                </div>
              </CardHeader>
              <CardContent className="space-y-2">
                {session.games && (
                  <p className="text-sm font-medium">{session.games.name}</p>
                )}
                <p className="text-sm text-muted-foreground">
                  {new Date(session.scheduled_at).toLocaleString()}
                </p>
                <p className="text-sm text-muted-foreground">{session.location}</p>
                <p className="text-sm text-muted-foreground">
                  {attendeeCount} / {session.max_players} players
                </p>
                <Button
                  size="sm"
                  variant={isGoing ? "outline" : "default"}
                  onClick={() => toggleRsvp(session.id)}
                  disabled={!isGoing && attendeeCount >= session.max_players}
                >
                  {isGoing ? "Cancel RSVP" : "RSVP"}
                </Button>
              </CardContent>
            </Card>
          );
        })}
        {filtered.length === 0 && (
          <p className="text-muted-foreground">No sessions on this date.</p>
        )}
      </div>
    </div>
  );
}
