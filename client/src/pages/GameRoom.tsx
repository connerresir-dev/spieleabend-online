import { useState, useEffect } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { trpc } from "@/lib/trpc";
import { useLocation, useRoute } from "wouter";
import { Loader2, Copy, Users, Settings } from "lucide-react";
import { toast } from "sonner";

const GAME_RULES: Record<string, Array<{ id: string; label: string; description: string }>> = {
  bullshit: [
    { id: "strict_mode", label: "Strikter Modus", description: "Keine Fehler erlaubt" },
    { id: "fast_mode", label: "Schneller Modus", description: "Kürzere Bedenkzeit" },
  ],
  schwimmen: [
    { id: "three_aces_31", label: "3 Asse = 31", description: "Drei Asse zählen als 31 Punkte" },
    { id: "blitz_mode", label: "Blitz-Modus", description: "Schnellere Spielweise" },
  ],
  blackjack: [
    { id: "insurance", label: "Versicherung", description: "Versicherungswetten erlaubt" },
    { id: "surrender", label: "Aufgabe", description: "Spieler können aufgeben" },
  ],
  poker: [
    { id: "all_in", label: "All-In", description: "Spieler können alles setzen" },
    { id: "side_pots", label: "Side Pots", description: "Nebenpots aktivieren" },
  ],
  uno: [
    { id: "stack_on_uno", label: "Stapeln bei UNO", description: "+2 und +4 können gestapelt werden" },
    { id: "house_rules", label: "Hausregeln", description: "Spezielle Hausregeln aktivieren" },
  ],
};

export default function GameRoom() {
  const { user } = useAuth();
  const [, params] = useRoute("/room/:roomId");
  const [location, setLocation] = useLocation();
  const roomId = params?.roomId ? parseInt(params.roomId) : 0;

  const [showRulesDialog, setShowRulesDialog] = useState(false);
  const [selectedRules, setSelectedRules] = useState<Record<string, boolean>>({});
  const [copied, setCopied] = useState(false);

  const roomQuery = trpc.rooms.getRoomDetails.useQuery({ roomId }, { enabled: !!roomId });
  const setRulesMutation = trpc.rooms.setRules.useMutation();
  const startGameMutation = trpc.rooms.startGame.useMutation();

  const room = roomQuery.data;
  const isOwner = room?.ownerId === user?.id;
  const gameRules = room ? GAME_RULES[room.gameType] || [] : [];

  useEffect(() => {
    if (room?.rules) {
      const rulesObj: Record<string, boolean> = {};
      room.rules.forEach((rule) => {
        rulesObj[rule.ruleName] = rule.isEnabled === 1;
      });
      setSelectedRules(rulesObj);
    }
  }, [room?.rules]);

  const handleCopyCode = () => {
    const code = new URLSearchParams(window.location.search).get("code");
    if (code) {
      navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      toast.success("Code kopiert!");
    }
  };

  const handleSaveRules = async () => {
    try {
      await setRulesMutation.mutateAsync({
        roomId,
        rules: selectedRules,
      });
      setShowRulesDialog(false);
      toast.success("Regeln gespeichert!");
    } catch (error) {
      toast.error("Fehler beim Speichern der Regeln");
    }
  };

  const handleStartGame = async () => {
    try {
      await startGameMutation.mutateAsync({ roomId });
      setLocation(`/game/${roomId}`);
    } catch (error) {
      toast.error("Fehler beim Starten des Spiels");
    }
  };

  if (roomQuery.isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-amber-50 to-orange-50">
        <Loader2 className="animate-spin w-8 h-8 text-amber-900" />
      </div>
    );
  }

  if (!room) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-amber-50 to-orange-50">
        <Card className="border-2 border-red-200">
          <CardContent className="pt-6">
            <p className="text-red-900">Raum nicht gefunden</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const code = new URLSearchParams(window.location.search).get("code");

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-red-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-amber-900 to-orange-900 text-white py-6 shadow-lg">
        <div className="container mx-auto px-4">
          <h1 className="text-3xl font-bold mb-2">{room.name}</h1>
          <p className="text-amber-100">Spiel: {room.gameType.toUpperCase()}</p>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Room Info */}
          <div className="lg:col-span-2 space-y-6">
            {/* Room Code */}
            <Card className="border-2 border-amber-200">
              <CardHeader className="bg-gradient-to-r from-amber-50 to-orange-50">
                <CardTitle className="text-amber-900">Raumcode</CardTitle>
                <CardDescription>Teilen Sie diesen Code, um Freunde einzuladen</CardDescription>
              </CardHeader>
              <CardContent className="pt-6">
                <div className="flex gap-2">
                  <div className="flex-1 bg-amber-50 border-2 border-amber-200 rounded px-4 py-2 text-center font-mono text-2xl font-bold text-amber-900">
                    {code}
                  </div>
                  <Button
                    onClick={handleCopyCode}
                    variant="outline"
                    className="border-amber-200 text-amber-900 hover:bg-amber-50"
                  >
                    <Copy className="w-4 h-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Players */}
            <Card className="border-2 border-amber-200">
              <CardHeader className="bg-gradient-to-r from-amber-50 to-orange-50">
                <CardTitle className="flex items-center gap-2">
                  <Users className="w-5 h-5 text-amber-900" />
                  Spieler ({room.players?.length || 0}/{room.maxPlayers})
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6">
                <div className="space-y-2">
                  {room.players?.map((player, idx) => (
                    <div
                      key={player.id}
                      className="flex items-center justify-between p-3 bg-amber-50 rounded border border-amber-200"
                    >
                      <div>
                        <p className="font-semibold text-amber-900">Spieler {player.position + 1}</p>
                        <p className="text-sm text-amber-700">
                          {player.isAI ? "🤖 KI-Spieler" : "👤 Menschlicher Spieler"}
                        </p>
                      </div>
                      {isOwner && player.userId !== user?.id && (
                        <Button variant="ghost" size="sm" className="text-red-600 hover:text-red-700">
                          Kick
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Rules Configuration */}
            <Card className="border-2 border-amber-200">
              <CardHeader className="bg-gradient-to-r from-amber-50 to-orange-50">
                <CardTitle className="flex items-center gap-2">
                  <Settings className="w-5 h-5 text-amber-900" />
                  Spielregeln
                </CardTitle>
                <CardDescription>Passen Sie die Regeln für dieses Spiel an</CardDescription>
              </CardHeader>
              <CardContent className="pt-6">
                <div className="space-y-3">
                  {gameRules.map((rule) => (
                    <div key={rule.id} className="flex items-start gap-3 p-3 bg-amber-50 rounded border border-amber-200">
                      <Checkbox
                        id={rule.id}
                        checked={selectedRules[rule.id] || false}
                        onCheckedChange={(checked) => {
                          setSelectedRules((prev) => ({
                            ...prev,
                            [rule.id]: checked === true,
                          }));
                        }}
                        disabled={!isOwner}
                        className="mt-1"
                      />
                      <div className="flex-1">
                        <label htmlFor={rule.id} className="font-semibold text-amber-900 cursor-pointer">
                          {rule.label}
                        </label>
                        <p className="text-sm text-amber-700">{rule.description}</p>
                      </div>
                    </div>
                  ))}
                </div>

                {isOwner && (
                  <Button
                    onClick={() => handleSaveRules()}
                    className="w-full mt-4 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700"
                    disabled={setRulesMutation.isPending}
                  >
                    {setRulesMutation.isPending ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Speichern...
                      </>
                    ) : (
                      "Regeln speichern"
                    )}
                  </Button>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Right Column - Actions */}
          <div className="space-y-4">
            <Card className="border-2 border-amber-200 sticky top-4">
              <CardHeader className="bg-gradient-to-r from-amber-50 to-orange-50">
                <CardTitle className="text-amber-900">Raum-Status</CardTitle>
              </CardHeader>
              <CardContent className="pt-6 space-y-4">
                <div>
                  <p className="text-sm text-amber-700">Status</p>
                  <p className="font-semibold text-amber-900 capitalize">{room.status}</p>
                </div>

                <div>
                  <p className="text-sm text-amber-700">Spiel</p>
                  <p className="font-semibold text-amber-900 capitalize">{room.gameType}</p>
                </div>

                <div>
                  <p className="text-sm text-amber-700">Raum-Besitzer</p>
                  <p className="font-semibold text-amber-900">{isOwner ? "Sie" : "Anderer Spieler"}</p>
                </div>

                {isOwner && room.status === "waiting" && room.players && room.players.length >= 2 && (
                  <Button
                    onClick={handleStartGame}
                    className="w-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white"
                    disabled={startGameMutation.isPending}
                  >
                    {startGameMutation.isPending ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Starte...
                      </>
                    ) : (
                      "Spiel starten"
                    )}
                  </Button>
                )}

                {room.status === "waiting" && room.players && room.players.length < 2 && (
                  <div className="text-sm text-amber-700 bg-amber-50 p-3 rounded border border-amber-200">
                    Mindestens 2 Spieler erforderlich, um zu starten
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
