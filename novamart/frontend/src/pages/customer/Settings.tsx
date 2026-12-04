import { useState } from "react";
import { LogOut, Moon, Bell, Trash2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/useToast";
import { useNavigate } from "react-router-dom";

function Toggle({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      onClick={() => onChange(!checked)}
      className={`h-6 w-11 shrink-0 rounded-full transition-colors ${
        checked ? "bg-emerald-500" : "bg-white/10"
      }`}
    >
      <span
        className={`block h-5 w-5 translate-y-0.5 rounded-full bg-white shadow transition-transform ${
          checked ? "translate-x-5" : "translate-x-0.5"
        }`}
      />
    </button>
  );
}

export default function Settings() {
  const [notifications, setNotifications] = useState(true);
  const [emailUpdates, setEmailUpdates] = useState(false);
  const { logout } = useAuth();
  const { push } = useToast();
  const navigate = useNavigate();

  const clearLocalHistory = () => {
    Object.keys(localStorage)
      .filter((k) => k.startsWith("novamart_conversations_"))
      .forEach((k) => localStorage.removeItem(k));
    push("Local conversation history cleared.", "success");
  };

  return (
    <div className="max-w-2xl space-y-6">
      <Card>
        <CardContent className="space-y-5">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-neutral-100">
            <Moon className="h-4 w-4 text-emerald-400" /> Appearance
          </h3>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-neutral-200">Dark theme</p>
              <p className="text-xs text-neutral-500">NovaMart Support is dark-mode only, for now.</p>
            </div>
            <Toggle checked onChange={() => {}} />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="space-y-5">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-neutral-100">
            <Bell className="h-4 w-4 text-emerald-400" /> Notifications
          </h3>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-neutral-200">In-app notifications</p>
              <p className="text-xs text-neutral-500">Ticket status changes and replies.</p>
            </div>
            <Toggle checked={notifications} onChange={setNotifications} />
          </div>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-neutral-200">Email updates</p>
              <p className="text-xs text-neutral-500">Product news and support tips.</p>
            </div>
            <Toggle checked={emailUpdates} onChange={setEmailUpdates} />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="space-y-4">
          <h3 className="text-sm font-semibold text-neutral-100">Data</h3>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-neutral-200">Clear local chat history</p>
              <p className="text-xs text-neutral-500">
                Removes conversations stored on this device only.
              </p>
            </div>
            <Button size="sm" variant="secondary" onClick={clearLocalHistory}>
              <Trash2 className="h-3.5 w-3.5" /> Clear
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="flex items-center justify-between">
          <div>
            <p className="text-sm text-neutral-200">Sign out</p>
            <p className="text-xs text-neutral-500">End your current session on this device.</p>
          </div>
          <Button
            size="sm"
            variant="danger"
            onClick={() => {
              logout();
              navigate("/login");
            }}
          >
            <LogOut className="h-3.5 w-3.5" /> Log out
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
