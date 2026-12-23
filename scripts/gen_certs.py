import csv
rows=[("Q1","2026-01-01","2026-03-31",300,"PPA-SUN-2026-Q1","P00002","2026-04-15"),
("Q2","2026-04-01","2026-06-30",300,"PPA-SUN-2026-Q2","P00003","2026-07-15"),
("Q3","2026-07-01","2026-09-30",300,"PPA-SUN-2026-Q3","P00004","2026-10-15"),
("Q4","2026-10-01","2026-12-31",250,"PPA-SUN-2026-Q4","P00005","2027-01-15")]
hdr=["certificate_id","registry","issuer","certificate_type","serial_from","serial_to","mwh","technology","generator_name","generator_country","production_start","production_end","seller","beneficiary","consumption_site","status","redemption_date","linked_vendor_ref","linked_odoo_po","evidence_file","notes"]
start=1
with open("4_certificate_register.csv","w",newline="") as f:
    w=csv.writer(f); w.writerow(hdr)
    for q,s,e,m,ref,po,red in rows:
        cid=f"DEMO-IREC-AE-SFS1-2026{q}"
        w.writerow([cid,"Demo I-REC style registry (fictional)","Demo Issuer (fictional)","Energy attribute certificate",
          f"SFS1-2026-{start:06d}",f"SFS1-2026-{start+m-1:06d}",m,"Solar PV","Sunfield Solar Park 1 (fictional)","United Arab Emirates",
          s,e,"Sunfield Solar PPA LLC","ProofPoint","HQ site, Abu Dhabi","Redeemed",red,ref,po,f"{cid}.pdf","Sample data for ProofPoint demo"])
        start+=m
print(start-1)
