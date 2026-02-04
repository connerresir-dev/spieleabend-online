import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { trpc } from "@/lib/trpc";
import { useLocation } from "wouter";
import { Loader2, Users, Zap } from "lucide-react";

const GAMES = [
  {
    id: "bullshit",
    name: "Bullshit (Schummeln)",
    description: "Lügen und Bluffing - wer wird erwischt?",
    maxPlayers: 10,
    icon: "🎭",
  },
  {
    id: "schwimmen",
    name: "Schwimmen (31)",
    description: "Sammle 31 Punkte oder verliere dein Leben",
    maxPlayers: 9,
    icon: "🏊",
  },
  {
    id: "blackjack",
    name: "Blackjack",
    description: "Näher an 21 als der Dealer - ohne zu überschießen",
    maxPlayers: 8,
    icon: "🎰",
  },
  {
    id: "poker",
    name: "Poker (Texas Hold'em)",
    description: "Das klassische Kartenspiel mit Strategie und Bluff",
    maxPlayers: 8,
    icon: "♠️",
  },
  {
    id: "uno",
    name: "UNO",
    description: "Farbige Karten und schnelle Züge - wer ist zuerst raus?",
    maxPlayers: 10,
    icon: "🌈",
  },
];

export default function Lobby() {
  const { user, loading } = useAuth();
  const [location, setLocation] = useLocation();
  const [selectedGame, setSelectedGame] = useState<string | null>(null);
  const [roomName, setRoomName] = useState("");
  const [joinCode, setJoinCode] = useState("");
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showJoinDialog, setShowJoinDialog] = useState(false);

  const createRoomMutation = trpc.rooms.createRoom.useMutation();
  const joinRoomMutation = trpc.rooms.joinRoom.useMutation();
  const getRoomByCodeQuery = trpc.rooms.getRoomByCode.useQuery(
    { code: joinCode },
    { enabled: false }
  );

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-amber-50 to-orange-50">
        <Loader2 className="animate-spin w-8 h-8 text-amber-900" />
      </div>
    );
  }

  const handleCreateRoom = async () => {
    if (!selectedGame || !roomName) return;

    try {
      const result = await createRoomMutation.mutateAsync({
        name: roomName,
        gameType: selectedGame as any,
        maxPlayers: GAMES.find((g) => g.id === selectedGame)?.maxPlayers || 8,
      });

      setLocation(`/room/${result.roomId}?code=${result.code}`);
    } catch (error) {
      console.error("Failed to create room:", error);
    }
  };

  const handleJoinRoom = async () => {
    if (!joinCode) return;

    try {
      const room = await getRoomByCodeQuery.refetch();
      if (room.data) {
        await joinRoomMutation.mutateAsync({ roomId: room.data.id });
        setLocation(`/room/${room.data.id}?code=${joinCode}`);
      }
    } catch (error) {
      console.error("Failed to join room:", error);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-red-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-amber-900 to-orange-900 text-white py-8 shadow-lg">
        <div className="container mx-auto px-4">
          <h1 className="text-4xl font-bold mb-2">🎲 Spieleabend Online</h1>
          <p className="text-amber-100">Spiele Kartenspiele mit Freunden in privaten Räumen</p>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-12">
        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
          <Card className="border-2 border-amber-200 hover:shadow-lg transition-shadow">
            <CardHeader className="bg-gradient-to-r from-amber-50 to-orange-50">
              <CardTitle className="flex items-center gap-2">
                <Zap className="w-5 h-5 text-amber-900" />
                Neuen Raum erstellen
              </CardTitle>
              <CardDescription>Starten Sie ein neues Spiel mit Freunden</CardDescription>
            </CardHeader>
            <CardContent className="pt-6">
              <Button
                onClick={() => setShowCreateDialog(true)}
                className="w-full bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700"
              >
                Raum erstellen
              </Button>
            </CardContent>
          </Card>

          <Card className="border-2 border-amber-200 hover:shadow-lg transition-shadow">
            <CardHeader className="bg-gradient-to-r from-amber-50 to-orange-50">
              <CardTitle className="flex items-center gap-2">
                <Users className="w-5 h-5 text-amber-900" />
                Raum beitreten
              </CardTitle>
              <CardDescription>Treten Sie einem bestehenden Raum bei</CardDescription>
            </CardHeader>
            <CardContent className="pt-6">
              <Button
                onClick={() => setShowJoinDialog(true)}
                variant="outline"
                className="w-full border-amber-600 text-amber-900 hover:bg-amber-50"
              >
                Mit Code beitreten
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Games Grid */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-amber-900 mb-6">Verfügbare Spiele</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {GAMES.map((game) => (
              <Card
                key={game.id}
                className="border-2 border-amber-200 hover:border-amber-400 hover:shadow-lg transition-all cursor-pointer overflow-hidden"
                onClick={() => {
                  setSelectedGame(game.id);
                  setShowCreateDialog(true);
                }}
              >
                <CardHeader className="bg-gradient-to-r from-amber-50 to-orange-50">
                  <div className="text-4xl mb-2">{game.icon}</div>
                  <CardTitle className="text-amber-900">{game.name}</CardTitle>
                  <CardDescription>{game.description}</CardDescription>
                </CardHeader>
                <CardContent className="pt-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-amber-700">Bis zu {game.maxPlayers} Spieler</span>
                    <span className="text-amber-600 font-semibold">→</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>

      {/* Create Room Dialog */}
      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent className="border-2 border-amber-200">
          <DialogHeader>
            <DialogTitle className="text-amber-900">Neuen Raum erstellen</DialogTitle>
            <DialogDescription>
              Wählen Sie ein Spiel und geben Sie einen Namen für Ihren Raum ein
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-amber-900">Spiel</label>
              <div className="grid grid-cols-2 gap-2 mt-2">
                {GAMES.map((game) => (
                  <Button
                    key={game.id}
                    variant={selectedGame === game.id ? "default" : "outline"}
                    className={
                      selectedGame === game.id
                        ? "bg-amber-600 hover:bg-amber-700"
                        : "border-amber-200 text-amber-900 hover:bg-amber-50"
                    }
                    onClick={() => setSelectedGame(game.id)}
                  >
                    {game.icon} {game.name.split(" ")[0]}
                  </Button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-amber-900">Raumname</label>
              <Input
                placeholder="z.B. Freitag Spieleabend"
                value={roomName}
                onChange={(e) => setRoomName(e.target.value)}
                className="mt-2 border-amber-200 focus:border-amber-400"
              />
            </div>

            <div className="flex gap-2 pt-4">
              <Button
                variant="outline"
                onClick={() => setShowCreateDialog(false)}
                className="flex-1 border-amber-200 text-amber-900 hover:bg-amber-50"
              >
                Abbrechen
              </Button>
              <Button
                onClick={handleCreateRoom}
                disabled={!selectedGame || !roomName || createRoomMutation.isPending}
                className="flex-1 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700"
              >
                {createRoomMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Erstelle...
                  </>
                ) : (
                  "Raum erstellen"
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Join Room Dialog */}
      <Dialog open={showJoinDialog} onOpenChange={setShowJoinDialog}>
        <DialogContent className="border-2 border-amber-200">
          <DialogHeader>
            <DialogTitle className="text-amber-900">Raum beitreten</DialogTitle>
            <DialogDescription>Geben Sie den Raumcode ein, um beizutreten</DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-amber-900">Raumcode</label>
              <Input
                placeholder="z.B. ABC123"
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                maxLength={8}
                className="mt-2 border-amber-200 focus:border-amber-400 text-center text-lg font-mono"
              />
            </div>

            <div className="flex gap-2 pt-4">
              <Button
                variant="outline"
                onClick={() => setShowJoinDialog(false)}
                className="flex-1 border-amber-200 text-amber-900 hover:bg-amber-50"
              >
                Abbrechen
              </Button>
              <Button
                onClick={handleJoinRoom}
                disabled={!joinCode || joinRoomMutation.isPending}
                className="flex-1 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700"
              >
                {joinRoomMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Beitreten...
                  </>
                ) : (
                  "Beitreten"
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
