import logging
from typing import Dict, Any, List, Optional
from app.schemas.correlation import (
    CorrelationNode,
    CorrelationEdge,
    CorrelationRequest,
    CorrelationGraphResponse
)

logger = logging.getLogger("fraudshield.correlation_engine")

def correlate_case_evidence(request: CorrelationRequest) -> CorrelationGraphResponse:
    case_id = request.case_id.strip()
    nodes_map: Dict[str, CorrelationNode] = {}
    edges: List[CorrelationEdge] = []
    insights: List[str] = []

    # 1. Root Case Node
    case_node_id = f"node-case-{case_id}"
    nodes_map[case_node_id] = CorrelationNode(
        id=case_node_id,
        label=f"Case #{case_id}",
        type="CASE",
        details="Forensic Investigation Case File",
        risk_level="HIGH"
    )

    phone_node_id: Optional[str] = None
    url_node_id: Optional[str] = None
    ip_node_id: Optional[str] = None
    loc_node_id: Optional[str] = None

    # 2. Correlate Phone Intelligence
    if request.phone_data and isinstance(request.phone_data, dict):
        p_data = request.phone_data
        phone_num = p_data.get("phone_number") or p_data.get("international_format")
        if phone_num:
            phone_node_id = f"node-phone-{phone_num.replace(' ', '')}"
            nodes_map[phone_node_id] = CorrelationNode(
                id=phone_node_id,
                label=p_data.get("international_format") or phone_num,
                type="PHONE",
                details=f"E.164 ITU Validated ({p_data.get('line_type', 'PHONE')})",
                risk_level="HIGH" if p_data.get("line_type") == "VOIP" else "MEDIUM"
            )

            # Case -> Phone Edge
            edges.append(CorrelationEdge(
                source=case_node_id,
                target=phone_node_id,
                relation="INGESTED_PHONE",
                evidence_ref=f"EVD-PHONE-{case_id}",
                confidence=1.0,
                reason="Phone number ingested into case file."
            ))
            insights.append(f"Phone vector {phone_num} linked to Case #{case_id}.")

            # Phone -> Carrier Node & Edge
            carrier = p_data.get("carrier")
            if carrier and carrier != "Unknown":
                carrier_node_id = f"node-carrier-{carrier.lower().replace(' ', '-')}"
                if carrier_node_id not in nodes_map:
                    nodes_map[carrier_node_id] = CorrelationNode(
                        id=carrier_node_id,
                        label=carrier,
                        type="CARRIER",
                        details="Telecom Infrastructure Provider",
                        risk_level="LOW"
                    )
                edges.append(CorrelationEdge(
                    source=phone_node_id,
                    target=carrier_node_id,
                    relation="REGISTERED_CARRIER",
                    evidence_ref=f"TELECOM_REGISTRY:{phone_num}",
                    confidence=0.95,
                    reason=f"Telecom provider registry resolved carrier to {carrier}."
                ))

            # Phone -> Location Node & Edge
            loc_info = p_data.get("location_info", {})
            assoc_loc = loc_info.get("associated_location") if isinstance(loc_info, dict) else None
            if assoc_loc and assoc_loc != "Unknown":
                loc_node_id = f"node-loc-{assoc_loc.lower().replace(' ', '-')}"
                if loc_node_id not in nodes_map:
                    nodes_map[loc_node_id] = CorrelationNode(
                        id=loc_node_id,
                        label=assoc_loc,
                        type="LOCATION",
                        details="Associated Geographic Region (Approximate / Confidence-based)",
                        risk_level="LOW"
                    )
                edges.append(CorrelationEdge(
                    source=phone_node_id,
                    target=loc_node_id,
                    relation="ASSOCIATED_LOCATION",
                    evidence_ref=f"ITU_COUNTRY_CODE:{p_data.get('country_code', 'IN')}",
                    confidence=0.85,
                    reason=f"E.164 country code mapped associated location to {assoc_loc}."
                ))

    # 3. Correlate URL Intelligence
    if request.url_data and isinstance(request.url_data, dict):
        u_data = request.url_data
        target_url = u_data.get("url")
        if target_url:
            url_node_id = f"node-url-{target_url}"
            hostname = u_data.get("hostname") or target_url
            url_risk = u_data.get("risk_level") or "HIGH"
            
            nodes_map[url_node_id] = CorrelationNode(
                id=url_node_id,
                label=hostname,
                type="URL",
                details=f"Scheme: {u_data.get('scheme', 'http')} | Path: {u_data.get('path', '/')}",
                risk_level=url_risk
            )

            # Case -> URL Edge
            edges.append(CorrelationEdge(
                source=case_node_id,
                target=url_node_id,
                relation="INGESTED_URL",
                evidence_ref=f"EVD-URL-{case_id}",
                confidence=1.0,
                reason="Phishing URL vector ingested into case file."
            ))
            insights.append(f"URL vector {hostname} linked to Case #{case_id}.")

            # URL -> Domain Node & Edge
            domain = u_data.get("domain")
            if domain and domain != "invalid":
                domain_node_id = f"node-domain-{domain}"
                if domain_node_id not in nodes_map:
                    nodes_map[domain_node_id] = CorrelationNode(
                        id=domain_node_id,
                        label=domain,
                        type="DOMAIN",
                        details=f"Registered TLD: .{u_data.get('tld', 'unknown')}",
                        risk_level=url_risk
                    )
                edges.append(CorrelationEdge(
                    source=url_node_id,
                    target=domain_node_id,
                    relation="HOSTED_ON_DOMAIN",
                    evidence_ref=f"URL_PARSER:{target_url}",
                    confidence=1.0,
                    reason=f"URL path hosted under root domain {domain}."
                ))

                # Domain -> IP Node & Edge
                resolved_ip = u_data.get("resolved_ip")
                if resolved_ip and resolved_ip != "UNAVAILABLE":
                    ip_node_id = f"node-ip-{resolved_ip}"
                    if ip_node_id not in nodes_map:
                        nodes_map[ip_node_id] = CorrelationNode(
                            id=ip_node_id,
                            label=resolved_ip,
                            type="IP",
                            details="DNS Resolved Gateway IP Address",
                            risk_level="MEDIUM"
                        )
                    edges.append(CorrelationEdge(
                        source=domain_node_id,
                        target=ip_node_id,
                        relation="RESOLVED_TO_IP",
                        evidence_ref=f"DNS_RECORD:{domain}",
                        confidence=0.95,
                        reason=f"DNS lookup resolved domain {domain} to IP {resolved_ip}."
                    ))
                    insights.append(f"Domain {domain} resolved to IP Address {resolved_ip}.")

    # 4. Correlate Extra Indicators (UPI, Email, IP)
    if request.extra_indicators and isinstance(request.extra_indicators, list):
        for ind in request.extra_indicators:
            if not isinstance(ind, dict):
                continue
            ind_type = str(ind.get("type", "")).upper()
            ind_val = str(ind.get("value", "")).strip()

            if not ind_val:
                continue

            if ind_type == "UPI":
                upi_node_id = f"node-upi-{ind_val}"
                if upi_node_id not in nodes_map:
                    nodes_map[upi_node_id] = CorrelationNode(
                        id=upi_node_id,
                        label=ind_val,
                        type="UPI",
                        details="Peer-to-Peer Financial VPA Handle",
                        risk_level="HIGH"
                    )
                edges.append(CorrelationEdge(
                    source=case_node_id,
                    target=upi_node_id,
                    relation="EXTRACTED_UPI_VPA",
                    evidence_ref=f"PAYLOAD_EXTRACT:{ind_val}",
                    confidence=1.0,
                    reason=f"Extracted UPI financial VPA handle {ind_val} from evidence payload."
                ))
                insights.append(f"UPI financial handle {ind_val} correlated to Case #{case_id}.")

            elif ind_type == "EMAIL":
                email_node_id = f"node-email-{ind_val}"
                if email_node_id not in nodes_map:
                    nodes_map[email_node_id] = CorrelationNode(
                        id=email_node_id,
                        label=ind_val,
                        type="EMAIL",
                        details="Extracted Sender/Lure Email Address",
                        risk_level="MEDIUM"
                    )
                edges.append(CorrelationEdge(
                    source=case_node_id,
                    target=email_node_id,
                    relation="EXTRACTED_EMAIL",
                    evidence_ref=f"HEADER_EXTRACT:{ind_val}",
                    confidence=1.0,
                    reason=f"Extracted email address {ind_val} from evidence headers."
                ))
                insights.append(f"Email address {ind_val} correlated to Case #{case_id}.")

            elif ind_type == "IP":
                ip_node_id = f"node-ip-{ind_val}"
                if ip_node_id not in nodes_map:
                    nodes_map[ip_node_id] = CorrelationNode(
                        id=ip_node_id,
                        label=ind_val,
                        type="IP",
                        details="Extracted IP Gateway Address",
                        risk_level="MEDIUM"
                    )
                edges.append(CorrelationEdge(
                    source=case_node_id,
                    target=ip_node_id,
                    relation="EXTRACTED_IP",
                    evidence_ref=f"PAYLOAD_EXTRACT:{ind_val}",
                    confidence=1.0,
                    reason=f"Extracted IP gateway address {ind_val} from evidence payload."
                ))
                insights.append(f"IP address {ind_val} correlated to Case #{case_id}.")

    # 5. Cross-Vector Evidence Correlator
    if phone_node_id and url_node_id:
        # Cross-link Phone and URL vectors as co-occurring case indicators
        edges.append(CorrelationEdge(
            source=phone_node_id,
            target=url_node_id,
            relation="CO_OCCURRING_INDICATOR",
            evidence_ref=f"CASE_CORRELATION:{case_id}",
            confidence=0.90,
            reason=f"Phone number and Phishing URL co-occurred within the same cyber fraud incident."
        ))
        insights.append("Direct correlation: Phone vector and URL vector co-occur in the same incident payload.")

    return CorrelationGraphResponse(
        case_id=case_id,
        total_nodes=len(nodes_map),
        total_edges=len(edges),
        nodes=list(nodes_map.values()),
        edges=edges,
        correlated_insights=insights
    )
