window.DASHBOARD = {
  "meta": {
    "project": "Survey, Collection of Data, Preparation of Integrated Urban Storm Water Drainage Master Plan (IUSWDMP)",
    "shortProject": "IUSWDMP Progress",
    "state": "Uttar Pradesh",
    "generated": "2027-01-01",
    "latestReport": "25 Dec 2026 – 1 Jan 2027",
    "latestReportDate": "2027-01-01",
    "overallMethod": "Simple average of the available component percentages: primary drain, road survey, GCP or static points where reported, and LiDAR. Secondary/tertiary components are excluded where a target has not been notified.",
    "basemaps": "OSM Streets and Esri World Imagery",
    "dataNotes": [
      "Firozabad GIS layers are derived from the supplied boundary, buffer, ward and GCP KML files.",
      "Firozabad drains are the primary, secondary and tertiary survey shapefiles up to 22 Oct 2026.",
      "Firozabad ward boundaries, drains and drone flight blocks are real survey layers.",
      "Saharanpur GIS layers are derived from the supplied outer boundary, ward KML, AOI, drone blocks, conduits, GCP and TBM files.",
      "Moradabad GIS layers are derived from the supplied outer boundary, ward label KML, AOI, drains, GCP, TBM and drone block files.",
      "Meerut GIS layers are derived from the supplied boundaries, wards, drains and TBM.kmz; no GCP points or drone blocks are reported.",
      "Ghaziabad GIS layers are derived from the supplied outer boundary, 100-ward SHP, 29 Oct drain KMZ with the 5 Nov weekly SHP, six-point static SHP and 22-point TBM CSV; no buffer or drone-block layers were supplied.",
      "Shahjahanpur GIS layers are derived from the supplied boundary, 60-ward KML, drain KML, GCP KML, SP+TBM KML and drone-block KML.",
      "Progress numbers are taken from the latest WPR period, 25 Dec 2026 – 1 Jan 2027."
    ]
  },
  "cities": [
    {
      "id": "firozabad",
      "name": "Firozabad",
      "shortName": "Firozabad",
      "state": "Uttar Pradesh",
      "coords": [
        27.157,
        78.405
      ],
      "status": "reporting",
      "statusLabel": "Reporting",
      "reportPeriod": "25 Dec 2026 – 1 Jan 2027",
      "reportIssued": "2027-01-01",
      "reportDate": "2027-01-01",
      "area": {
        "rfp": 35.49,
        "kml": 35.08,
        "unit": "sq km"
      },
      "outfalls": 3,
      "surveyTeam": {
        "base": 2,
        "rovers": 1,
        "members": 10
      },
      "components": {
        "primary": {
          "done": 72.244,
          "planned": 40.7,
          "pct": 100.0,
          "unit": "km",
          "decimals": 3,
          "note": "72.244 km surveyed; target 40.7 km (extended to outfalls)"
        },
        "secondary": {
          "done": null,
          "planned": null,
          "pct": null,
          "unit": "km"
        },
        "tertiary": {
          "done": null,
          "planned": null,
          "pct": null,
          "unit": "km"
        },
        "road": {
          "done": 388.715,
          "planned": 758,
          "pct": 51.3,
          "unit": "km",
          "note": "Target 758 km per detail table; summary states 740 km"
        },
        "gcp": {
          "done": 86,
          "planned": 86,
          "pct": 100.0,
          "unit": "nos"
        },
        "static": {
          "done": 5,
          "planned": 5,
          "pct": 100.0,
          "unit": "nos"
        },
        "lidar": {
          "done": 35.5,
          "planned": 35.5,
          "pct": 100.0,
          "unit": "sq km",
          "note": "Acquisition complete; processing in progress (ORI received 17 Oct)"
        },
        "secondaryTertiary": {
          "done": 644,
          "planned": null,
          "pct": 100.0,
          "unit": "km",
          "decimals": 0,
          "note": "Combined secondary and tertiary drains; target not notified"
        }
      },
      "milestones": [
        {
          "date": "28 Aug 2026",
          "label": "DGPS survey commenced",
          "status": "done"
        },
        {
          "date": "16 Sep 2026",
          "label": "Inception report submitted",
          "status": "done"
        },
        {
          "date": "19 Sep 2026",
          "label": "Drone permission received",
          "status": "done"
        },
        {
          "date": "24 Sep 2026",
          "label": "LiDAR acquisition started",
          "status": "done"
        },
        {
          "date": "28 Sep 2026",
          "label": "LiDAR acquisition completed",
          "status": "done"
        },
        {
          "date": "10 Oct 2026",
          "label": "Ward boundary KMZ submitted for verification",
          "status": "done"
        },
        {
          "date": "17 Oct 2026",
          "label": "Orthophoto (ORI) received",
          "status": "done"
        },
        {
          "date": "12 Nov 2026",
          "label": "Latest reporting period closed",
          "status": "done"
        },
        {
          "date": "Pending",
          "label": "Nagar Nigam ward-boundary verification",
          "status": "pending"
        },
        {
          "date": "In progress",
          "label": "LiDAR data processing",
          "status": "active"
        }
      ],
      "notes": [
        "Latest WPR period: 25 Dec 2026 – 1 Jan 2027. Latest cumulative survey: primary 72.244 km, secondary + tertiary 644 km (total 716.244 km); road 388.715 km.",
        "Overall progress is the simple average of primary drains, road survey, GCP marking and LiDAR acquisition percentages.",
        "The primary-drain target (40.7 km) is tentative and based on OSM; the surveyed length includes extensions to outfalls.",
        "Secondary and tertiary drain targets have not been notified, so only the combined completed length (644 km) is shown.",
        "Drain progress uses reported cumulative figures: primary 72.244 km and secondary + tertiary 644 km (716.244 km total). The map layer uses the 4 Dec SHP (11,546 segments / 835.0 km).",
        "Map drains use the 3 Dec PST update plus the 4 Dec tertiary file: 11,546 mapped segments and 835.0 km (primary 120.71 km, secondary 55.02 km, tertiary 659.27 km). The new primary file includes outfall extensions; the new secondary replaces the 26 Nov base while the 29–30 Nov secondary additions remain; the new tertiary replaces the 29–30 Nov tertiary additions while the 26 Nov tertiary base remains.",
        "The road target is 758 km in the latest detail table; the summary table states 740 km.",
        "Ward-boundary verification by Nagar Nigam is pending.",
        "The supplied 70-ward KML labels two polygons as Ward 43 and omits Ward 42; the larger 0.889 sq km polygon was relabelled Ward 42 Ram Nagar, matching the WPR, to complete the 1–70 sequence.",
        "The GCP KML contains 85 unique identifiable point geometries; the WPR reports 86 GCPs completed.",
        "The TBM layer uses TBM_KML (1).kml: 18 benchmarks, 8 with RL values; the remaining 10 points have no RL in the supplied KML.",
        "Ward boundaries, drains and drone flight blocks are real survey layers."
      ],
      "overall": 84.3,
      "layersAvailable": true,
      "layerKey": "firozabad"
    },
    {
      "id": "shahjahanpur",
      "name": "Shahjahanpur",
      "shortName": "Shahjahanpur",
      "state": "Uttar Pradesh",
      "coords": [
        27.8815,
        79.9107
      ],
      "status": "reporting",
      "statusLabel": "Reporting",
      "reportPeriod": "25 Dec 2026 – 1 Jan 2027",
      "reportIssued": "2027-01-01",
      "reportDate": "2027-01-01",
      "area": {
        "rfp": 56.24,
        "kml": 56.46,
        "unit": "sq km"
      },
      "outfalls": 45,
      "surveyTeam": {
        "base": 2,
        "rovers": 4,
        "members": 6
      },
      "components": {
        "primary": {
          "done": 34.64,
          "planned": 31.4,
          "pct": 100.0,
          "unit": "km",
          "decimals": 2,
          "note": "34.64 km mapped primary SHP; 31.4 km target exceeded"
        },
        "secondaryTertiary": {
          "done": 473.76,
          "planned": null,
          "pct": null,
          "unit": "km",
          "decimals": 2,
          "note": "Combined SHP secondary + tertiary + unclassified (57.04 + 412.12 + 4.60 km); target not notified"
        },
        "road": {
          "done": 367,
          "planned": 740,
          "pct": 49.6,
          "unit": "km"
        },
        "gcp": {
          "done": 77,
          "planned": 77,
          "pct": 100.0,
          "unit": "nos"
        },
        "static": {
          "done": 5,
          "planned": 5,
          "pct": 100.0,
          "unit": "nos"
        },
        "lidar": {
          "done": 54.825,
          "planned": 54.825,
          "pct": 100.0,
          "unit": "sq km",
          "note": "Ortho received 2 Nov, DSM 6 Nov; DTM processing expected 3rd week of Nov; 1.63 sq km restricted area excluded"
        },
        "tbm": {
          "done": 71,
          "planned": null,
          "pct": null,
          "unit": "nos"
        }
      },
      "milestones": [
        {
          "date": "02 Sep 2026",
          "label": "DGPS survey commenced",
          "status": "done"
        },
        {
          "date": "16 Sep 2026",
          "label": "Inception report submitted",
          "status": "done"
        },
        {
          "date": "22 Sep 2026",
          "label": "DGPS calibration report submitted",
          "status": "done"
        },
        {
          "date": "28 Sep 2026",
          "label": "LiDAR drone acquisition started",
          "status": "done"
        },
        {
          "date": "12 Oct 2026",
          "label": "LiDAR drone acquisition completed",
          "status": "done"
        },
        {
          "date": "12 Nov 2026",
          "label": "Latest reporting period closed",
          "status": "done"
        },
        {
          "date": "Nov 2026",
          "label": "LiDAR DTM processing expected",
          "status": "pending"
        }
      ],
      "notes": [
        "Latest WPR period: 25 Dec 2026 – 1 Jan 2027; drain progress updated from the 4 Dec classified SHP.",
        "City area is 56.24 sq km as per the RFP and 40.1 sq km as per the ward KML; the supplied outer boundary measures 56.46 sq km.",
        "Latest cumulative survey: primary 34.64 km, secondary/tertiary 473.76 km (total 508.40 km), road 367 km, GCP 77 / 77, static 5 / 5.",
        "The 4 Dec survey classification SHP contains 5,779 features and 508.4 km: primary 34.652 km, secondary 57.058 km, tertiary 412.2216 km; 8 canal/road/other segments (4.6 km) are unclassified.",
        "Progress uses the classified SHP: secondary 57.04 + tertiary 412.12 + unclassified 4.60 = 473.76 km combined.",
        "The map drains layer has been updated to the 4 Dec survey classification (5,779 segments / 508.4 km).",
        "LiDAR acquisition covered 54.825 sq km; 1.63 sq km is excluded as Army/Jail restricted area. Ortho and DSM are received; DTM processing is expected in the 1st week of December.",
        "Static points come from SP+TBM Locations.kml; the TBM layer is built from SHAHJANPUR MERGED TBM EXCEL.xlsx (71 rows, 71 benchmarks; TBM and TBM6 are 4 cm apart).",
        "The drone-block KML contains 28 polygons including a Jail area; the Jail polygon is excluded, leaving 27 survey blocks.",
        "The ortho overlay is generated from ORI.tif at 1.9 m resolution and masked to the outer boundary."
      ],
      "gcpAvailable": true,
      "blocksAvailable": true,
      "layersAvailable": true,
      "layerKey": "shahjahanpur",
      "overall": 86.7,
      "outerLabel": "Survey Boundary"
    },
    {
      "id": "saharanpur",
      "name": "Saharanpur",
      "shortName": "Saharanpur",
      "state": "Uttar Pradesh",
      "coords": [
        29.964,
        77.546
      ],
      "status": "reporting",
      "statusLabel": "Reporting",
      "reportPeriod": "25 Dec 2026 – 1 Jan 2027",
      "reportIssued": "2027-01-01",
      "reportDate": "2027-01-01",
      "area": {
        "rfp": 73.7,
        "kml": 80.544,
        "unit": "sq km"
      },
      "outfalls": 6,
      "surveyTeam": {
        "base": 1,
        "rovers": 2,
        "members": 4
      },
      "components": {
        "primary": {
          "done": 14.51,
          "planned": 14.6,
          "pct": 99.4,
          "unit": "km",
          "note": "14.51 km mapped primary SHP against 14.6 km planned",
          "decimals": 2
        },
        "secondary": {
          "done": 83.421,
          "planned": null,
          "pct": null,
          "unit": "km",
          "decimals": 3,
          "note": "Secondary drains; target not notified"
        },
        "tertiary": {
          "done": 722.33,
          "planned": null,
          "pct": null,
          "unit": "km",
          "decimals": 3,
          "note": "Tertiary drains; target not notified"
        },
        "road": {
          "done": 173.119,
          "planned": 1298.41,
          "pct": 13.3,
          "unit": "km"
        },
        "gcp": {
          "done": 182,
          "planned": 182,
          "pct": 100.0,
          "unit": "nos"
        },
        "static": {
          "done": 5,
          "planned": 5,
          "pct": 100.0,
          "unit": "nos"
        },
        "lidar": {
          "done": 90,
          "planned": 90,
          "pct": 100.0,
          "unit": "sq km",
          "note": "LiDAR acquisition complete; point-cloud processing in progress; 10 sq km jail area excluded"
        }
      },
      "milestones": [],
      "notes": [
        "Latest WPR period: 25 Dec 2026 – 1 Jan 2027; drain progress updated from the 28 Dec conduit SHP.",
        "City area is 73.7 sq km as per the RFP and 80.544 sq km as per the WPR KML.",
        "Progress cumulative survey: primary 14.51 km, secondary 83.421 km, tertiary 722.33 km (secondary + tertiary 805.751 km; total 820.261 km), road 173.119 km, GCP 182 / 182, static 5 / 5, river 22.38 km.",
        "LiDAR acquisition covered 90 sq km; a 10 sq km jail area is excluded as a restricted area.",
        "The map drains layer uses the 28 Dec conduit SHP (Conduits_till_Survey_28_Dec.shp).",
        "The 28 Dec SHP contains 24,534 source segments and 793.17 km. After removing duplicate geometry, 24,447 segments / 789.35 km are mapped: primary 13.91 km, secondary 82.22 km, tertiary 658.52 km, natural streams 22.59 km and unclassified/canal 12.12 km. Classification comes from the SHP's DRAIN_CLAS field; 258 unclassified and 162 canal segments are mapped as Unclassified. The progress tab uses the supplied secondary 83.421 km and tertiary 722.33 km; the map layer includes natural streams and unclassified separately. The map SHP total differs from the 820.261 km reported cumulative progress.",
        "The GCP KML contains 182 placemarks; 181 unique name-and-location points are mapped, matching the WPR total of 182 completed GCPs within one point.",
        "The TBM CSV contains 42 rows and 40 unique labels (TBM1 and TBM3 repeat). All 42 CSV points are mapped; matching elevations come from TBM_KML.kml.",
        "Previous progress values were secondary 63.425 km and tertiary 554.575 km; updated to secondary 83.421 km and tertiary 722.33 km.",
        "The AOI KML is used as the buffer boundary."
      ],
      "layersAvailable": true,
      "layerKey": "saharanpur",
      "overall": 78.3
    },
    {
      "id": "moradabad",
      "name": "Moradabad",
      "shortName": "Moradabad",
      "state": "Uttar Pradesh",
      "coords": [
        28.8386,
        78.7733
      ],
      "status": "reporting",
      "statusLabel": "Reporting",
      "reportPeriod": "25 Dec 2026 – 1 Jan 2027",
      "reportIssued": "2027-01-01",
      "reportDate": "2027-01-01",
      "area": {
        "rfp": 85.2,
        "kml": 64.52,
        "unit": "sq km"
      },
      "outfalls": 15,
      "surveyTeam": {
        "base": 4,
        "rovers": 11,
        "members": 16,
        "teams": 4
      },
      "components": {
        "primary": {
          "done": 149.63,
          "planned": 140,
          "pct": 100.0,
          "unit": "km",
          "note": "149.63 km cumulative alignment; 140 km target exceeded",
          "decimals": 2
        },
        "secondary": {
          "done": 243.87,
          "planned": null,
          "pct": null,
          "unit": "km",
          "decimals": 2
        },
        "tertiary": {
          "done": 489.01,
          "planned": null,
          "pct": null,
          "unit": "km",
          "decimals": 2
        },
        "road": {
          "done": 232.54,
          "planned": 1155,
          "pct": 20.1,
          "unit": "km"
        },
        "gcp": {
          "done": 206,
          "planned": 206,
          "pct": 100.0,
          "unit": "nos"
        },
        "static": {
          "done": 10,
          "planned": 10,
          "pct": 100.0,
          "unit": "nos"
        },
        "lidar": {
          "done": 100,
          "planned": 100,
          "pct": 100.0,
          "unit": "sq km",
          "note": "LiDAR acquisition complete (100 sq km); data processing 75% completed"
        }
      },
      "milestones": [],
      "notes": [
        "Latest WPR period: 25 Dec 2026 – 1 Jan 2027; drain progress updated from latest supply; drain map updated from 26 Dec classified SHPs; survey points updated to 26 Dec 2026.",
        "City area is 85.2 sq km as per the RFP and 64.52 sq km as per the Nagar Nigam KML.",
        "Latest cumulative survey: primary 149.63 km, secondary 243.87 km, tertiary 489.01 km (total 882.51 km), road 232.54 km, GCP 206 / 206, static 10 / 10.",
        "Drain progress: primary 149.63 km, secondary 243.87 km and tertiary 489.01 km (882.51 km total). The map layer uses the 26 Dec classified SHPs (Primary_Drains_till_18_12_2026.shp, Secondary_Drains_till_26_12_2026.shp and Tertiary_Drains_till_26_12_2026.shp): 7,862 mapped segments / 773.15 km (275 primary, 1,566 secondary and 6,021 tertiary segments; duplicate geometries removed). The map SHP total differs from the reported progress total.",
        "The WPR reports 69.123 km of actual invert/desilting on primary drains.",
        "The GCP layer uses 202 points from MORADABAD_CP_ELEVATION_CLEAN (2).xlsx, matching the earlier KML coordinates and adding elevations (189.00–209.45 m); the WPR reports 206 GCPs completed.",
        "The TBM layer uses 88 unique points from TBM_REGISTER_UNIQUE_CLEAN (2).csv (TBM-1 to TBM-91 with M2 and R5 variants), each with a POINT ID and elevation (190.51–209.96 m); no duplicate IDs or coordinates.",
        "The AOI KML is used as the buffer boundary.",
        "LiDAR area is 100 sq km, 14 blocks; data processing is 75% completed.",
        "Outfalls identified: 15 (subject to change).",
        "Survey points use Compile_Survey_Data_till_26_12_2026.shp: 188,948 valid DGPS observations up to 26 Dec 2026; 3,151 attribute labels; elevations 133.77–220.74 m (3,157 blank); 5,179 invalid/out-of-range points excluded."
      ],
      "layersAvailable": true,
      "layerKey": "moradabad",
      "overall": 78.8
    },
    {
      "id": "meerut",
      "name": "Meerut",
      "shortName": "Meerut",
      "state": "Uttar Pradesh",
      "coords": [
        28.9845,
        77.7064
      ],
      "status": "reporting",
      "statusLabel": "Reporting",
      "reportPeriod": "25 Dec 2026 – 1 Jan 2027",
      "reportIssued": "2027-01-01",
      "reportDate": "2027-01-01",
      "area": {
        "rfp": 141.94,
        "kml": 143.83,
        "unit": "sq km"
      },
      "outfalls": 5,
      "surveyTeam": {
        "base": 3,
        "rovers": 10,
        "members": 16
      },
      "aerialSurvey": {
        "status": "Data Analysis & Processing"
      },
      "components": {
        "primary": {
          "done": 88.08,
          "planned": 80,
          "pct": 100.0,
          "unit": "km",
          "note": "88.08 km cumulative alignment; 80 km target exceeded",
          "decimals": 2
        },
        "secondaryTertiary": {
          "done": 944.965,
          "planned": null,
          "pct": null,
          "unit": "km",
          "note": "Combined secondary and tertiary drains through 30 Dec; target not notified",
          "decimals": 3
        },
        "static": {
          "done": 10,
          "planned": 10,
          "pct": 100.0,
          "unit": "nos"
        },
        "lidar": {
          "done": 0,
          "planned": 1,
          "pct": 0.0,
          "unit": "batch",
          "note": "Helicopter-mounted LiDAR; agency finalisation under process"
        },
        "road": {
          "done": 213.15,
          "planned": 2458,
          "pct": 8.7,
          "unit": "km"
        }
      },
      "milestones": [],
      "notes": [
        "Latest WPR period: 25 Dec 2026 – 1 Jan 2027; drain progress updated from the 30 Dec SHP.",
        "City area is 141.94 sq km as per the RFP and 143.83 sq km as per the KML.",
        "Latest cumulative survey: primary 88.08 km, secondary/tertiary 944.965 km (total 1033.045 km), static 10 / 10.",
        "Primary progress is shown against the 80 km tentative OSM plan; cumulative alignment is 88.08 km.",
        "DGPS deployment is 3 base, 10 rovers and 16 team members.",
        "No GCP data is reported for Meerut.",
        "No drone flight blocks are required; LiDAR is planned with a helicopter-mounted system and is not started.",
        "TBM and static points are taken from the supplied TBM.kmz.",
        "The map drain layer contains 20 primary alignments (75.59 km), 189 secondary (34.21 km), 64 tertiary (11.94 km) and 12,544 unclassified segments (908.70 km).",
        "Map drains use the 30 Dec complete SHP: 12,817 mapped segments / 1,030.43 km (11 blank geometries skipped; this differs from the 1033.045 km reported progress). Only tagged source layers carry a hierarchy; untagged segments are included in the combined Secondary & Tertiary card.",
        "Outfalls identified: 5."
      ],
      "gcpAvailable": false,
      "blocksAvailable": false,
      "lidarCard": false,
      "layersAvailable": true,
      "layerKey": "meerut",
      "overall": 50.5
    },
    {
      "id": "ghaziabad",
      "name": "Ghaziabad",
      "shortName": "Ghaziabad",
      "state": "Uttar Pradesh",
      "coords": [
        28.6692,
        77.4538
      ],
      "status": "reporting",
      "statusLabel": "Reporting",
      "reportPeriod": "25 Dec 2026 – 1 Jan 2027",
      "reportIssued": "2027-01-01",
      "reportDate": "2027-01-01",
      "area": {
        "rfp": 225,
        "kml": 170.97,
        "unit": "sq km"
      },
      "outfalls": 4,
      "surveyTeam": {
        "base": 3,
        "rovers": 14,
        "members": 18
      },
      "aerialSurvey": {
        "status": "Permission awaited"
      },
      "components": {
        "primary": {
          "done": 223,
          "planned": 223,
          "pct": 100.0,
          "unit": "km",
          "note": "223 km cumulative (100% of the 223 km plan)"
        },
        "secondary": {
          "done": null,
          "planned": null,
          "pct": null,
          "unit": "km"
        },
        "tertiary": {
          "done": null,
          "planned": null,
          "pct": null,
          "unit": "km"
        },
        "secondaryTertiary": {
          "done": 1562.7,
          "planned": null,
          "pct": null,
          "unit": "km",
          "note": "Combined secondary + tertiary length through 31 Dec; target not notified",
          "decimals": 1
        },
        "road": {
          "done": 327.88,
          "planned": 3450,
          "pct": 9.5,
          "unit": "km"
        },
        "static": {
          "done": 6,
          "planned": 6,
          "pct": 100.0,
          "unit": "nos"
        },
        "lidar": {
          "done": 0,
          "planned": 1,
          "pct": 0.0,
          "unit": "batch",
          "note": "Helicopter-mounted LiDAR; agency finalisation pending"
        }
      },
      "milestones": [
        {
          "date": "13 Sep 2026",
          "label": "DGPS survey commenced",
          "status": "done"
        },
        {
          "date": "16 Sep 2026",
          "label": "Inception report submitted",
          "status": "done"
        },
        {
          "date": "22 Sep 2026",
          "label": "DGPS calibration report submitted",
          "status": "done"
        },
        {
          "date": "12 Nov 2026",
          "label": "Latest reporting period closed",
          "status": "done"
        },
        {
          "date": "Pending",
          "label": "Helicopter LiDAR - agency finalisation",
          "status": "pending"
        }
      ],
      "notes": [
        "Latest WPR period: 25 Dec 2026 – 1 Jan 2027; drain totals updated to 31 Dec 2026.",
        "Overall progress is the simple average of the available component percentages (primary drains, road survey, static points and LiDAR).",
        "City area is 225 sq km as per the RFP and 170.97 sq km as per the supplied outer boundary.",
        "Outfalls identified: Shahberi, Raj Nagar Extension, Hindon Ghat and Hindon cut to Yamuna.",
        "Latest cumulative survey: primary 223 km, road 327.88 km, secondary/tertiary 1562.7 km, static 6 / 6.",
        "Primary invert-level survey added 11 km this week; cumulative with invert levels is 171.5 km.",
        "Current DGPS deployment is 3 base and 14 rovers with 18 team members.",
        "Secondary/tertiary cumulative length updated to 1562.7 km after adding 206.8 km (30.5 km secondary + 176.3 km tertiary) reported for 25–31 Dec.",
        "Drain progress adds the 25 Nov (31.1 km), 26 Nov (27.2 km), 1–3 Dec (29.1 km tertiary), 4–10 Dec (20.3 km secondary + 135.9 km tertiary), 11–17 Dec (241.5 km reported), 18–24 Dec (15.3 km secondary + 318.8 km tertiary) and 25–31 Dec (30.5 km secondary + 176.3 km tertiary) digitized lengths. The map layer adds the 25–31 Dec SHP (1,683 mapped segments / 98.78 km after removing 10 duplicate rows; all lines untagged/Unclassified in the source) for a total of 13,361 segments / 1,077.44 km.",
        "The supplied outer boundary and 100-ward SHP are used for the map; no buffer or AOI layer was supplied.",
        "Static points are mapped from the supplied six-point SHP, with elevations from the main control-point CSV. The KMZ contains Static Point 8 only and is included in the SHP.",
        "TBM layer contains 22 benchmarks from Ghaziabad_Most_22_TBMs.csv; TBM 6 is a CAD/grid point and the rest are RTK fixes.",
        "No drone-block or ortho layers were supplied.",
        "About 80% of the city area is in a red zone, restricting drone operations; LiDAR is planned with a helicopter-mounted system.",
        "Secondary/tertiary target has not been notified; only the combined completed length is reported."
      ],
      "overall": 44.9,
      "gcpAvailable": false,
      "blocksAvailable": false,
      "lidarCard": false,
      "layersAvailable": true,
      "layerKey": "ghaziabad"
    }
  ]
};
