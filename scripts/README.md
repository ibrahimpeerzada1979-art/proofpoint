# Sample-data generators

Run from `data/odoo/` (they read and write files relative to the current folder). Requires Python 3 and `reportlab`.

| Script | Writes |
|---|---|
| `gen_odoo.py` | `1_vendors.csv`, `2_products.csv`, `3_purchase_orders.csv` |
| `gen_certs.py` | `4_certificate_register.csv` |
| `gen_pdf.py` | `certs/DEMO-IREC-AE-SFS1-2026Q*.pdf` (move into `data/evidence/certificates/`) |
| `gen_tp.py` | `thirdparty/DEMO-OAP-*.pdf` (move into `data/evidence/third-party/`) |
