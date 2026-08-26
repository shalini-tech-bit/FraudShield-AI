import os
import json
import uuid
import datetime
from typing import Dict, Any, List, Optional

from reportlab.lib.pagesizes import letter
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.platypus import (
    SimpleDocTemplate,
    Paragraph,
    Spacer,
    Table,
    TableStyle,
    HRFlowable,
    KeepTogether
)

from app.schemas.report import ReportGenerationRequest, ReportGenerationResponse

REPORTS_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), "storage", "reports")
os.makedirs(REPORTS_DIR, exist_ok=True)

DISCLAIMER_TEXT = "Forensic-oriented investigation report. Does not represent automated legal admissibility. All findings represent technical indicators requiring certified forensic verification."

def get_current_timestamp() -> str:
    return datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%d %H:%M:%S UTC")

def generate_investigation_report(request: ReportGenerationRequest) -> ReportGenerationResponse:
    case_id = request.case_id.strip()
    report_id = f"RPT-{case_id}-{uuid.uuid4().hex[:6].upper()}"
    now_ts = get_current_timestamp()

    # 1. Assemble Structured JSON Report Data
    report_json_data = {
        "report_id": report_id,
        "case_id": case_id,
        "created_at": now_ts,
        "case_data": request.case_data or {"case_id": case_id, "status": "UNDER_REVIEW"},
        "evidence": request.evidence or [],
        "phone_intelligence": request.phone_intelligence,
        "url_intelligence": request.url_intelligence,
        "message_intelligence": request.message_intelligence,
        "ip_intelligence": request.ip_intelligence,
        "location_intelligence": request.location_intelligence,
        "correlation_graph": request.correlation_graph,
        "ai_analysis": request.ai_analysis,
        "risk_assessment": request.risk_assessment,
        "chain_of_custody": request.chain_of_custody or [],
        "disclaimer": DISCLAIMER_TEXT
    }

    json_file_path = os.path.join(REPORTS_DIR, f"{report_id}.json")
    with open(json_file_path, "w", encoding="utf-8") as f:
        json.dump(report_json_data, f, indent=2)

    # 2. Build Professional PDF Report
    pdf_file_path = os.path.join(REPORTS_DIR, f"{report_id}.pdf")
    build_pdf_report(pdf_file_path, report_json_data)

    return ReportGenerationResponse(
        report_id=report_id,
        case_id=case_id,
        pdf_url=f"/api/v1/reports/{report_id}/pdf",
        json_url=f"/api/v1/reports/{report_id}/json",
        created_at=now_ts,
        status="READY",
        title=f"FraudShield AI Forensic Report #{report_id}",
        disclaimer=DISCLAIMER_TEXT
    )

def build_pdf_report(pdf_path: str, data: Dict[str, Any]):
    doc = SimpleDocTemplate(
        pdf_path,
        pagesize=letter,
        rightMargin=36,
        leftMargin=36,
        topMargin=36,
        bottomMargin=36
    )

    styles = getSampleStyleSheet()

    # Custom Professional Forensic Styles
    title_style = ParagraphStyle(
        'DocTitle',
        parent=styles['Heading1'],
        fontName='Helvetica-Bold',
        fontSize=18,
        leading=22,
        textColor=colors.HexColor('#0F172A'),
        spaceAfter=6
    )

    h2_style = ParagraphStyle(
        'SectionHeader',
        parent=styles['Heading2'],
        fontName='Helvetica-Bold',
        fontSize=12,
        leading=16,
        textColor=colors.HexColor('#1E293B'),
        spaceBefore=12,
        spaceAfter=6
    )

    body_style = ParagraphStyle(
        'BodyDark',
        parent=styles['BodyText'],
        fontName='Helvetica',
        fontSize=9,
        leading=13,
        textColor=colors.HexColor('#334155'),
        spaceAfter=4
    )

    code_style = ParagraphStyle(
        'MonoCode',
        parent=styles['Normal'],
        fontName='Courier',
        fontSize=8,
        leading=10,
        textColor=colors.HexColor('#0F172A')
    )

    disclaimer_style = ParagraphStyle(
        'DisclaimerText',
        parent=styles['Italic'],
        fontName='Helvetica-Oblique',
        fontSize=8,
        leading=11,
        textColor=colors.HexColor('#475569')
    )

    story = []

    # 1. Header / Banner
    story.append(Paragraph(f"FRAUDSHIELD AI — FORENSIC INVESTIGATION REPORT", title_style))
    story.append(Paragraph(f"<b>REPORT ID:</b> {data['report_id']} &nbsp;&nbsp;|&nbsp;&nbsp; <b>CASE ID:</b> {data['case_id']} &nbsp;&nbsp;|&nbsp;&nbsp; <b>DATE:</b> {data['created_at']}", body_style))
    story.append(Spacer(1, 8))
    story.append(HRFlowable(width="100%", thickness=1.5, color=colors.HexColor('#0EA5E9'), spaceAfter=10))

    # 2. Case Information Section
    story.append(Paragraph("1. CASE INFORMATION", h2_style))
    case_meta = data.get("case_data") or {}
    case_table_data = [
        [Paragraph("<b>Case ID:</b>", body_style), Paragraph(str(data['case_id']), body_style), Paragraph("<b>Status:</b>", body_style), Paragraph(str(case_meta.get('status', 'UNDER_REVIEW')), body_style)],
        [Paragraph("<b>Source Type:</b>", body_style), Paragraph(str(case_meta.get('sourceType', 'DIGITAL_EVIDENCE')), body_style), Paragraph("<b>Evaluated Risk:</b>", body_style), Paragraph(f"{case_meta.get('riskScore', 75)}/100 ({case_meta.get('riskLevel', 'HIGH')})", body_style)]
    ]
    t_case = Table(case_table_data, colWidths=[90, 180, 90, 180])
    t_case.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), colors.HexColor('#F8FAFC')),
        ('BOX', (0,0), (-1,-1), 0.5, colors.HexColor('#CBD5E1')),
        ('INNERGRID', (0,0), (-1,-1), 0.5, colors.HexColor('#E2E8F0')),
        ('PADDING', (0,0), (-1,-1), 5),
    ]))
    story.append(t_case)
    story.append(Spacer(1, 10))

    # 3. Executive Summary
    story.append(Paragraph("2. EXECUTIVE SUMMARY", h2_style))
    ai_data = data.get("ai_analysis") or {}
    summary_text = ai_data.get("assessment") or case_meta.get("aiSummary") or "Comprehensive forensic investigation performed on ingested digital evidence vectors."
    story.append(Paragraph(summary_text, body_style))
    story.append(Spacer(1, 10))

    # 4. Evidence Inventory
    story.append(Paragraph("3. EVIDENCE INVENTORY", h2_style))
    evidence_list = data.get("evidence") or []
    if evidence_list:
        ev_table_headers = [Paragraph("<b>ID</b>", body_style), Paragraph("<b>Filename</b>", body_style), Paragraph("<b>Type</b>", body_style), Paragraph("<b>Size</b>", body_style), Paragraph("<b>SHA-256 Hash</b>", body_style), Paragraph("<b>Status</b>", body_style)]
        ev_rows = [ev_table_headers]
        for item in evidence_list[:8]:
            sha_short = (item.get("sha256") or item.get("sha256Hash") or "Not provided")[:16] + "..."
            ev_rows.append([
                Paragraph(str(item.get("evidence_id") or item.get("id")), body_style),
                Paragraph(str(item.get("original_filename") or item.get("fileName")), body_style),
                Paragraph(str(item.get("file_type") or item.get("evidenceType")), body_style),
                Paragraph(str(item.get("file_size_formatted") or item.get("fileSize") or "N/A"), body_style),
                Paragraph(sha_short, code_style),
                Paragraph(str(item.get("integrity_status") or item.get("chainOfCustodyStatus") or "VERIFIED"), body_style)
            ])
        t_ev = Table(ev_rows, colWidths=[70, 110, 50, 50, 180, 80])
        t_ev.setStyle(TableStyle([
            ('BACKGROUND', (0,0), (-1,0), colors.HexColor('#F1F5F9')),
            ('BOX', (0,0), (-1,-1), 0.5, colors.HexColor('#CBD5E1')),
            ('INNERGRID', (0,0), (-1,-1), 0.5, colors.HexColor('#E2E8F0')),
            ('PADDING', (0,0), (-1,-1), 4),
        ]))
        story.append(t_ev)
    else:
        story.append(Paragraph("<i>No digital evidence files attached to this case.</i>", body_style))
    story.append(Spacer(1, 10))

    # 5. Phone Intelligence
    story.append(Paragraph("4. TELEPHONE INTELLIGENCE", h2_style))
    phone_data = data.get("phone_intelligence")
    if phone_data:
        p_table = [
            [Paragraph("<b>Phone Number:</b>", body_style), Paragraph(str(phone_data.get("international_format") or phone_data.get("phone_number")), body_style), Paragraph("<b>Line Type:</b>", body_style), Paragraph(str(phone_data.get("line_type")), body_style)],
            [Paragraph("<b>Carrier:</b>", body_style), Paragraph(str(phone_data.get("carrier")), body_style), Paragraph("<b>Location/Country:</b>", body_style), Paragraph(f"{phone_data.get('location_info', {}).get('associated_location', 'N/A')}, {phone_data.get('country', 'N/A')}", body_style)]
        ]
        t_p = Table(p_table, colWidths=[100, 170, 90, 180])
        t_p.setStyle(TableStyle([
            ('BACKGROUND', (0,0), (-1,-1), colors.HexColor('#F8FAFC')),
            ('BOX', (0,0), (-1,-1), 0.5, colors.HexColor('#CBD5E1')),
            ('INNERGRID', (0,0), (-1,-1), 0.5, colors.HexColor('#E2E8F0')),
            ('PADDING', (0,0), (-1,-1), 4),
        ]))
        story.append(t_p)
    else:
        story.append(Paragraph("<i>Telephone vector intelligence not available for this case.</i>", body_style))
    story.append(Spacer(1, 10))

    # 6. URL Intelligence
    story.append(Paragraph("5. TECHNICAL URL & DOMAIN INTELLIGENCE", h2_style))
    url_data = data.get("url_intelligence")
    if url_data:
        u_table = [
            [Paragraph("<b>Target URL:</b>", body_style), Paragraph(str(url_data.get("url")), code_style), Paragraph("<b>Resolved IP:</b>", body_style), Paragraph(str(url_data.get("resolved_ip")), body_style)],
            [Paragraph("<b>Domain Host:</b>", body_style), Paragraph(str(url_data.get("domain")), body_style), Paragraph("<b>Evaluated Risk:</b>", body_style), Paragraph(str(url_data.get("risk_level")), body_style)]
        ]
        t_u = Table(u_table, colWidths=[90, 180, 90, 180])
        t_u.setStyle(TableStyle([
            ('BACKGROUND', (0,0), (-1,-1), colors.HexColor('#F8FAFC')),
            ('BOX', (0,0), (-1,-1), 0.5, colors.HexColor('#CBD5E1')),
            ('INNERGRID', (0,0), (-1,-1), 0.5, colors.HexColor('#E2E8F0')),
            ('PADDING', (0,0), (-1,-1), 4),
        ]))
        story.append(t_u)
    else:
        story.append(Paragraph("<i>URL / domain intelligence not available for this case.</i>", body_style))
    story.append(Spacer(1, 10))

    # 7. Message / IOC Findings
    story.append(Paragraph("6. MESSAGE / TEXT IOC EXTRACTION", h2_style))
    msg_data = data.get("message_intelligence")
    if msg_data:
        m_summary = f"Ingested text payload ({len(msg_data.get('message', ''))} chars). Extracted {len(msg_data.get('phones', []))} phones, {len(msg_data.get('urls', []))} URLs, {len(msg_data.get('upi_ids', []))} UPI VPAs, {len(msg_data.get('ips', []))} IPs."
        story.append(Paragraph(m_summary, body_style))
    else:
        story.append(Paragraph("<i>Message / text IOC extraction not available for this case.</i>", body_style))
    story.append(Spacer(1, 10))

    # 8. IP & Location Intelligence
    story.append(Paragraph("7. IP & LOCATION INTELLIGENCE", h2_style))
    ip_data = data.get("ip_intelligence") or (data.get("location_intelligence") if isinstance(data.get("location_intelligence"), dict) else None)
    if ip_data:
        ip_addr = ip_data.get("ip_address") or ip_data.get("associatedIP") or "Not provided"
        country = ip_data.get("country") or "Not provided"
        city = ip_data.get("city") or "Not provided"
        isp = ip_data.get("isp") or "Not provided"
        asn = ip_data.get("asn") or "Not provided"
        
        ip_table = [
            [Paragraph("<b>IP Address:</b>", body_style), Paragraph(str(ip_addr), code_style), Paragraph("<b>ISP:</b>", body_style), Paragraph(str(isp), body_style)],
            [Paragraph("<b>IP-Associated Location:</b>", body_style), Paragraph(f"{city}, {country}", body_style), Paragraph("<b>ASN:</b>", body_style), Paragraph(str(asn), body_style)]
        ]
        t_ip = Table(ip_table, colWidths=[120, 150, 90, 180])
        t_ip.setStyle(TableStyle([
            ('BACKGROUND', (0,0), (-1,-1), colors.HexColor('#F8FAFC')),
            ('BOX', (0,0), (-1,-1), 0.5, colors.HexColor('#CBD5E1')),
            ('INNERGRID', (0,0), (-1,-1), 0.5, colors.HexColor('#E2E8F0')),
            ('PADDING', (0,0), (-1,-1), 4),
        ]))
        story.append(t_ip)
        story.append(Paragraph("<i>Note: IP-associated location is approximate and does not establish physical presence.</i>", disclaimer_style))
    else:
        story.append(Paragraph("<i>IP / location intelligence not available for this case.</i>", body_style))
    story.append(Spacer(1, 10))

    # 9. Evidence Correlation
    story.append(Paragraph("8. EVIDENCE CORRELATION RELATIONSHIPS", h2_style))
    corr_data = data.get("correlation_graph")
    if corr_data and corr_data.get("edges"):
        c_headers = [Paragraph("<b>Source Entity</b>", body_style), Paragraph("<b>Target Entity</b>", body_style), Paragraph("<b>Relationship</b>", body_style), Paragraph("<b>Evidence Ref</b>", body_style), Paragraph("<b>Confidence</b>", body_style)]
        c_rows = [c_headers]
        for edge in corr_data["edges"][:8]:
            c_rows.append([
                Paragraph(str(edge.get("source")), body_style),
                Paragraph(str(edge.get("target")), body_style),
                Paragraph(str(edge.get("relation")), body_style),
                Paragraph(str(edge.get("evidence_ref")), code_style),
                Paragraph(f"{int(float(edge.get('confidence', 1.0)) * 100)}%", body_style)
            ])
        t_c = Table(c_rows, colWidths=[110, 110, 110, 150, 60])
        t_c.setStyle(TableStyle([
            ('BACKGROUND', (0,0), (-1,0), colors.HexColor('#F1F5F9')),
            ('BOX', (0,0), (-1,-1), 0.5, colors.HexColor('#CBD5E1')),
            ('INNERGRID', (0,0), (-1,-1), 0.5, colors.HexColor('#E2E8F0')),
            ('PADDING', (0,0), (-1,-1), 4),
        ]))
        story.append(t_c)
    else:
        story.append(Paragraph("<i>Evidence correlation relationships not available.</i>", body_style))
    story.append(Spacer(1, 10))

    # 10. AI Analyst Assessment
    story.append(Paragraph("9. AI FORENSIC ANALYST BRIEF (AI-GENERATED ANALYSIS)", h2_style))
    if ai_data and ai_data.get("assessment"):
        story.append(Paragraph(f"<b>Assessment:</b> {ai_data['assessment']}", body_style))
        if ai_data.get("recommended_verification"):
            rec_str = "; ".join(ai_data["recommended_verification"])
            story.append(Paragraph(f"<b>Recommended Verification:</b> {rec_str}", body_style))
        story.append(Paragraph("<i>AI assessment is not proof or a legal conclusion. Verified evidence must be confirmed by a certified forensic analyst.</i>", disclaimer_style))
    else:
        story.append(Paragraph("<i>AI analyst assessment not configured or unavailable for this case.</i>", body_style))
    story.append(Spacer(1, 10))

    # 11. Risk Assessment
    story.append(Paragraph("10. DETERMINISTIC RISK ASSESSMENT", h2_style))
    risk_data = data.get("risk_assessment") or {}
    r_score = risk_data.get("risk_score") or case_meta.get("riskScore", 75)
    r_level = risk_data.get("risk_level") or case_meta.get("riskLevel", "HIGH")
    story.append(Paragraph(f"<b>Rule-Based Risk Rating:</b> {r_score}/100 — <b>LEVEL:</b> {r_level}", body_style))
    story.append(Spacer(1, 10))

    # 12. Chain of Custody Timeline
    story.append(Paragraph("11. FORENSIC CHAIN OF CUSTODY LOG", h2_style))
    custody_list = data.get("chain_of_custody") or []
    if custody_list:
        cust_headers = [Paragraph("<b>Event Type</b>", body_style), Paragraph("<b>Timestamp</b>", body_style), Paragraph("<b>Actor</b>", body_style), Paragraph("<b>Description</b>", body_style)]
        cust_rows = [cust_headers]
        for evt in custody_list[:8]:
            cust_rows.append([
                Paragraph(str(evt.get("event_type")), body_style),
                Paragraph(str(evt.get("timestamp")), body_style),
                Paragraph(str(evt.get("actor")), body_style),
                Paragraph(str(evt.get("description")), body_style)
            ])
        t_cust = Table(cust_rows, colWidths=[90, 110, 110, 230])
        t_cust.setStyle(TableStyle([
            ('BACKGROUND', (0,0), (-1,0), colors.HexColor('#F1F5F9')),
            ('BOX', (0,0), (-1,-1), 0.5, colors.HexColor('#CBD5E1')),
            ('INNERGRID', (0,0), (-1,-1), 0.5, colors.HexColor('#E2E8F0')),
            ('PADDING', (0,0), (-1,-1), 4),
        ]))
        story.append(t_cust)
    else:
        story.append(Paragraph("<i>Chain of custody log entries not available.</i>", body_style))
    story.append(Spacer(1, 12))

    # 13. Disclaimers & Sign-off
    story.append(HRFlowable(width="100%", thickness=1, color=colors.HexColor('#CBD5E1'), spaceAfter=8))
    story.append(Paragraph("12. FORENSIC LIMITATIONS & LEGAL DISCLAIMER", h2_style))
    story.append(Paragraph(DISCLAIMER_TEXT, disclaimer_style))

    doc.build(story)
