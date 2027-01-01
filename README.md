# IUSWDMP Progress Dashboard

A static, two-level dashboard for the **Survey, Collection of Data, Preparation of Integrated Urban Storm Water Drainage Master Plan (IUSWDMP)** programme in Uttar Pradesh.

- **Landing page** — six horizontal city cards and a coverage map showing all six cities. The latest WPR period sits in the top bar.
- **City dashboard** - opens with only the outer boundary visible. Survey, ward and buffer layers are switched on from the left panel; the right panel holds the progress reading from the latest weekly progress report.

The app is plain HTML, CSS and JavaScript. There is no build step and no server requirement: open `index.html` directly, or serve the folder with any static file server.

---

## 1. Quick start

### Option A — double-click

Open `index.html` in a modern browser (Chrome, Edge, Firefox). Everything in the interface is local; basemap tiles require an internet connection.

### Option B — local server

```powershell
cd "C:\Users\swaga\OneDrive - CWD\UP Stormwater\Dashboard-UP"
python -m http.server 8000
```

Then open <http://127.0.0.1:8000/>.

The basemap will not load without an internet connection, but the layer controls, progress panel, data files and all dashboard styling remain usable.

---

## 2. Current data status

> Latest WPR period on the dashboard: **25 Dec 2026 – 1 Jan 2027** (survey figures updated through 1 Jan 2027).

| City | WPR | GIS layers | Overall progress | Notes |
|---|---|---|---|---|
| Firozabad | 25 Dec 2026 – 1 Jan 2027 | Yes | 84.3% | Real boundary, buffer, ward and control-point KMLs; real drain SHPs (map from 4 Dec SHP; progress reported); real drone flight-block KML |
| Shahjahanpur | 25 Dec 2026 – 1 Jan 2027 | Yes | 86.7% | Real outer boundary, 60 wards, 4 Dec classified drains, ortho overlay, 77 GCPs, 5 static points, 70 TBM points and 27 drone blocks; no buffer; primary drain marked 100% complete |
| Saharanpur | 25 Dec 2026 – 1 Jan 2027 | Yes | 78.3% | Real outer boundary, 70 wards, AOI buffer, 28 Dec conduits, GCP, TBM and drone blocks; ortho and DSM included |
| Moradabad | 25 Dec 2026 – 1 Jan 2027 | Yes | 78.8% | Real outer/ward boundaries, AOI buffer, 26 Dec classified drains, GCP, TBM, 14 drone blocks and ortho |
| Meerut | 25 Dec 2026 – 1 Jan 2027 | Yes | 50.5% | Real outer/ward boundaries, buffer, 30 Dec complete drains, TBM and static points from `TBM.kmz`; no GCP, drone blocks or ortho |
| Ghaziabad | 25 Dec 2026 – 1 Jan 2027 | Yes | 44.9% | Real outer boundary, 100 wards, 11–31 Dec drains, 22 TBM points and six static points; no buffer, drone-block or ortho layers |

> The official spelling **Shahjahanpur** is used (the source folder is also `Shahjahanpur`).

### Access control

The dashboard is gated by a client-side password screen (`assets/js/auth.js`). Passwords are stored as PBKDF2-SHA256 hashes, never as plain text.

- **Super admin** — all six cities, all summaries, and the full coverage map.
- **City users** — scoped summary totals, only the assigned city or cities active, and only that city’s layer file loaded.
- Other city cards are blurred and locked; direct URLs to unassigned cities return to the scoped landing page.
- Sessions use `sessionStorage`, expire after 12 hours, and can be ended with **Logout**.
- City assignments: Shahjahanpur; Meerut + Ghaziabad (two passwords); Saharanpur; Firozabad; Moradabad (two passwords).

> **Security note:** this is a static Render site. The gate controls the UI and limits which layer files are requested, but the underlying data files remain publicly fetchable by a technical user. For confidential deployment, move the site behind server-side authentication.

### What is real vs illustrative

| Layer | Firozabad status |
|---|---|
| Outer boundary | Real — from `Firozabad Nagar Nigam Boundary _Final.kml` |
| Buffer boundary | Real — from `FIROZABAD BUFFER_AREA (42.6 Sq.kms).kml` |
| Catchment boundary | Real — union of the 223 subcatchments in `Firozabad_50buffer.Subcatchments - Copy.shp`, **112.34 sq km** |
| Subcatchments | Real - **223 subcatchment polygons** (112.34 sq km, 50Ha buffer set); 4 classes colour-coded: Subbasin_1-4 (renamed from WDT_1-4) |
| Micro Catchment | Real - **17,268 micro catchment polygons** (109.29 sq km) from `Micro_Subcatchments.shp`; single-colour teal layer with name, area, slope and imperviousness popups |
| GCP points | Real - 85 unique identifiable point geometries from `GCP_Firozabad(86_Points).kml` (WPR reports 86 completed) |
| TBM points | Real - 41 benchmarks from `TBM_27Nov.kml` (50 rows; 7 far outside Firozabad and 2 duplicate readings removed); 31 carry RL values |
| Drains surveyed | Real - 4 Dec tertiary update; 11,546 mapped segments, 835.0 km |
| Flood hotspots | Real - **6 waterlogging hotspot points** from `Firozabad_Waterlogging_Hotspots.kml` |
| CAD drawing | Real - **4,988 CAD entities** from `FIROZABAD DRAWING-PRIMARY_DRAINS_FINAL.dwg` (DXF conversion): buildings, roads, road centrelines, drains, drain centrelines, nalas, culverts, water tanks, railway, extent points, TBM and linework; CAD text/hatches/leaders omitted |
| Ward boundary | Real - 70 ward polygons from `Firozabad_70Wardwise_Map.kml` |
| Drone survey blocks | Real - 10 drone flight blocks from `Drone_Flight_Blocks_Firozabad.kml` |
| Survey photos | Real - **4,211 compressed photos**: 3,267 from `ALL_PICS_FZD_photos (1).kmz` (08 Sep–06 Dec 2026) + 794 from the SW Maps KMZ set `26-09 to 1-10 (1).zip` (26 Sep–1 Oct 2026; 3 zero-byte images skipped) + **150 new Dec photos**: 34 from `14-12-2026_photos.kmz` (14 Dec 2026), 67 from `16-12-2026_photos.kmz` (16 Dec 2026; 16 duplicate images skipped) and 49 from `17-12-2026_photos.kmz` (17 Dec 2026); 186 mapped outside the survey buffer |
| Ortho image | Real - downscaled orthomosaic mask overlaid on the city boundary |
| DSM | Real - 15.6 GB DSM reprojected to north-up WGS84 at 2.67 m/px, shaded-relief WebP, nodata transparent; elevation stretch 151–175 m (full range 128.5–216.1 m) |
| Survey points | Real - **252,340 DGPS observations**: earlier 10 Nov CSV + 220 from `2026-10-14 Primary dran_csv_10.csv` + 64,913 from `Survey_data_12N0v_to_23Nov.shp` (12–23 Nov 2026) + **59,636 from `FIROZABAD MERGED CSV FROM (24.11 TO 2.12)`**; UTM 44N converted to WGS84 |
| Resurvey Points | Real - **3,002 resurvey points** from `Resurvey_points 1.csv`; UTM 44N converted to WGS84; separate selectable layer with orange points |
| Resurvey Photos | Real - **726 unique resurvey photos** from the 10 KMZ files in `Resurvey_pics` including `25-12-2026_photos.kmz`, `26-12-2026_photos.kmz` and `28-12-2026_photos.kmz` (14–28 Dec 2026; cumulative duplicates removed; +63 new photos on 28 Dec; the supplied 25 and 26 Dec KMZ copies were already present); separate selectable layer with purple points; 150 photos from 14–17 Dec also appear in Survey Photos |
| DSM surface | Real - 2.67 m hillshade overlay, masked to the city boundary |

All Firozabad layers now come from the supplied survey data.

Latest cumulative survey: primary 72.244 km, secondary + tertiary 644 km (total 716.244 km), road 388.715 / 758 km, GCP 86 / 86, static 5 / 5 and LiDAR 35.5 sq km.

The map now uses the 3 Dec PST update plus the 4 Dec tertiary file: **11,546 mapped segments / 835.0 km**, with primary 120.71 km, secondary 55.02 km and tertiary 659.27 km. The new primary file includes outfall extensions; the new secondary replaces the 26 Nov base while the 29–30 Nov secondary additions remain; the new tertiary file replaces the 29–30 Nov tertiary additions while the 26 Nov tertiary base remains. The map layer uses the 4 Dec SHP (11,546 mapped segments / 835.0 km); the progress tab uses the reported cumulative figures.

The photo layer contains **4,211 geotagged photos**. The main set is 3,267 from `ALL_PICS_FZD_photos (1).kmz` (08 Sep–06 Dec 2026, 56 folders). An additional 794 photos come from ten SW Maps KMZs in `26-09 to 1-10 (1).zip` covering 26 Sep–1 Oct 2026; the SW Maps set has 865 placemarks and 797 unique images, of which 3 files are zero-byte and skipped. The December update adds **150 unique photos**: 34 from `14-12-2026_photos.kmz` (14 Dec 2026), 67 from `16-12-2026_photos.kmz` (16 Dec 2026) and 49 from `17-12-2026_photos.kmz` (17 Dec 2026; 48 GPS Map Camera, 1 stamp). The 16 Dec KMZ also repeats 16 images from 14 Dec with different WhatsApp filenames; these byte-identical duplicates were skipped. 186 photos fall outside the survey buffer and remain mapped at their stamped coordinates.

### Shahjahanpur layers

| Layer | Status |
|---|---|
| Survey boundary | Real — KML, 56.46 sq km |
| Ward boundary | Real — 60 wards from `60_Wards_New_Ward_Boundary.kml` |
| Buffer boundary | Not supplied |
| Drains surveyed | Real - `Survey classification.shp`, 5,779 mapped segments, 508.4 km |
| Flood hotspots | Real - **8 locations** from `Shahjahanpur_Drain_Problem_Locations.kml` (7 drain problems + 1 good-condition drain) |
| Catchment boundary | Real — union of the 45 primary drain catchments, **89.75 sq km** |
| Subcatchments | Real — **47 subcatchment polygons** (89.78 sq km), colour-coded by the `CATCHMENT_` field (catchments 1–45 plus 8_LHS, 8_RHS and R) |
| Primary drains & outfalls | Real — `Primary drains (lined vs unlined) & outfall.kmz`: 597 segments (97 Lined RCC, 259 Lined Brick, 239 Unlined) + 31 outfalls + 31 drain points; drain names in hover/click popups |
| GCP marked | Real — 77 KML points |
| TBM | Real - 71 benchmarks from `SHAHJANPUR MERGED TBM EXCEL.xlsx` (71 rows; TBM and TBM6 are 4 cm apart); UTM 44N converted to WGS84, elevations included |
| Survey points | Real - **280,545 DGPS observations** from `SHAHJAHANPUR_ALL_POINTS_MERGED_Till_30th_Nov.csv`; all carry elevations (141.67-166.59 m), 479 attribute labels, UTM 44N converted to WGS84 |
| Static points | Real — 5 points from `SP+TBM Locations.kml` |
| Drone survey blocks | Real — 27 survey blocks; the Jail polygon is excluded |
| Survey photos | Real - 5,370 compressed photos from `Shahjahanpur_Photos_Combined_640px.kmz` (18 Sep–16 Nov 2026, 43 dates; no duplicates) |
| Ortho image | Real - `ORI.tif`, 1.9 m resolution, north-up WGS84 overlay in `Shahjahanpur_Ortho_Overlay.webp` (source no-data gaps transparent) |
| DSM | Real - 10 GB DSM reprojected to north-up WGS84 at 3.44 m/px, shaded-relief WebP, nodata gaps transparent; elevation stretch 146–164 m (full range 76.8–194.5 m) |

The classified drain SHP uses `P`, `S` and `T` type codes. Mapped totals are **34.64 km primary**, **57.04 km secondary**, **412.12 km tertiary** and **4.60 km unclassified**. Primary drain progress is **100% complete** (34.64 / 31.4 km; 45 outfalls identified). Latest cumulative survey (4 Dec SHP): primary 34.64 km, secondary/tertiary 473.76 km (57.04 secondary + 412.12 tertiary + 4.60 unclassified; total 508.40 km), TBM 71, 367 / 740 km roads, 77 GCPs, 5 static points, 54.825 sq km LiDAR acquisition (DTM processing in progress), 45 outfalls and a 56.24 sq km RFP area (40.1 sq km ward KML). The progress tab combines the 57.04 km secondary, 412.12 km tertiary and 4.60 km unclassified into the Secondary & Tertiary card.

The ortho overlay is generated from `ORI.tif` (5,089 × 5,942 px, 1.9 m, EPSG:32644), reprojected to north-up EPSG:4326 (5,143 × 5,988 px), with the source white no-data gaps made transparent and the outer boundary mask applied; saved as `assets/ortho/Shahjahanpur_Ortho_Overlay.webp`.

### Saharanpur layers

| Layer | Status |
|---|---|
| Outer boundary | Real — SHP, 80.58 sq km |
| Ward boundary | Real — 70 wards from `Saharanpur_Wards.kml` |
| Buffer boundary | Real — `AOI.kml`, 100.2 sq km |
| Catchment boundary | Real - `SRE_DEM_10m_60Ha_Submodel_Subcatchments_Outer_boundary.shp`, 690.37 sq km subcatchment model domain |
| Drains surveyed | Real - `Conduits_till_Survey_28_Dec.shp`, 24,447 mapped segments, 789.35 km |
| Flood hotspots | Real - **35 waterlogging hotspot points** from `Saharanpur_Waterlogging_Hotspots.kml` |
| CAD drawing | Real - **2,478 CAD entities** from `SHARANAPUR-R1.dxf`: buildings, roads, drains, nalas, canals, culverts, chambers, manholes, TBM, tanks and linework |
| CAD levels | Real - **8,678 spot levels** from the CAD `DE`/`EL`/`PN`/`PT` layers; elevation labels appear at zoom 15+; UTM 43N converted to WGS84 |
| Subcatchments | Real — **1,135 WDT subcatchment polygons** (690.38 sq km, clipped to the outer boundary); 5 tag classes colour-coded: Nagdeo River, Dhamola River, Paondhoi River, Open Field and WDT |
| WDT channels | Real — **1,783 channel lines** (2,058.2 km, clipped to the outer boundary); geometry simplified for display |
| GCP marked | Real — 181 mapped points from 182 KML placemarks (WPR reports 182 completed) |
| TBM | `SAHARANPUR_TBM.csv` — **42 points** (40 unique labels; TBM1 and TBM3 repeat); elevations from `TBM_KML.kml` where matched |
| Static points | Real — **5 points** from `SAHARANPUR STATIC POINTS 1.csv` (UTM 43N converted to WGS84); elevations from Ortho H |
| Survey points | Real — **158,431 DGPS observations** from `SAHARANPUR_COMBINED_ALL.csv`, up to 21 Dec 2026; 909 attribute labels; elevations 224.95–293.66 m (1,041 blank); UTM 43N converted to WGS84; 2 invalid coordinates excluded and 1,389 rows with swapped E/N columns corrected |
| Survey photos | Real - 2,107 compressed photos from `Saharanpur_Combined_photos.kmz` |
| Drone survey blocks | Real — 14 merged flight-plan polygons |
| Ortho image | Real — `SAHARANPUR_ORTHO.ecw` (9 GB) converted to a 2.09 m/px WebP overlay, reprojected to north-up WGS84 (EPSG:4326) and masked to the boundary |
| DSM | Real - `SAHARANPUR DSM.tif` (53.7 GB source) compressed to a 1.99 m/px WebP colour-relief overlay, masked to the outer boundary; elevation 263.6-343.6 m (stretch 270.4-290.7 m) |

Latest cumulative progress: primary 14.51 km, secondary 83.421 km, tertiary 722.33 km (secondary + tertiary 805.751 km; total 820.261 km), 173.119 / 1,298.41 km roads, 182 GCPs, 5 static points, 22.38 km river survey and 90 sq km LiDAR coverage. The 28 Dec SHP maps 789.35 km including natural streams 22.59 km and unclassified/canal 12.12 km. The map SHP total differs from the 820.261 km reported cumulative progress.

The 28 Dec drain SHP (`Digitalised_SHP/28th_Dec/Conduits_till_Survey_28_Dec.shp`) contains **24,534 source segments / 793.17 km**. After removing duplicate geometry, **24,447 segments / 789.35 km** are mapped: primary 13.91 km, secondary 82.22 km, tertiary 658.52 km, natural streams 22.59 km and unclassified/canal 12.12 km. Classification comes from the SHP's `DRAIN_CLAS` field; 258 unclassified and 162 canal segments are mapped as Unclassified. Natural streams are shown in green and unclassified segments in grey. The progress tab uses the supplied secondary 83.421 km and tertiary 722.33 km; the map layer includes natural streams and unclassified separately.

### Moradabad layers

| Layer | Status |
|---|---|
| Outer boundary | Real — KML, 64.43 sq km |
| Ward boundary | Real — 70 labelled ward polygons from the administrative KML |
| Buffer boundary | Real - AOI KML, 100.39 sq km |
| Catchment boundary | Real - `Moradabad_Model_Domain.shp`, 183.9 sq km model domain |
| Subcatchments | Real — **328 subcatchment polygons** (145.73 sq km, clipped to the 183.9 sq km model domain); 13 tag classes: Sub-Basin1–12 and Unclassified |
| Drains surveyed | Real - 26 Dec classified SHPs (`Primary_Drains_till_18_12_2026.shp`, `Secondary_Drains_till_26_12_2026.shp`, `Tertiary_Drains_till_26_12_2026.shp`); 7,862 mapped segments, 773.15 km |
| Flood hotspots | Real - **15 locations** from `PPT/Moradabad_Flooding_Hotspots.kml`: 4 surveyed points, 7 approximate points and 4 approximate ward areas |
| GCP marked | Real - 202 points from `MORADABAD_CP_ELEVATION_CLEAN (2).xlsx` (matching the earlier KML coordinates) with elevations 189.00-209.45 m; WPR reports 206 |
| TBM | 88 unique points from `TBM_REGISTER_UNIQUE_CLEAN (2).csv`; all carry POINT IDs and elevations (190.51-209.96 m); no duplicate IDs or coordinates |
| Static points | Real - 10 points from `Static_Points.csv` (MRD-ST-01 to MRD-ST-10); coordinates from the description field, elevations 192.26–203.71 m |
| Survey points | Real - **188,948 DGPS observations** from `Compile_Survey_Data_till_26_12_2026.shp`, up to 26 Dec 2026; 3,151 attribute labels; elevations 133.77–220.74 m (3,157 blank); UTM 44N converted to WGS84; 5,179 invalid/out-of-range points excluded |
| Survey photos | Real — 4,786 compressed photos: 943 existing (533 from `Survey_Moradabad_photos.kmz` + 410 from `ALL_IMAGES_photos.kmz`) + 3,843 new from `MORDABAD_SITE_PHOTOS_ALL_photos.kmz` (Sep–Dec 2026; 340 duplicate filenames skipped; 83 flagged CHECK) |
| Drone survey blocks | Real — 14 block KMLs |
| Ortho image | Real — `Downscaled_ORI.tif` (0.5 m) reprojected to north-up WGS84 at 2.0 m/px; full mosaic shown, white background transparent; `assets/ortho/Moradabad_Ortho_Overlay.webp` |
| DSM | Real — `DSM.tif` (5 Dec 2026), 10 m/px, elevation 127.1–161.1 m (stretch 131.8–147.8 m), colour-relief overlay masked to the outer boundary; `assets/dsm/Moradabad_DSM_Overlay.webp` |

Latest cumulative survey: primary 149.63 / 140 km, secondary 243.87 km, tertiary 489.01 km (combined 732.88 km; total 882.51 km), road 232.54 / 1,155 km, GCP 206 / 206, static 10 / 10, LiDAR 100 sq km (processing 75%), outfalls 15.

The TBM layer now uses 88 unique points from `TBM_REGISTER_UNIQUE_CLEAN (2).csv` (TBM-1 to TBM-91 with M2 and R5 variants); every point carries a POINT ID and elevation (190.51-209.96 m), with no duplicate IDs or coordinates. The GCP layer uses 202 points from `MORADABAD_CP_ELEVATION_CLEAN (2).xlsx`, which match the earlier KML coordinates and add elevations (189.00-209.45 m); the WPR reports 206 GCPs completed.

The map drain layer uses the 26 Dec classified SHPs: `Primary_Drains_till_18_12_2026.shp` (275 segments / 147.38 km), `Secondary_Drains_till_26_12_2026.shp` (1,566 deduplicated segments / 200.66 km) and `Tertiary_Drains_till_26_12_2026.shp` (6,021 deduplicated segments / 425.11 km), for **7,862 mapped segments / 773.15 km**. Two blank primary geometries and 31 duplicate secondary/tertiary geometries (3.92 km) were skipped. The map SHP total differs from the 882.51 km reported cumulative progress because the two sources differ.

The DGPS survey points layer uses `Compile_Survey_Data_till_26_12_2026.shp`: 194,127 source rows; **188,948 valid observations** (18,383 more than the 23 Dec file), with 5,179 invalid/out-of-range points excluded and 3,157 blank elevations. Up to 26 Dec 2026; 3,151 attribute labels; UTM 44N converted to WGS84.

### Meerut layers

| Layer | Status |
|---|---|
| Outer boundary | Real — SHP, 143.84 sq km |
| Ward boundary | Real — 90 wards from `MEERUT_WARD _BOUNDARY_new.shp` |
| Buffer boundary | Real - `Meerut_Survey Boundary.shp`, 188.82 sq km |
| Catchment boundary | Real - union of the 787 subcatchments in `Meerut_Subcatchments 50Ha.shp`, **400.94 sq km** |
| Subcatchments | Real - **787 subcatchment polygons** (400.94 sq km); two tagged classes from `TAG` (`meerut` → Meerut, and `1`), colour-coded |
| Drains surveyed | Real - `COMPLETE DRAINS TILL DEC 30.shp`; 12,817 mapped segments, 1,030.43 km |
| Flood hotspots | Real - **5 waterlogging hotspot points** from `Meerut_Waterlogging_Hotspots.kml` |
| TBM | 23 points parsed from `TBM.kmz` |
| Static points | 10 points parsed from `TBM.kmz` |
| Survey photos | Real - **2,607 compressed photos** from `Meerut_Survey_Photos_Georeferenced.kmz` (September–December 2026; georeferenced layer, 2,607 of 2,754 unique images; sources EXIF 1,215, Watermark OCR 1,391, UTM Screen OCR 1; 348 points fall outside the outer boundary); previous 1,180-photo layer archived in `Archive/Meerut_Photos_Previous_1180/` |
| Survey points | Real - **106,774 DGPS observations** from `DGPS POINTS COMBINED TILL DEC 09_CLEAN.csv`, up to 9 Dec 2026; elevations 189.99-258.99 m (2 blank), 268 attribute labels; UTM 43N converted to WGS84 |
| GCP marked | Not reported for Meerut |
| Drone survey blocks | Not required for Meerut |
| Ortho image | Not supplied for Meerut |

Progress figures: primary 88.08 / 80 km (100%; mapped primary alignment 75.59 km), secondary + tertiary 944.965 km (total 1,033.045 km), road 213.15 / 2,458 km, static 10 / 10, LiDAR not started, outfalls 5. No GCP points or drone blocks are reported for Meerut; LiDAR is planned with a helicopter-mounted system. The map drain layer contains 20 primary alignments (75.59 km), 189 secondary (34.21 km), 64 tertiary (11.94 km) and 12,544 unclassified segments (908.70 km). The complete 30 Dec SHP brings the map to 12,817 segments / 1,030.43 km (11 blank geometries skipped). The map total differs from the 1,033.045 km reported cumulative progress.

### Ghaziabad layers

| Layer | Status |
|---|---|
| Outer boundary | Real — SHP, 170.97 sq km |
| Ward boundary | Real - 100 wards from `GZD_Wards_100.shp` |
| Buffer boundary | Not supplied |
| Catchment boundary | Real - `GZB_Subcatchment_Boundary_1.shp`, 780.98 sq km watershed area |
| Subcatchments | Real — **1,515 subcatchment polygons** (780.97 sq km, clipped to the catchment boundary); 5 tag classes colour-coded: SubBasin-1, SubBasin-2, SubBasin-3, SubBasin-4 and WDT |
| WDT channels | Real — **2,410 channel lines** (2,317.19 km, clipped to the catchment boundary); geometry simplified for display |
| Drains surveyed | Real - 29 Oct KMZ plus 30 Oct-5 Nov, 6-12 Nov, 13-19 Nov, 20-23 Nov, 24 Nov, 27 Nov, 28 Nov, 29 Nov, 30 Nov, 1 Dec, 2 Dec, 3 Dec, 4 Dec, 5 Dec, 7 Dec, 8 Dec, 9 Dec, 10 Dec, 11–17 Dec, 18–24 Dec and 25–31 Dec SHPs; 13,361 mapped segments, 1,077.44 km |
| Flood hotspots | Real - **56 waterlogging hotspot points** from `Ghaziabad_Waterlogging_Sites.kml` |
| TBM | Real — 22 points from `Ghaziabad_Most_22_TBMs.csv`; TBM 6 is a CAD/grid point, the rest are RTK fixes |
| Static points | Real - six points from `Static Points_GZB.shp`, elevations from `GAZIABAD Main Control Points.csv`; `Static Point 8.kmz` contains ST08 |
| Survey photos | Real - 1,329 compressed photos: 298 from `Survey_Photos_photos.kmz` + 84 from `Photos_photos.kmz` + 600 from `Ghaziabad_Photos_WithCoordinates.kmz` + 347 from `20-22_photos.kmz` (23 Sep–22 Nov 2026) |
| Survey points | Real - **170,154 DGPS observations** from `All_CSV_Combined.csv`; 86 survey dates (13 Sep–19 Dec 2026), 2,768 attribute labels, UTM 43N converted to WGS84; 34 invalid or out-of-range points excluded |
| GCP marked | Not reported for Ghaziabad |
| Drone survey blocks | Not required for Ghaziabad |
| Ortho image | Not supplied for Ghaziabad |

The 29 Oct KMZ contains **3,121 source features / 102.6 km**; hierarchy was matched from the 24 Oct SHP by drain name: **1,245 primary**, **903 tertiary** and **947 unclassified** mapped segments. The 30 Oct–5 Nov SHP adds **123 segments / 102.2 km**, the 6–12 Nov SHP adds **186 segments / 59.8 km**, the 13–19 Nov SHP adds **485 segments / 96.0 km**, the 20–23 Nov SHP adds **405 segments / 71.1 km**, the 24 Nov SHP adds **109 segments / 20.0 km**, the 27 Nov SHP adds **290 segments / 40.57 km**, the 28 Nov SHP adds **135 segments / 15.43 km**, the 29 Nov SHP adds **112 segments / 23.31 km**, the 30 Nov SHP adds **161 segments / 23.98 km**, the 1 Dec SHP adds **126 segments / 17.47 km**, the 2 Dec SHP adds **145 segments / 24.78 km**, the 3 Dec SHP adds **94 segments / 18.53 km**, the 4 Dec SHP adds **148 segments / 32.66 km**, the 5 Dec SHP adds **103 segments / 15.36 km**, the 7 Dec SHP adds **295 segments / 12.97 km**, the 8 Dec SHP adds **338 segments / 10.43 km**, the 9 Dec SHP adds **498 segments / 16.95 km**, the 10 Dec SHP adds **143 segments / 15.06 km**, all shown as unclassified, the 11–17 Dec SHP adds **2,120 segments / 110.78 km** (27 tagged Primary Drain, 2,093 unclassified), the 18–24 Dec SHP adds **2,567 segments / 148.92 km** (55 tagged Tertiary Drain, 2,512 unclassified), and the 25–31 Dec SHP adds **1,683 mapped segments / 98.78 km** after removing 10 duplicate geometries (all lines untagged/Unclassified in the source), for a mapped total of **13,361 segments / 1,077.44 km**. Latest cumulative figures (31 Dec): primary 223 / 223 km (100%), secondary + tertiary 1,562.7 km (after adding 20.3 km secondary + 135.9 km tertiary on 4–10 Dec, 241.5 km reported for 11–17 Dec, 15.3 km secondary + 318.8 km tertiary for 18–24 Dec and 30.5 km secondary + 176.3 km tertiary for 25–31 Dec), road 327.88 / 3,450 km, static 6 / 6, LiDAR not started, outfalls 4. The mapped total remains below the surveyed total because the network compilation is partial.

The static-point CSV also contains an older ST3 record; the six-point SHP and the WPR set use **ST01, ST02, ST05, ST06, ST07 and ST08**.

---

## 3. Project structure

```
Dashboard-UP/
├─ index.html                  # landing page + city dashboard shell
├─ assets/
│  ├─ css/app.css              # all styles, responsive layout
│  ├─ js/app.js                # routing, rendering, Leaflet maps
│  ├─ js/auth.js               # password gate, roles and session handling
│  ├─ fonts/                   # local Manrope + IBM Plex Mono
│  └─ vendor/leaflet/          # local Leaflet 1.9.4
├─ data/
│  ├─ cities.js                # generated city metadata and progress figures
│  └─ layers/
│     ├─ firozabad.js          # generated GeoJSON layers for the map
│     ├─ saharanpur.js         # generated GeoJSON layers for the map
│     ├─ moradabad.js          # generated GeoJSON layers for the map
│     ├─ meerut.js             # generated GeoJSON layers for the map
│     ├─ ghaziabad.js          # generated GeoJSON layers for the map
│     ├─ shahjahanpur.js       # generated GeoJSON layers for the map
│     └─ _template.js          # copy-paste template for a new city
├─ Digitization Tool/          # portable daily digitization tool (Moradabad)
│  ├─ Digitize Survey.bat      # Windows drag-and-drop launcher
│  ├─ ML Draft.bat             # experimental model-based draft
│  ├─ bootstrap.ps1            # installs Python / packages automatically
│  ├─ digitize_survey.py       # builds a daily survey + drain/road package
│  ├─ ml_engine.py             # ML inference helpers
│  ├─ ml_model.pkl             # trained ML model
│  ├─ ML_REPORT.md             # model training / accuracy report
│  ├─ requirements.txt         # tool Python dependencies
│  └─ README.md                # tool usage notes
├─ Ghaziabad Digitization Tool/ # Ghaziabad November package builder
│  ├─ Digitize Ghaziabad.bat   # Windows launcher
│  ├─ bootstrap.ps1            # installs Python / packages automatically
│  ├─ digitize_gzb.py          # raw CSV → survey + manual Drain package
│  ├─ requirements.txt
│  └─ README.md
├─ tools/
│  ├─ build_data.py            # builds the two data files
│  ├─ requirements.txt         # Python dependencies for the build script
│  └─ swmm_viewer/             # local SWMM 5 / SWMM 6 test bench
│     ├─ server.py             # .inp parser, run API, static server
│     ├─ install_swmm6.py      # optional OpenSWMM 6 binding installer
│     ├─ static/               # viewer UI, charts, local Leaflet copy
│     ├─ requirements.txt      # flask + pyswmm
│     └─ README.md
├─ Incoming Data/              # source KMLs, WPRs and reports (untouched)
└─ README.md
```

The dashboard never reads from `Incoming Data` at runtime. The build script converts the relevant KMLs and progress numbers into the two local JS data files.

---

## 4. Updating the dashboard

### 4.1 Update progress figures

Progress figures live in `tools/build_data.py` in the per-city definitions (`FIROZABAD`, `SHAHJAHANPUR`, `SAHARANPUR`, `MORADABAD`, `MEERUT`, `GHAZIABAD`). Each city has:

```python
"components": {
    "primary":  {"done": 58.5, "planned": 40.7, "pct": 100.0, "unit": "km"},
    "secondary": {"done": 6.635, "planned": None, "pct": None, "unit": "km"},
    "tertiary":  {"done": 122.15, "planned": None, "pct": None, "unit": "km"},
    "road":      {"done": 197.515, "planned": 758, "pct": 26.1, "unit": "km"},
    "gcp":       {"done": 86, "planned": 86, "pct": 100.0, "unit": "nos"},
    "static":    {"done": 5, "planned": 5, "pct": 100.0, "unit": "nos"},
    "lidar":     {"done": 35.5, "planned": 35.5, "pct": 100.0, "unit": "sq km"}
},
```

Then rebuild:

```powershell
pip install -r tools/requirements.txt
python tools/build_data.py
```

The script rewrites `data/cities.js` and the Firozabad, Saharanpur, Meerut, Ghaziabad and Shahjahanpur layer files. You can also edit `data/cities.js` directly for a quick one-off number change, but the next build will overwrite it. The Moradabad layer file is generated from its own builder and kept as-is because its TBM source CSV is no longer present.

The build script uses `geopandas`, `shapely` and `pyproj`. It reads the ward KML and the primary, secondary and tertiary drain shapefiles directly from `Incoming Data`; no network access is required.

### 4.2 Build a daily digitization package

The portable `Digitization Tool` folder takes a day folder of CSV/KML point files and writes the combined survey plus Primary/Secondary/Tertiary/Drain/Roads shapefiles.

Drag the day folder onto `Digitization Tool\Digitize Survey.bat`, or run:

```powershell
python "Digitization Tool\digitize_survey.py" "Incoming Data\Moradabad\Digitization\22"
```

On a new PC the launcher installs Python if needed, creates a local `.venv`, and installs/updates the required packages automatically. It automatically uses a same-date manual folder when one exists and falls back to a point-based draft otherwise. An experimental `--ml` mode is also included; see `Digitization Tool\README.md` and `Digitization Tool\ML_REPORT.md` for accuracy and limitations.

### 4.3 Build Ghaziabad daily packages

The `Ghaziabad Digitization Tool` folder reads the raw November CSVs and the manually digitized linework, then writes standardized EPSG:32643 packages to `November\Processed\<YYYYMMDD>`:

```powershell
python "Ghaziabad Digitization Tool\digitize_gzb.py" "...\Ghaziabad\DIgitization\November"
```

It uses `Manually\<DDMMYYYY>` when available and creates a review draft only for days without manual linework. A basemap check (`--basemap esri`) scores each line against imagery and writes `BMScore`, `Review`, a CSV and a preview image. See `Ghaziabad Digitization Tool\README.md`.

### 4.4 Open the local SWMM test bench

`tools/swmm_viewer` is a small local Flask + Leaflet app for opening a SWMM
`.inp` model, drawing its network and running it with either **EPA SWMM 5.2.4**
(pySWMM) or **OpenSWMM 6.0 alpha**. It was built for the Meerut
Brahmapuri–Rithani models in `Incoming Data/Meerut/PySwmm Trial`.

Double-click **`Run SWMM Viewer.bat`** in the repository root, or:

```powershell
tools\swmm_viewer\.venv\Scripts\python.exe tools\swmm_viewer\server.py
```

Then open <http://127.0.0.1:8765>. Use the **Engine** switch in the top bar to
choose `5.2.4`, `6α`, or `WASM` (OpenSWMM 6 runs in the browser). The map
animates node depth and link flow over the report steps; click any conduit for
its HGL profile, and use the Overview, Selection, Compare and Data tabs for the
system chart, selected object, scenario comparison and result tables. Native runs
work on a copy under `tools/swmm_viewer/runs`; source model files are never
modified.

SWMM 6 is optional and installed separately from the OpenSWMM GitHub release:

```powershell
tools\swmm_viewer\.venv\Scripts\python.exe tools\swmm_viewer\install_swmm6.py
```

The launcher attempts this automatically and falls back to SWMM 5 if the wheel is
unavailable. See `tools/swmm_viewer/README.md` for the API and configuration
options.

The model folder defaults to `Incoming Data/Meerut/PySwmm Trial` and can be
changed with the `SWMM_MODEL_ROOT` environment variable or by uploading an
`.inp` in the browser.

### 4.5 Replace or add GIS layers

1. Put the new boundary / ward / drain / GCP / TBM / static-point files in a city folder under `Incoming Data`.
2. Update the file paths near the top of `tools/build_data.py` (`OUTER_KML`, `BUFFER_KML`, `GCP_KML`, `WARD_KML`, `DRAIN_SHP`).
3. Re-run `python tools/build_data.py`.

The Firozabad builder currently generates:

- `outer`, `buffer` — from KML polygons
- `gcp`, `tbm` - from the control-point KML
- `drains` - classified KML up to 29 Oct 2026
- `wards` - real ward polygons from `Firozabad_70Wardwise_Map.kml`
- `blocks` - real drone flight blocks from `Drone_Flight_Blocks_Firozabad.kml`

### 4.6 Add a new city with GIS data

Use `data/layers/_template.js` as the starting point.

1. Add a `data/layers/<city>.js` file with:

```js
window.CITY_LAYERS = window.CITY_LAYERS || {};
window.CITY_LAYERS["<city>"] = {
  center: [lat, lng],
  bounds: [[south, west], [north, east]],
  stats: { areaSqKm: 0, drainsKm: 0, gcp: 0, tbm: 0, static: 0, blocks: 0, wards: 0 },
  gcpAvailable: true,
  blocksAvailable: true,
  layers: {
    outer:  { type: "FeatureCollection", features: [] },
    buffer: { type: "FeatureCollection", features: [] },
    wards:  { type: "FeatureCollection", features: [] },
    blocks: { type: "FeatureCollection", features: [] },
    drains: { type: "FeatureCollection", features: [] },
    gcp:    { type: "FeatureCollection", features: [] },
    tbm:    { type: "FeatureCollection", features: [] },
    static: { type: "FeatureCollection", features: [] }
  },
  sources: ["Source file names"]
};
```

2. Add a `<script>` tag for the file in `index.html` after `data/layers/firozabad.js`.
3. Add the city to the `CITIES` list in `tools/build_data.py` with `"layerKey": "<city>"` and `"layersAvailable": true` (or duplicate the generated structure directly in `data/cities.js`).

The map expects the same GeoJSON properties used by the Firozabad layers. See `build_data.py` for the exact property names.

---

## 5. Data model and calculations

### Overall progress

```
overall = mean(available component %)
```

The components are primary drain, road survey, GCP marking where reported (otherwise static points), and LiDAR. Cities that do not report GCP points or drone blocks, such as Meerut and Ghaziabad, omit those components entirely.

- Each component is `min(100, completed / planned × 100)`.
- Components with no notified target are excluded from the mean and shown as completed length only.
- The mean is an unweighted average, not a schedule or earned-value measure. The city progress panel labels the overall figure as a simple mean of the available components.

### Component targets

- The primary-drain target is tentative and based on OSM.
- Firozabad's primary survey (58.5 km) exceeds the 40.7 km OSM target because the survey was extended to outfalls. It is shown as 100% with a note.
- Secondary/tertiary targets have not been notified, so those components are not assigned a percentage.
- Firozabad's road target is shown as **758 km** (latest detail table); the summary table in the same WPR states 740 km.

### Layer counts

- GCP: 85 unique identifiable point geometries in the KML; the WPR reports 86 GCPs completed.
- TBM: 2 benchmark points.
- Drains: 5,428 mapped segments from the 5 Nov SHPs, 350.0 km total.
- Wards: 70 ward polygons from `Firozabad_70Wardwise_Map.kml`. The source labels two polygons as Ward 43 and omits Ward 42; the larger 0.889 sq km polygon was relabelled Ward 42 Ram Nagar, matching the WPR, to complete the 1–70 sequence.
- LiDAR blocks: 10 drone flight blocks from the supplied KML.

---

## 6. Basemaps and attribution

The city map offers:

| Basemap | Tiles |
|---|---|
| Streets | OpenStreetMap |
| Satellite | Esri World Imagery + Esri reference labels |

The landing-page coverage map uses Google satellite tiles with the six red city markers and labels overlaid. Attribution is displayed by Leaflet in the bottom-right corner. If Google tiles are unavailable, the map falls back to OpenStreetMap automatically. For a production deployment, move the landing map to the official Google Maps JavaScript API with an API key (or use the OSM fallback as the primary basemap). The public OSM tile service is fine for demos and light internal use; for high-traffic use, use a licensed tile provider and confirm the imagery terms with Google/Esri.

The city map uses Leaflet with OSM/Esri. The landing coverage map uses Google satellite tiles without a key for this demo; if that is a production requirement, add a Google Maps JavaScript API key and either use the Google Maps JS API directly or a Leaflet Google-mutant plugin. The overlay layers can be reused.

---

## 7. Browser support

Tested with current Chrome and Edge. The layout uses CSS Grid, `backdrop-filter` and SVG. Older browsers may degrade gracefully (no blurred panels), but the data and controls remain usable.

For best results, use a desktop viewport of 1280 px or wider. Below 1200 px the layer and progress panels become bottom sheets opened by the **Layers** and **Progress** buttons.

---

## 8. Sources

- Firozabad boundary, buffer and ward KMLs: `Incoming Data/Firozabad/Ward_Boundary,Outer_Boundary_BufferMap/`
- Firozabad control points: `Incoming Data/Firozabad/GCP's and Static Points/GCP_Firozabad(86_Points).kml`
- Firozabad drone flight blocks: `Incoming Data/Firozabad/Drone_Survey_Flight_Blocks/Drone_Flight_Blocks_Firozabad.kml`
- Firozabad drain shapefiles: `Incoming Data/Firozabad/Survey_Data_Digitized_Till_now/`
- Firozabad 3 Dec PST layers: `Incoming Data/Firozabad/Survey_Data_Digitized_Till_now/PST_till_3Dec/`
- Firozabad 4 Dec tertiary update: `Incoming Data/Firozabad/Survey_Data_Digitized_Till_now/Tertiary_till_4Dec/Tertiary till 4Dec.shp`
- Firozabad flood hotspots: `Incoming Data/Flood_Hotspots/Flood_Hotspot_Locations_KML/Firozabad_Waterlogging_Hotspots.kml`
- Firozabad CAD drawing: `Incoming Data/Firozabad/DWG/FIROZABAD DRAWING-PRIMARY_DRAINS_FINAL.dwg` (converted to DXF, UTM 44N; CAD text/hatches/leaders omitted)
- Firozabad WPR: `Incoming Data/WPR _7to13/Firozbad_WPR_6Nov_to_12Nov.docx`
- Firozabad TBM points: `Incoming Data/Firozabad/TBM/TBM_27Nov.kml`
- Firozabad photos: `C:\Users\swaga\Downloads\ALL_PICS_FZD_photos (1).kmz`, `C:\Users\swaga\Downloads\26-09 to 1-10 (1).zip` (10 SW Maps KMZs), `Incoming Data/Firozabad/Photos KML/14-12-2026_photos.kmz`, `Incoming Data/Firozabad/Photos KML/16-12-2026_photos.kmz`, `Incoming Data/Firozabad/Photos KML/17-12-2026_photos.kmz` (plus matching KML files)
- Firozabad DSM: `Incoming Data/Firozabad/DSM/Firozabad-44 N_DSM.tif`
- Firozabad catchment boundary: `Incoming Data/Firozabad/Firozabad_50buffer.Subcatchments - Copy.shp`
- Firozabad subcatchments: `Incoming Data/Firozabad/Firozabad_50buffer.Subcatchments - Copy.shp`
- Firozabad micro catchments: `Incoming Data/Firozabad/Micro_Subcatchments_Firozabad 1/Micro_Subcatchments.shp`
- Firozabad DGPS survey points: `Incoming Data/Firozabad/DGPS/Firozabad_Processed_Survey_upto_10_11_2026.csv`, `Incoming Data/Firozabad/DGPS/Survey_data_12N0v_to_23Nov.shp`, `C:\Users\swaga\Downloads\FIROZABAD MERGED CSV FROM (24.11 TO 2.12) CSV.csv`
- Firozabad resurvey points: `Incoming Data/Firozabad/NEW/Resurvey_points 1.csv`
- Firozabad resurvey photos: `Incoming Data/Firozabad/NEW/Resurvey_pics/Resurvey_pics/` (10 KMZ files, including generated `26-12-2026_photos.kmz` and `28-12-2026_photos.kmz` from `resurvey_pics1.zip`: 63 geotagged photos from 28 Dec 2026, one invalid description date resolved from its filename; all 63 new photos added to resurvey layer; the supplied 25 and 26 Dec KMZ copies were already present)
- Saharanpur WPR: `Incoming Data/WPR _7to13/SRE_WPR_Submission_06_Nov_to_12_Nov_2026 1.docx`
- Saharanpur layers: `Incoming Data/Saharanpur/`
- Saharanpur TBM points: `Incoming Data/Saharanpur/TBM_SHP_KML/SAHARANPUR_TBM.csv`; elevations from `TBM_KML.kml`
- Saharanpur photos: `Incoming Data/Saharanpur/Photos KML/Saharanpur_Combined_photos.kmz`
- Saharanpur survey points: `Incoming Data/Saharanpur/DGPS Points/SAHARANPUR_COMBINED_ALL.csv`
- Saharanpur static points: `Incoming Data/Saharanpur/Static Points/SAHARANPUR STATIC POINTS 1.csv`
- Saharanpur drains: `Incoming Data/Saharanpur/Digitalised_SHP/28th_Dec/Conduits_till_Survey_28_Dec.shp`
- Saharanpur flood hotspots: `Incoming Data/Flood_Hotspots/Flood_Hotspot_Locations_KML/Saharanpur_Waterlogging_Hotspots.kml`
- Saharanpur CAD drawing: `C:\Users\swaga\Downloads\SHARANAPUR-R1.dxf` (converted from `Incoming Data/Saharanpur/DWG/SHARANAPUR-R1.dwg`, UTM 43N; CAD text/hatches omitted)
- Saharanpur CAD levels: same DXF, `DE`/`EL`/`PN`/`PT` layers (spot levels; labels visible at zoom 15+)
- Saharanpur subcatchments: `Incoming Data/Saharanpur/Subcatchments_1/SRE_DEM_10m_60Ha_Submodel_Subcatchments.shp`
- Saharanpur WDT channels: `Incoming Data/Saharanpur/WDT Channels/WDT Channels.shp`
- Saharanpur catchment boundary: `Incoming Data/Saharanpur/Catchment Outer Boundary/SRE_DEM_10m_60Ha_Submodel_Subcatchments_Outer_boundary.shp`
- Saharanpur ortho: `Incoming Data/Saharanpur/ORI/SAHARANPUR_ORTHO.ecw`
- Saharanpur DSM: `C:\Users\swaga\Downloads\SAHARANPUR DSM.tif`
- Moradabad WPR: `Incoming Data/WPR _7to13/Moradabad_WPR_7_11_2026to13_11_2026.docx`
- Moradabad layers: `Incoming Data/Moradabad/`
- Moradabad drains: `Incoming Data/Moradabad/Drains/26th Dec/Primary Drains/Primary_Drains_till_18_12_2026.shp`, `Incoming Data/Moradabad/Drains/26th Dec/Secondary Drains/Secondary_Drains_till_26_12_2026.shp`, `Incoming Data/Moradabad/Drains/26th Dec/Tertiary Drains/Tertiary_Drains_till_26_12_2026.shp`
- Moradabad flood hotspots: `PPT/Moradabad_Flooding_Hotspots.kml`
- Moradabad static points: `Incoming Data/Moradabad/Static Points Moradabad/Static_Points.csv`
- Moradabad catchment boundary: `Incoming Data/Moradabad/Moradabad_Model_Domain/Moradabad_Model_Domain.shp`
- Moradabad subcatchments: `Incoming Data/Moradabad/Subcatchments_Model_Classification/Moradabad_Catchment_R2.Subcatchments.shp` (file records UTM 43N but coordinates are UTM 44N)
- Moradabad TBM: `Incoming Data/Moradabad/TBM Points/TBM_REGISTER_UNIQUE_CLEAN (2).csv`
- Moradabad GCP: `Incoming Data/Moradabad/GCP Data/MORADABAD_CP_ELEVATION_CLEAN (2).xlsx`
- Moradabad DGPS survey points: `Incoming Data/Moradabad/Survey DGPS points/Compile_Survey_Data_till_26_12_2026/Compile_Survey_Data_till_26_12_2026.shp`
- Moradabad photos: `Incoming Data/Moradabad/Photos_26 Update/2) SITE IMAGES/ALL IMAGES/ALL_IMAGES_photos.kmz`
- Moradabad new site photos (Dec 2026): `C:\Users\swaga\Downloads\MORDABAD SITE PHOTOS ALL\MORDABAD_SITE_PHOTOS_ALL_photos.kmz`
- Moradabad ortho: `Incoming Data/Moradabad/ORI/Downscaled_ORI.tif`
- Moradabad DSM: `Incoming Data/Moradabad/DSM_05Dec/DSM/DSM.tif`
- Meerut WPR: `Incoming Data/WPR _7to13/Meerut_Weekly_Progress_Report_06Nov12Nov.docx`
- Meerut layers and TBM/static points: `Incoming Data/Meerut/`, `Incoming Data/Meerut/Drain_Data_Digitised/Meerut Survey Progress_Til 12th Nov.kml`, `Incoming Data/Meerut/TBM_KML/TBM.kmz`
- Meerut drains: `Incoming Data/Meerut/Drain_Data_Digitised/COMPLETE DRAINS TILL DEC 30/COMPLETE DRAINS TILL DEC 30.shp`
- Meerut flood hotspots: `Incoming Data/Flood_Hotspots/Flood_Hotspot_Locations_KML/Meerut_Waterlogging_Hotspots.kml`
- Meerut catchment boundary and subcatchments: `Incoming Data/Moradabad/Meerut_Subcatchments 50Ha/Meerut_Subcatchments 50Ha.shp`
- Meerut DGPS survey points: `Incoming Data/Meerut/DGPS Points/DGPS POINTS COMBINED TILL DEC 09_CLEAN.csv`
- Meerut photos: `C:\Users\swaga\Downloads\Meerut_Survey_Photos_Georeferenced.kmz` (previous 1,180-photo layer archived in `Archive/Meerut_Photos_Previous_1180/`)
- Ghaziabad WPR: `Incoming Data/WPR _7to13/Ghaziabad_WPR_20261113.docx`
- Ghaziabad layers: `Incoming Data/Ghaziabad/Boundary Shapefiles/`, `Incoming Data/Ghaziabad/Digitized Drains/`
- Ghaziabad 1-3 Dec drains: `Incoming Data/Ghaziabad/Digitized Drains/01122026/`, `02122026/`, `03122026/`
- Ghaziabad 4-10 Dec drains: `Incoming Data/Ghaziabad/Digitized Drains/04122026/`, `05122026/`, `07122026/`, `08122026/`, `09122026/`, `10122026/`
- Ghaziabad 11–17 Dec drains: `Incoming Data/Ghaziabad/Digitized Drains/Drains (11Dec_17Dec)/Drains (11Dec_17Dec).shp`
- Ghaziabad 18–24 Dec drains: `Incoming Data/Ghaziabad/Digitized Drains/Drains (18 Dec to 24 Dec)/Drains (18 Dec to 24 Dec).shp`
- Ghaziabad 25–31 Dec drains: `Incoming Data/Ghaziabad/Digitized Drains/Drains (25 Dec to 31 Dec)/Drains (25 Dec to 31 Dec).shp`
- Ghaziabad flood hotspots: `Incoming Data/Flood_Hotspots/Flood_Hotspot_Locations_KML/Ghaziabad_Waterlogging_Sites.kml`
- Ghaziabad catchment boundary: `Incoming Data/Ghaziabad/Subcatchment_Boundary/GZB_Subcatchment_Boundary_1.shp`
- Ghaziabad subcatchments and WDT channels: `Incoming Data/Ghaziabad/New Catchment/GZB/Subcatchments.shp`, `Incoming Data/Ghaziabad/WDT Channels (GZB)/WDT Channels.shp`
- Ghaziabad photos: `Incoming Data/Ghaziabad/Photos/Photos_photos.kmz`, `Incoming Data/Ghaziabad/KMZ_Photos/KMZ_Photos/Ghaziabad_Photos_WithCoordinates.kmz`, `Incoming Data/Ghaziabad/Photos/20-22/20-22_photos.kmz`
- Ghaziabad DGPS survey points: `Incoming Data/Ghaziabad/DGPS_Update/All_CSV_Combined.csv`
- Ghaziabad static points: `Incoming Data/Ghaziabad/Static Points/`
- Ghaziabad TBM points: `Incoming Data/Ghaziabad/TBM/Ghaziabad_Most_22_TBMs.csv`
- Shahjahanpur WPR: `Incoming Data/WPR _7to13/Weekly Report_ UP_Shahajanpur_ 6th Nov to 12th Nov.docx`
- Shahjahanpur layers: `Incoming Data/Shahjahanpur/`
- Shahjahanpur ortho: `Incoming Data/Shahjahanpur/Ortho/ORI.tif`
- Shahjahanpur photos: `Incoming Data/Shahjahanpur/Photos/Photos KML/Shahjahanpur_Photos_Combined_640px.kmz`
- Shahjahanpur TBM: `Incoming Data/Shahjahanpur/SHAHJANPUR MERGED TBM EXCEL.xlsx`
- Shahjahanpur named primary drains: `Incoming Data/Shahjahanpur/Names Drains/Primary drains (lined vs unlined) & outfall.kmz`
- Shahjahanpur catchments: `Incoming Data/Shahjahanpur/Catchments/45 Primary Drain Catchment.shp`
- Shahjahanpur drains: `Incoming Data/Shahjahanpur/Survey classification/Survey classification.shp`
- Shahjahanpur flood hotspots: `Incoming Data/Flood_Hotspots/Flood_Hotspot_Locations_KML/Shahjahanpur_Drain_Problem_Locations.kml`
- Shahjahanpur DGPS survey points: `Incoming Data/Shahjahanpur/SHAHJAHANPUR_ALL_POINTS_MERGED_Till_30th_Nov.csv`
- Shahjahanpur DSM: `C:\Users\swaga\Downloads\SAHJANPUR 44N_DSM.tif`
- Basemap imagery: Google, Esri and its data providers; OSM © OpenStreetMap contributors

A downscaled copy of the Firozabad orthomosaic is available at `assets/ortho/Firozabad_Ortho_Downscaled.tif` — 14.4 MB, 6,116 × 5,987 px, about 1.33 m resolution, EPSG:32644, JPEG-compressed GeoTIFF. The map layer uses `assets/ortho/Firozabad_Ortho_Overlay.webp` (4.96 MB), masked to the city boundary. The 195 MB source file under `Incoming Data` is left unchanged.

The Firozabad DSM layer is generated from `Firozabad-44 N_DSM.tif` (75,691 × 74,096 px, 0.108 m, float32, EPSG:32644), reprojected to north-up EPSG:4326 at 2.67 m/px (3,090 × 3,052 px), masked to the Nagar Nigam outer boundary with nodata transparent and saved as `assets/dsm/Firozabad_DSM_Overlay.webp` (1.1 MB, hypsometric tint plus hillshade). A neutral grayscale variant is at `assets/dsm/Firozabad_DSM_Greyscale.webp`; layer metadata is in `assets/dsm/Firozabad_DSM_Overlay.json`.

No source files under `Incoming Data` are modified by the dashboard.
