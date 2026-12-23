import csv
from reportlab.lib.pagesizes import A4
from reportlab.pdfgen import canvas
from reportlab.lib.colors import HexColor
W,H=A4
dark=HexColor("#0A0A0A"); lime=HexColor("#7FA020"); grey=HexColor("#555555"); light=HexColor("#EEF5D6")
for r in csv.DictReader(open("4_certificate_register.csv")):
    fn=f"certs/{r['evidence_file']}"
    c=canvas.Canvas(fn,pagesize=A4); c.setTitle(f"{r['certificate_id']} - Demo redemption statement"); c.setAuthor("ProofPoint demo (fictional)")
    # watermark
    # header
    c.setFillColor(dark); c.rect(0,H-110,W,110,fill=1,stroke=0)
    c.setFillColor(HexColor("#C6E848")); c.setFont("Helvetica-Bold",11); c.drawString(50,H-40,"DEMO I-REC STYLE REGISTRY (FICTIONAL)")
    c.setFillColor(HexColor("#EDEDE9")); c.setFont("Helvetica-Bold",20); c.drawString(50,H-70,"Energy Attribute Certificate")
    c.setFont("Helvetica",12); c.drawString(50,H-92,"Redemption Statement")
    # banner
    c.setFillColor(HexColor("#FFE9E9")); c.rect(50,H-150,W-100,28,fill=1,stroke=0)
    c.setFillColor(HexColor("#B00020")); c.setFont("Helvetica-Bold",9)
    c.drawCentredString(W/2,H-140,"SAMPLE FOR THE PROOFPOINT DEMO ONLY. NOT A REAL CERTIFICATE. ALL PARTIES ARE FICTIONAL.")
    # id block
    c.setFillColor(light); c.rect(50,H-235,W-100,70,fill=1,stroke=0)
    c.setFillColor(grey); c.setFont("Helvetica",9); c.drawString(65,H-185,"CERTIFICATE ID"); c.drawString(330,H-185,"VOLUME REDEEMED")
    c.setFillColor(dark); c.setFont("Helvetica-Bold",14); c.drawString(65,H-207,r["certificate_id"])
    c.setFont("Helvetica-Bold",22); c.drawString(330,H-212,f"{int(r['mwh']):,} MWh")
    c.setFillColor(grey); c.setFont("Helvetica",9); c.drawString(65,H-225,f"Serial range: {r['serial_from']} to {r['serial_to']}")
    fields=[("Registry",r["registry"]),("Issuer",r["issuer"]),("Certificate type",r["certificate_type"]),
      ("Technology",r["technology"]),("Generating facility",r["generator_name"]),("Country of generation",r["generator_country"]),
      ("Production period",f"{r['production_start']} to {r['production_end']}"),("Seller / account holder",r["seller"]),
      ("Beneficiary (redeemed for)",r["beneficiary"]),("Consumption site",r["consumption_site"]),
      ("Reporting year",r["production_start"][:4]),("Status",r["status"]),("Redemption date",r["redemption_date"]),
      ("Contract reference",r["linked_vendor_ref"]),("Purchase order (Odoo)",r["linked_odoo_po"])]
    y=H-275
    for i,(k,v) in enumerate(fields):
        if i%2==0: c.setFillColor(HexColor("#F7F7F5")); c.rect(50,y-6,W-100,22,fill=1,stroke=0)
        c.setFillColor(grey); c.setFont("Helvetica",10); c.drawString(65,y,k)
        c.setFillColor(dark); c.setFont("Helvetica-Bold" if k in("Status","Contract reference") else "Helvetica",10); c.drawString(250,y,v)
        y-=22
    y-=15
    c.setFillColor(dark); c.setFont("Helvetica-Bold",11); c.drawString(50,y,"Statement"); y-=18
    c.setFont("Helvetica",10); c.setFillColor(grey)
    txt=[f"The certificates in the serial range above, representing {int(r['mwh']):,} MWh of electricity generated from solar PV",
     f"at {r['generator_name']} between {r['production_start']} and {r['production_end']}, have been redeemed",
     f"on behalf of {r['beneficiary']} for consumption at {r['consumption_site']}. Redeemed certificates are",
     "cancelled in the registry and cannot be transferred or claimed again."]
    for t in txt: c.drawString(50,y,t); y-=15
    c.setStrokeColor(lime); c.setLineWidth(1); c.line(50,110,W-50,110)
    c.setFont("Helvetica",8); c.setFillColor(grey)
    c.drawString(50,95,"Generated as sample evidence for the ProofPoint capstone MVP (Outskill AI fellowship demo day).")
    c.drawString(50,83,"Registry, issuer, facility, serial numbers and signatures are invented. Do not use as evidence of any real claim.")
    c.drawString(50,71,f"Document ref: {r['evidence_file']}")
    c.saveState(); c.setFillColor(HexColor("#B00020"),alpha=0.10); c.setFont("Helvetica-Bold",80); c.translate(W/2,H/2-60); c.rotate(40); c.drawCentredString(0,0,"DEMO SAMPLE"); c.restoreState()
    c.showPage(); c.save(); print(fn)
