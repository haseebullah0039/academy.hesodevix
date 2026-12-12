"use client";
import "@livekit/components-styles";
import { LiveKitRoom, VideoConference, RoomAudioRenderer } from "@livekit/components-react";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { get, post } from "@/lib/api";
import { Alert } from "@/components/ui/Form";
import { Spinner } from "@/components/ui/Spinner";

type Phase = "checking" | "waiting" | "joined" | "error";

/**
 * Real LiveKit room. Flow: join-request (server checks enrolment + session state) → wait for admission
 * (if the waiting room is on) → server-issued short-lived token → LiveKit WebRTC connection.
 */
export function ClassroomRoom({ sessionId, host = false }: { sessionId: string; host?: boolean }) {
  const r = useRouter();
  const [phase, setPhase] = useState<Phase>("checking");
  const [conn, setConn] = useState<{ token: string; url: string } | null>(null);
  const [error, setError] = useState("");

  const tryJoin = useCallback(async () => {
    try {
      const jr = await post(`/live/${sessionId}/join-request`);
      if (!jr.admitted) return setPhase("waiting");
      const t = await post(`/live/${sessionId}/token`);
      setConn({ token: t.token, url: t.url }); setPhase("joined");
    } catch (e: any) { if (e.status === 409) setPhase("waiting"); else { setError(e.message); setPhase("error"); } }
  }, [sessionId]);

  useEffect(() => { tryJoin(); }, [tryJoin]);
  useEffect(() => { if (phase !== "waiting") return; const t = setInterval(tryJoin, 4000); return () => clearInterval(t); }, [phase, tryJoin]);

  if (phase === "checking") return <Spinner label="Checking your access" />;
  if (phase === "error") return <Alert>{error}</Alert>;
  if (phase === "waiting") return (<div className="card mx-auto max-w-md p-10 text-center"><Spinner label="Waiting for the instructor to admit you" /><p className="text-sm text-brand-violet/60">You will join automatically once admitted.</p></div>);
  return (
    <div className="lk-room-wrap h-[calc(100vh-130px)] overflow-hidden rounded-2xl bg-black" data-lk-theme="default">
      <LiveKitRoom token={conn!.token} serverUrl={conn!.url} connect video audio onDisconnected={() => r.push(host ? "/admin/live" : "/dashboard/live")} onError={(e) => setError(e.message)}>
        <VideoConference /><RoomAudioRenderer />
      </LiveKitRoom>
    </div>);
}
void get;
