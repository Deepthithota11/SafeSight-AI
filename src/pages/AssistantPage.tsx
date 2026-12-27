import { useState } from 'react';
import { Bot, Send, User, Sparkles, Camera, AlertTriangle, Eye, Activity, ScrollText } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { Card, CardHeader, Badge } from '@/components/ui/Badge';
import { PageHeader } from '@/components/layout/DashboardLayout';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

export function AssistantPage() {
  const { cameras, alerts, incidents, auditLogs, sessions, securityScore, offlineCameraCount } = useApp();
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', content: "Hello! I'm the SafeSight Security Assistant. I can answer questions about your current security status using live demo data. Try one of the suggested questions below." }
  ]);
  const [input, setInput] = useState('');

  const generateResponse = (question: string): string => {
    const q = question.toLowerCase();
    const offlineCams = cameras.filter((c) => c.status === 'offline' || c.status === 'disabled' || c.status === 'tamper_detected');
    const activeAlerts = alerts.filter((a) => a.status === 'new' || a.status === 'acknowledged' || a.status === 'investigating');
    const highRiskIncidents = incidents.filter((i) => i.riskScore >= 71 && i.status !== 'resolved');
    const activeSessions = sessions.filter((s) => !s.endTime);
    const recentLogs = auditLogs.slice(0, 5);

    if (q.includes('offline') || q.includes('camera') && q.includes('down')) {
      if (offlineCams.length === 0) {
        return `All ${cameras.length} cameras are currently online. Security coverage is active. Security Score: ${securityScore}/100.`;
      }
      return `${offlineCams.length} ${offlineCams.length === 1 ? 'camera is' : 'cameras are'} currently offline: ${offlineCams.map((c) => c.name).join(', ')}. Security coverage is reduced. Security Score: ${securityScore}/100.`;
    }

    if (q.includes('high-risk') || q.includes('high risk') || q.includes('serious')) {
      if (highRiskIncidents.length === 0) return 'There are no unresolved high-risk incidents at this time.';
      return `There ${highRiskIncidents.length === 1 ? 'is' : 'are'} ${highRiskIncidents.length} unresolved high-risk ${highRiskIncidents.length === 1 ? 'incident' : 'incidents'}: ${highRiskIncidents.map((i) => `${i.id} (${i.cameraName}, risk ${i.riskScore}/100)`).join('; ')}.`;
    }

    if (q.includes('alert') && q.includes('active')) {
      if (activeAlerts.length === 0) return 'There are no active alerts at this time.';
      return `There ${activeAlerts.length === 1 ? 'is' : 'are'} ${activeAlerts.length} active ${activeAlerts.length === 1 ? 'alert' : 'alerts'}: ${activeAlerts.map((a) => `${a.id} — ${a.event} at ${a.cameraName} (Risk: ${a.riskScore}/100)`).join('; ')}.`;
    }

    if (q.includes('viewing') || q.includes('who') && q.includes('camera') || q.includes('session')) {
      if (activeSessions.length === 0) return 'No one is currently viewing cameras.';
      return `${activeSessions.length} ${activeSessions.length === 1 ? 'user is' : 'users are'} currently viewing cameras: ${activeSessions.map((s) => `${s.userName} (${s.userRole}) on ${s.cameraName} via ${s.device}`).join('; ')}.`;
    }

    if (q.includes('happened') || q.includes('today') || q.includes('recent') || q.includes('event')) {
      return `Recent security events (${recentLogs.length} most recent): ${recentLogs.map((l) => `${l.actor} ${l.action.replace(/_/g, ' ')} ${l.resource} (${l.result})`).join('; ')}. Security Score: ${securityScore}/100.`;
    }

    if (q.includes('security score') || q.includes('score')) {
      return `The current Security Score is ${securityScore}/100. This is based on camera uptime, offline cameras (${offlineCameraCount}), unresolved incidents (${incidents.filter((i) => i.status !== 'resolved').length}), and unauthorized access attempts (${auditLogs.filter((l) => l.action === 'unauthorized_access_attempt').length}).`;
    }

    if (q.includes('camera') && (q.includes('status') || q.includes('health'))) {
      return `Camera Health Summary: ${cameras.filter((c) => c.status === 'protected').length} protected, ${offlineCams.length} offline. ${cameras.map((c) => `${c.name}: ${c.status} (${c.uptime}% uptime)`).join('; ')}.`;
    }

    return `I can help with questions about cameras, alerts, incidents, security score, viewing sessions, and recent events. Try asking: "Which cameras are offline?", "Show high-risk incidents", or "What alerts are active?"`;
  };

  const handleSend = (text?: string) => {
    const msg = text || input;
    if (!msg.trim()) return;
    const response = generateResponse(msg);
    setMessages((m) => [...m, { role: 'user', content: msg }, { role: 'assistant', content: response }]);
    setInput('');
  };

  const suggestions = [
    'What happened today?',
    'Show high-risk incidents.',
    'Which cameras are offline?',
    'Who is viewing cameras?',
    'What alerts are active?',
    'Show recent security events.',
  ];

  return (
    <div>
      <PageHeader title="Security Assistant" subtitle="Ask questions about your current security status — powered by live demo data" />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chat */}
        <Card className="lg:col-span-2">
          <CardHeader title="Chat" subtitle="Deterministic responses based on current demo state" icon={<Bot size={18} />} />
          <div className="flex flex-col h-[500px]">
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.map((m, i) => (
                <div key={i} className={`flex items-start gap-3 ${m.role === 'user' ? 'flex-row-reverse' : ''}`}>
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                    m.role === 'user' ? 'bg-blue-600' : 'bg-gradient-to-br from-blue-500 to-blue-700'
                  }`}>
                    {m.role === 'user' ? <User size={16} className="text-white" /> : <Bot size={16} className="text-white" />}
                  </div>
                  <div className={`max-w-[80%] p-3 rounded-2xl ${
                    m.role === 'user' ? 'bg-blue-600 text-white' : 'bg-slate-50 text-slate-700'
                  }`}>
                    <p className="text-sm">{m.content}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="border-t border-slate-100 p-3 flex items-center gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                placeholder="Ask a security question..."
                className="flex-1 px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400"
              />
              <button
                onClick={() => handleSend()}
                className="p-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
              >
                <Send size={18} />
              </button>
            </div>
          </div>
        </Card>

        {/* Suggestions */}
        <Card>
          <CardHeader title="Suggested Questions" subtitle="Click to ask" icon={<Sparkles size={18} />} />
          <div className="p-3 space-y-2">
            {suggestions.map((s) => (
              <button
                key={s}
                onClick={() => handleSend(s)}
                className="w-full text-left p-3 rounded-lg bg-slate-50 hover:bg-blue-50 transition-colors text-sm text-slate-700 hover:text-blue-700"
              >
                {s}
              </button>
            ))}
          </div>
          <div className="p-4 border-t border-slate-100">
            <h4 className="text-xs font-semibold text-slate-600 mb-3">Quick Stats</h4>
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-500 flex items-center gap-1.5"><Camera size={12} /> Cameras Online</span>
                <span className="font-semibold text-slate-700">{cameras.length - offlineCameraCount}/{cameras.length}</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-500 flex items-center gap-1.5"><AlertTriangle size={12} /> Active Alerts</span>
                <span className="font-semibold text-slate-700">{alerts.filter((a) => a.status !== 'resolved').length}</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-500 flex items-center gap-1.5"><Eye size={12} /> Live Sessions</span>
                <span className="font-semibold text-slate-700">{sessions.filter((s) => !s.endTime).length}</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-500 flex items-center gap-1.5"><Activity size={12} /> Security Score</span>
                <span className="font-semibold text-slate-700">{securityScore}/100</span>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
