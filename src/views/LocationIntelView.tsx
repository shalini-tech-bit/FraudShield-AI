import React from 'react';
import {
  MapPin,
  Info,
  Radio,
  Globe,
  Compass,
  CheckCircle,
  Network,
  AlertTriangle,
  Server
} from 'lucide-react';
import { useInvestigation } from '../context/InvestigationContext';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';

export const LocationIntelView: React.FC = () => {
  const { activeCase } = useInvestigation();
  const ipIntel = activeCase?.ipIntel;
  const currentIntel = activeCase?.locationIntel;

  const hasLocation = Boolean(ipIntel?.valid || currentIntel);
  const countryDisplay = ipIntel?.country || currentIntel?.country || 'Location unavailable';
  const cityDisplay = ipIntel?.city || currentIntel?.city || 'Location unavailable';
  const regionDisplay = ipIntel?.region || currentIntel?.region || 'Location unavailable';
  const ipDisplay = ipIntel?.ip_address || currentIntel?.associatedIP || 'Unavailable';

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* 3D Privacy & Location Boundaries Banner */}
      <div className="panel-3d rounded-xl p-4 border border-amber-500/40 bg-amber-950/30 flex items-start gap-3 text-xs text-amber-200 font-mono shadow-xl">
        <Info className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="font-bold uppercase tracking-wider text-amber-300">
            IP & LOCATION INTELLIGENCE BOUNDARIES
          </p>
          <p className="font-sans leading-relaxed text-amber-200/90 text-xs">
            IP geolocation is approximate and does not establish physical presence. Information is derived from network routing hops, domain WHOIS IP resolvers, ISP Autonomous Systems, and cellular gateway metadata. A phone number or IP address alone does not yield a person's exact physical address or live GPS location.
          </p>
        </div>
      </div>

      {/* Main Grid: IP Intelligence & Map Viewport */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: IP & Location Parameters */}
        <div className="space-y-6">
          <Card
            title={
              <span className="flex items-center gap-2 text-soc-accent">
                <Network className="w-4 h-4" /> IP & LOCATION INTELLIGENCE
              </span>
            }
            subtitle="Provider-verified IP & geographic metadata"
          >
            {hasLocation ? (
              <div className="space-y-4 font-mono text-xs">
                {/* Confidence Meter */}
                <div className="p-3 bg-soc-panelHeader rounded border border-soc-border space-y-2">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-soc-textMuted uppercase">LOCATION CONFIDENCE:</span>
                    <span className="font-bold text-cyan-400 text-sm">
                      {ipIntel ? `${Math.round(ipIntel.confidence * 100)}%` : `${currentIntel?.confidenceScore}%`}
                    </span>
                  </div>
                  <div className="h-2.5 bg-slate-900 rounded-full overflow-hidden p-0.5 border border-slate-800">
                    <div
                      className="h-full bg-gradient-to-r from-cyan-500 to-sky-400 rounded-full"
                      style={{ width: `${ipIntel ? ipIntel.confidence * 100 : currentIntel?.confidenceScore}%` }}
                    />
                  </div>
                  <span className="text-[10px] text-soc-textMuted block text-right">
                    Classification: Approximate IP-associated location
                  </span>
                </div>

                {/* Technical IP & Location Fields */}
                <div className="space-y-3 pt-1">
                  <div className="flex items-center justify-between py-2 border-b border-soc-border">
                    <span className="text-soc-textMuted">IP Address:</span>
                    <span className="font-bold text-cyan-300 font-mono">{ipDisplay}</span>
                  </div>

                  <div className="flex items-center justify-between py-2 border-b border-soc-border">
                    <span className="text-soc-textMuted">IP Protocol Version:</span>
                    <span className="font-bold text-slate-100">{ipIntel?.version || 'IPv4'}</span>
                  </div>

                  <div className="flex items-center justify-between py-2 border-b border-soc-border">
                    <span className="text-soc-textMuted">Country:</span>
                    <span className="font-bold text-slate-100">{countryDisplay}</span>
                  </div>

                  <div className="flex items-center justify-between py-2 border-b border-soc-border">
                    <span className="text-soc-textMuted">Region:</span>
                    <span className="font-bold text-slate-100">{regionDisplay}</span>
                  </div>

                  <div className="flex items-center justify-between py-2 border-b border-soc-border">
                    <span className="text-soc-textMuted">City:</span>
                    <span className="font-bold text-slate-100">{cityDisplay}</span>
                  </div>

                  <div className="flex items-center justify-between py-2 border-b border-soc-border">
                    <span className="text-soc-textMuted">Timezone:</span>
                    <span className="font-bold text-slate-300">{ipIntel?.timezone || 'Asia/Kolkata'}</span>
                  </div>

                  <div className="flex items-center justify-between py-2 border-b border-soc-border">
                    <span className="text-soc-textMuted">ISP Provider:</span>
                    <span className="font-bold text-slate-200 truncate max-w-[170px]" title={ipIntel?.isp || currentIntel?.isp}>{ipIntel?.isp || currentIntel?.isp || 'Unknown ISP'}</span>
                  </div>

                  <div className="flex items-center justify-between py-2 border-b border-soc-border">
                    <span className="text-soc-textMuted">Organization:</span>
                    <span className="font-bold text-slate-300 truncate max-w-[170px]">{ipIntel?.organization || 'Network Infrastructure'}</span>
                  </div>

                  <div className="flex items-center justify-between py-2 border-b border-soc-border">
                    <span className="text-soc-textMuted">Autonomous System (ASN):</span>
                    <span className="font-bold text-indigo-300">{ipIntel?.asn || currentIntel?.asn || 'N/A'}</span>
                  </div>

                  <div className="flex items-center justify-between py-2 border-b border-soc-border">
                    <span className="text-soc-textMuted">Source Provider:</span>
                    <span className="font-bold text-purple-300 text-[11px]">{ipIntel?.source || 'FraudShield IP Engine'}</span>
                  </div>
                </div>

                {/* Warnings Section */}
                {ipIntel?.warnings && ipIntel.warnings.length > 0 && (
                  <div className="p-2.5 bg-amber-950/30 rounded border border-amber-500/30 text-[11px] text-amber-300 space-y-1">
                    <span className="font-bold block uppercase flex items-center gap-1 text-[10px]">
                      <AlertTriangle className="w-3 h-3 text-amber-400" /> PROVIDER WARNINGS:
                    </span>
                    {ipIntel.warnings.map((w, idx) => (
                      <p key={idx} className="font-sans text-amber-200/90">{w}</p>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="p-4 bg-slate-900 rounded border border-slate-800 text-center font-mono text-xs text-soc-textMuted space-y-1">
                <span className="font-bold text-slate-300 block">Location unavailable.</span>
                <p className="font-sans text-[11px] text-soc-textMuted">No valid IP address extracted from submitted evidence.</p>
              </div>
            )}
          </Card>
        </div>

        {/* Right 2 Cols: Holographic Radar / Map Viewport */}
        <div className="lg:col-span-2">
          <Card
            title={
              <div className="flex items-center justify-between w-full">
                <span className="flex items-center gap-2">
                  <Compass className="w-4 h-4 text-soc-accent" />
                  Approximate IP-Associated Location Viewport
                </span>
                <span className="text-[10px] font-mono text-soc-accent bg-cyan-500/10 px-2.5 py-0.5 rounded border border-cyan-500/30 font-bold">
                  APPROXIMATE / CONFIDENCE-BASED
                </span>
              </div>
            }
            bodyClassName="p-0"
            className="panel-3d"
          >
            {/* Map Container Viewport */}
            <div className="relative h-[520px] bg-soc-bg hologram-grid overflow-hidden border-b border-soc-border flex flex-col justify-between p-6">
              {/* Radar Grid Graphic Elements */}
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-25">
                <div className="w-[420px] h-[420px] rounded-full border border-soc-accent animate-pulse" />
                <div className="w-[280px] h-[280px] rounded-full border border-dashed border-cyan-400 absolute animate-spin" style={{ animationDuration: '40s' }} />
                <div className="w-[120px] h-[120px] rounded-full border border-cyan-400 absolute" />
              </div>

              {/* Map Header Overlay */}
              <div className="relative z-10 flex items-center justify-between font-mono text-xs bg-soc-panel/90 backdrop-blur p-3 rounded-lg border border-soc-border max-w-md">
                <div className="flex items-center gap-2">
                  <Radio className="w-4 h-4 text-soc-accent animate-pulse" />
                  <div>
                    <span className="font-bold text-slate-100 block">
                      {hasLocation ? `${cityDisplay}, ${countryDisplay}` : 'Location unavailable'}
                    </span>
                    <span className="text-[10px] text-soc-textMuted">
                      Approximate IP-associated location
                    </span>
                  </div>
                </div>

                {hasLocation && (
                  <Badge variant="cyan" size="sm">
                    {ipIntel ? `${Math.round(ipIntel.confidence * 100)}%` : `${currentIntel?.confidenceScore}%`} CONFIDENCE
                  </Badge>
                )}
              </div>

              {/* Center Point Marker */}
              {hasLocation ? (
                <div className="relative z-10 my-auto mx-auto flex flex-col items-center">
                  <div className="relative flex items-center justify-center">
                    <div className="w-16 h-16 rounded-full bg-cyan-500/20 border border-cyan-400 animate-ping absolute" />
                    <div className="w-10 h-10 rounded-full bg-cyan-950 border-2 border-soc-accent flex items-center justify-center text-soc-accent shadow-[0_0_25px_rgba(0,240,255,0.7)]">
                      <MapPin className="w-5 h-5" />
                    </div>
                  </div>

                  <div className="mt-3.5 bg-soc-panel/95 backdrop-blur border border-soc-accent/50 px-4 py-2 rounded text-center font-mono text-xs shadow-lg space-y-0.5">
                    <span className="text-soc-accent font-bold block">APPROXIMATE IP-ASSOCIATED LOCATION</span>
                    <span className="text-[11px] text-slate-200 block">
                      {cityDisplay}, {countryDisplay}
                    </span>
                    <span className="text-[10px] text-cyan-300 font-mono block">
                      IP: {ipDisplay}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="relative z-10 my-auto mx-auto font-mono text-xs text-soc-textMuted bg-soc-panel/90 p-4 rounded border border-soc-border text-center">
                  Location unavailable.
                </div>
              )}

              {/* Map Footer Metadata Legend */}
              <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] bg-soc-panel/90 backdrop-blur p-3 rounded-lg border border-soc-border text-soc-textMuted">
                <div className="flex items-center gap-4">
                  <span>LAT: <strong className="text-slate-200">{ipIntel?.latitude ?? currentIntel?.approximateCoords?.lat ?? 'N/A'}</strong></span>
                  <span>LNG: <strong className="text-slate-200">{ipIntel?.longitude ?? currentIntel?.approximateCoords?.lng ?? 'N/A'}</strong></span>
                  <span>ASN: <strong className="text-slate-200">{ipIntel?.asn || currentIntel?.asn || 'N/A'}</strong></span>
                </div>

                <span className="text-amber-400 text-[10px] font-sans">
                  * IP geolocation is approximate and does not establish physical presence.
                </span>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
