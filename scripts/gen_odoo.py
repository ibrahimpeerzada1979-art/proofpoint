import csv
V=[("pp_v_sunfield","Sunfield Solar PPA LLC","ppa@sunfield-solar.example.com","+971 2 555 0101","Abu Dhabi"),
("pp_v_gulfgreen","Gulf Green Power Trading FZE","sales@gulfgreen.example.com","+971 4 555 0102","Dubai"),
("pp_v_citygrid","CityGrid Utilities PJSC","billing@citygrid.example.com","+971 2 555 0103","Abu Dhabi"),
("pp_v_falcon","Falcon Metering Services LLC","orders@falconmeter.example.com","+971 2 555 0104","Abu Dhabi"),
("pp_v_oasis","Oasis Assurance Partners","audit@oasisassure.example.com","+971 4 555 0105","Dubai"),
("pp_v_alnoor","Al Noor Fuel Supplies LLC","fuel@alnoor-fuel.example.com","+971 6 555 0106","Sharjah")]
with open("1_vendors.csv","w",newline="") as f:
    w=csv.writer(f); w.writerow(["id","name","company_type","email","phone","city","country_id","comment"])
    for i,n,e,p,c in V: w.writerow([i,n,"company",e,p,c,"United Arab Emirates","ProofPoint demo vendor (fictional)"])
P=[("pp_p_solar","Solar PPA electricity (MWh)","PP-EL-SOLAR",250,"Renewable electricity under solar PPA, bundled with I-REC style certificates. Unit = 1 MWh."),
("pp_p_green","Green tariff electricity (MWh)","PP-EL-GREEN",280,"Renewable electricity sold as green tariff. Unit = 1 MWh."),
("pp_p_grid","Grid electricity (MWh)","PP-EL-GRID",300,"Standard grid electricity, no renewable attribute. Unit = 1 MWh."),
("pp_p_diesel","Diesel for backup generators (litre)","PP-FU-DSL",3,"Scope 1 fuel. Unit = 1 litre."),
("pp_p_meter","Smart electricity meter, three-phase","PP-HW-MTR",1800,"Revenue-grade smart meter with half-hourly logging."),
("pp_p_meterinst","Smart meter installation and commissioning","PP-SV-MTRI",450,"Per meter installation service."),
("pp_p_iso","ISO 14001 surveillance audit","PP-SV-ISO",18000,"Annual surveillance audit by certification body."),
("pp_p_assure","GHG inventory limited assurance","PP-SV-ASR",35000,"Third-party limited assurance of the annual GHG inventory.")]
with open("2_products.csv","w",newline="") as f:
    w=csv.writer(f); w.writerow(["id","name","default_code","purchase_ok","sale_ok","standard_price","description_purchase"])
    for i,n,c,pr,d in P: w.writerow([i,n,c,"True","False",pr,d])
name={p[0]:p[1] for p in P}; vn={v[0]:v[1] for v in V}
# (po id, ref, vendor, vendor ref, order date, [(product, desc, qty, price, planned)])
O=[("pp_po_001","PO-2026-001","pp_v_sunfield","PPA-SUN-2026-Q1","2026-01-05",[("pp_p_solar","Solar PPA, HQ site, Jan-Mar 2026",300,250,"2026-03-31")]),
("pp_po_002","PO-2026-002","pp_v_sunfield","PPA-SUN-2026-Q2","2026-04-02",[("pp_p_solar","Solar PPA, HQ site, Apr-Jun 2026",300,250,"2026-06-30")]),
("pp_po_003","PO-2026-003","pp_v_sunfield","PPA-SUN-2026-Q3","2026-07-01",[("pp_p_solar","Solar PPA, HQ site, Jul-Sep 2026",300,250,"2026-09-30")]),
("pp_po_004","PO-2026-004","pp_v_sunfield","PPA-SUN-2026-Q4","2026-10-01",[("pp_p_solar","Solar PPA, HQ site, Oct-Dec 2026",250,250,"2026-12-31")]),
("pp_po_005","PO-2026-005","pp_v_gulfgreen","GGP-SPOT-0917","2026-09-15",[("pp_p_green","Green tariff top-up, HQ site, Sep 2026 (no certificate on file)",50,280,"2026-09-30")]),
("pp_po_006","PO-2026-006","pp_v_citygrid","CG-ACC-88410","2026-01-03",[("pp_p_grid","Grid electricity, HQ site, Jan-Jun 2026",1200,300,"2026-06-30"),("pp_p_grid","Grid electricity, HQ site, Jul-Dec 2026",1300,300,"2026-12-31")]),
("pp_po_007","PO-2026-007","pp_v_falcon","FMS-Q-2026-031","2026-02-10",[("pp_p_meter","Smart meters for main incomers and PV inverter feed",12,1800,"2026-03-15"),("pp_p_meterinst","Installation and commissioning of 12 meters",12,450,"2026-03-31")]),
("pp_po_008","PO-2026-008","pp_v_alnoor","ANF-2026-114","2026-05-20",[("pp_p_diesel","Diesel top-up for standby generators",8000,3,"2026-05-31")]),
("pp_po_009","PO-2026-009","pp_v_oasis","OAP-ISO-2026","2026-06-01",[("pp_p_iso","ISO 14001 surveillance audit 2026",1,18000,"2026-09-30")]),
("pp_po_010","PO-2026-010","pp_v_oasis","OAP-GHG-2026","2026-11-10",[("pp_p_assure","Limited assurance of 2026 GHG inventory",1,35000,"2027-02-28")])]
with open("3_purchase_orders.csv","w",newline="") as f:
    w=csv.writer(f); w.writerow(["id","name","partner_id","partner_ref","date_order","order_line/product_id","order_line/name","order_line/product_qty","order_line/price_unit","order_line/date_planned"])
    for i,r,v,ref,d,lines in O:
        for k,(p,desc,q,pr,pl) in enumerate(lines):
            head=[i,r,vn[v],ref,d+" 09:00:00"] if k==0 else ["","","","",""]
            w.writerow(head+[name[p],desc,q,pr,pl+" 17:00:00"])
ren=sum(q for _,_,v,_,_,L in O for p,_,q,_,_ in L if p in("pp_p_solar","pp_p_green"))
cert=sum(q for _,_,v,_,_,L in O for p,_,q,_,_ in L if p=="pp_p_solar")
print(ren,cert,round(cert/ren*100,1))
