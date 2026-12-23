from reportlab.lib.pagesizes import A4
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.colors import HexColor
from reportlab.lib.units import mm
W,H=A4
dark=HexColor("#0A0A0A"); grey=HexColor("#444444"); red=HexColor("#B00020")
body=ParagraphStyle("b",fontName="Helvetica",fontSize=9.5,leading=13.5,textColor=grey,spaceAfter=6)
h2=ParagraphStyle("h2",fontName="Helvetica-Bold",fontSize=11,leading=14,textColor=dark,spaceBefore=8,spaceAfter=4)
def frame(title,sub,ref):
    def f(c,doc):
        c.saveState()
        c.setFillColor(dark); c.rect(0,H-100,W,100,fill=1,stroke=0)
        c.setFillColor(HexColor("#C6E848")); c.setFont("Helvetica-Bold",10); c.drawString(50,H-36,"OASIS ASSURANCE PARTNERS (FICTIONAL)")
        c.setFillColor(HexColor("#EDEDE9")); c.setFont("Helvetica-Bold",17); c.drawString(50,H-64,title)
        c.setFont("Helvetica",10.5); c.drawString(50,H-84,sub)
        c.setFillColor(HexColor("#FFE9E9")); c.rect(50,H-134,W-100,24,fill=1,stroke=0)
        c.setFillColor(red); c.setFont("Helvetica-Bold",8.5)
        c.drawCentredString(W/2,H-125,"SAMPLE FOR THE PROOFPOINT DEMO ONLY. NOT A REAL ASSURANCE OR AUDIT DOCUMENT. ALL PARTIES ARE FICTIONAL.")
        c.setFont("Helvetica",7.5); c.setFillColor(grey)
        c.drawString(50,40,"Invented firm, people, findings and signatures. Do not rely on this document for any real purpose.")
        c.drawString(50,30,f"Document ref: {ref}   |   Page {doc.page}")
        c.setFillColor(red,alpha=0.09); c.setFont("Helvetica-Bold",80); c.translate(W/2,H/2-60); c.rotate(40); c.drawCentredString(0,0,"DEMO SAMPLE")
        c.restoreState()
    return f
def tbl(rows,widths,bold_last=False):
    t=Table(rows,colWidths=widths)
    st=[("FONT",(0,0),(-1,-1),"Helvetica",9),("FONT",(0,0),(-1,0),"Helvetica-Bold",9),
        ("TEXTCOLOR",(0,0),(-1,-1),grey),("BACKGROUND",(0,0),(-1,0),HexColor("#EEF5D6")),
        ("ROWBACKGROUNDS",(0,1),(-1,-1),[HexColor("#FFFFFF"),HexColor("#F7F7F5")]),
        ("VALIGN",(0,0),(-1,-1),"TOP"),("TOPPADDING",(0,0),(-1,-1),4),("BOTTOMPADDING",(0,0),(-1,-1),4)]
    t.setStyle(TableStyle(st)); return t
P=lambda s:Paragraph(s,body)

# 1. Limited assurance statement
ref="DEMO-OAP-GHG-2026-LA.pdf"
doc=SimpleDocTemplate(f"thirdparty/{ref}",pagesize=A4,topMargin=150,bottomMargin=60,leftMargin=50,rightMargin=50,title="Demo limited assurance statement 2026",author="ProofPoint demo (fictional)")
s=[P("<b>To:</b> The Board of ProofPoint (fictional reporting entity)<br/><b>Engagement:</b> Limited assurance on the 2026 greenhouse gas statement, HQ site, Abu Dhabi<br/><b>Contract reference:</b> OAP-GHG-2026 &nbsp;|&nbsp; <b>Purchase order (Odoo):</b> P00011<br/><b>Date of statement:</b> 2027-02-20"),
Paragraph("Subject matter",h2),
P("We were engaged to provide limited assurance on the following figures in ProofPoint's 2026 greenhouse gas (GHG) statement for the HQ site:"),
tbl([["Scope","Method","tCO2e"],["Scope 1","Stationary combustion (diesel)","20.6"],["Scope 2","Location-based","1,708.2"],["Scope 2","Market-based","1,170.0"]],[110,250,135]),
Spacer(1,6),
Paragraph("Criteria and standards",h2),
P("The GHG statement was prepared using the GHG Protocol Corporate Standard and Scope 2 Guidance. Our engagement was planned with reference to ISAE 3410 and ISO 14064-3. Emission factors used: Ember 2024 UAE grid intensity (0.468 kgCO2e/kWh) and UK Government 2025 conversion factors for diesel (2.57082 kgCO2e/litre)."),
Paragraph("Work performed",h2),
P("Our procedures included: agreeing fuel and electricity quantities to purchase orders P00002 to P00009; reconciling metered totals for meters MTR-HQ-PV-01 (1,150 MWh) and MTR-HQ-GRID-01 (2,500 MWh) to supplier volumes; inspecting four certificate redemption statements DEMO-IREC-AE-SFS1-2026Q1 to Q4 (serials SFS1-2026-000001 to 001150, 1,150 MWh, redeemed for ProofPoint, HQ site, 2026); and recalculating emissions."),
Paragraph("Conclusion",h2),
P("Based on the procedures performed and the evidence obtained, nothing has come to our attention that causes us to believe that the Scope 1 and Scope 2 figures above are not prepared, in all material respects, in accordance with the criteria."),
Paragraph("Other matter: renewable electricity claim",h2),
P("Purchase order P00006 (Gulf Green Power Trading FZE, 50 MWh green tariff, vendor reference GGP-SPOT-0917) is not supported by redeemed energy attribute certificates. Management has correctly included it at the grid factor in the market-based total. However, any public statement that counts it as renewable would not be supported. Of the 1,200 MWh described as renewable, <b>1,150 MWh (95.8%)</b> is supported by certificates. Our conclusion is not modified in respect of this matter."),
Paragraph("Inherent limitations",h2),
P("A limited assurance engagement is substantially less in scope than a reasonable assurance engagement. Emission factors carry inherent uncertainty. The UAE has no published residual mix, so the grid average is used as a proxy."),
Spacer(1,10),
P("<b>For and on behalf of Oasis Assurance Partners (fictional)</b><br/>Engagement lead: A. Sample (fictional)<br/>Dubai, United Arab Emirates")]
doc.build(s,onFirstPage=frame("Independent Limited Assurance Statement","2026 Greenhouse Gas Statement",ref),onLaterPages=frame("Independent Limited Assurance Statement","2026 Greenhouse Gas Statement",ref))

# 2. ISO 14001 surveillance audit letter
ref="DEMO-OAP-ISO14001-2026-SA1.pdf"
doc=SimpleDocTemplate(f"thirdparty/{ref}",pagesize=A4,topMargin=150,bottomMargin=60,leftMargin=50,rightMargin=50,title="Demo ISO 14001 surveillance audit 2026",author="ProofPoint demo (fictional)")
s=[P("<b>Client:</b> ProofPoint (fictional), HQ site, Abu Dhabi<br/><b>Standard:</b> ISO 14001:2015 Environmental management systems<br/><b>Certificate number:</b> DEMO-EMS-0426 (fictional) &nbsp;|&nbsp; <b>Valid to:</b> 2028-03-31<br/><b>Audit type:</b> First surveillance audit &nbsp;|&nbsp; <b>Audit dates:</b> 2026-09-21 to 2026-09-22<br/><b>Contract reference:</b> OAP-ISO-2026 &nbsp;|&nbsp; <b>Purchase order (Odoo):</b> P00010<br/><b>Scope of certification:</b> Facility management and energy procurement for the HQ site"),
Paragraph("Summary",h2),
P("The environmental management system continues to meet the requirements of ISO 14001:2015. <b>Recommendation: continued certification</b>, subject to corrective action plans for the minor nonconformities below within 90 days."),
tbl([["Finding","Count"],["Major nonconformities","0"],["Minor nonconformities","2"],["Opportunities for improvement","2"]],[380,115]),
Paragraph("Minor nonconformities",h2),
tbl([["Ref","Clause","Finding"],
["NC-1","7.5.3",P("The procedure for retaining energy attribute certificates does not say who holds redemption statements or for how long. Statements for Q1 to Q3 2026 were available; no control prevents a certificate being claimed twice.")],
["NC-2","9.1.1",P("Calibration records were available for 10 of the 12 smart meters installed under P00008. Records for the two PV-feed meters were not available at the time of audit.")]],[40,45,410]),
Paragraph("Opportunities for improvement",h2),
tbl([["Ref","Observation"],
["OFI-1",P("Green tariff purchases (for example P00006, GGP-SPOT-0917) are recorded as renewable in the energy register without a check for supporting certificates. Consider a rule that only certificate-backed volumes are reported as renewable.")],
["OFI-2",P("Link each purchase order, meter and certificate with a common reference so that evidence for environmental claims can be traced end to end.")]],[45,450]),
Paragraph("Next audit",h2),
P("Second surveillance audit planned for September 2027."),
Spacer(1,10),
P("<b>Lead auditor:</b> B. Example (fictional), Oasis Assurance Partners (fictional), Dubai")]
doc.build(s,onFirstPage=frame("ISO 14001 Surveillance Audit Report","Summary letter",ref),onLaterPages=frame("ISO 14001 Surveillance Audit Report","Summary letter",ref))
