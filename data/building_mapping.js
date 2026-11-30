/**
 * Sai Noi Campus Building Mapping Data (Pre-bundled)
 * Auto-generated: 2026-11-18T01:58:55.442Z
 */
window.SAINOI_BUILDING_MAPPING = {
  "schema_version": "1.0.0",
  "generated_at": "2026-11-18T01:58:55.441Z",
  "site": "การไฟฟ้าฝ่ายผลิตแห่งประเทศไทย สำนักงานไทรน้อย (EGAT Sai Noi)",
  "disclaimer": "โมเดลและตำแหน่งอาคารในระยะนำร่อง (Pilot) เป็นภาพจำลองเชิงสัญลักษณ์ (Symbolic Representation) จัดวางเพื่อความสะดวกในการสำรวจข้อมูล ไม่ใช่แบบสำรวจรังวัดจริง และไม่มีการใช้ขนาดจำลองคำนวณพื้นที่หรือ kWh/m²",
  "double_counting_policy": "ยอดการใช้ไฟฟ้ารวมของแต่ละอาคารคำนวณจากมิเตอร์ประธาน (Main Meter/MDB) เท่านั้น โดยมิเตอร์ย่อย (Sub-meters) ใช้สำหรับแจกแจงรายละเอียดและจะไม่ถูกนำไปบวกรวมกับมิเตอร์ประธานเพื่อป้องกันการนับซ้ำ",
  "buildings_count": 29,
  "buildings": {
    "B.0001": {
      "building_id": "B.0001",
      "b_code": "B.0001",
      "name": "บ.0001 อาคาร FLAT",
      "short_name": "อาคารแฟลต 4 ชั้น (บ.0001)",
      "category": "residential",
      "category_th": "อาคารพักอาศัย",
      "floors": 4,
      "description": "อาคารที่พักอาศัยสวัสดิการพนักงาน 4 ชั้น ริมสระน้ำ 2",
      "dimensions": {
        "width": 16,
        "depth": 32,
        "height": 14
      },
      "layout_position": {
        "x": -195,
        "y": 0,
        "z": 60
      },
      "color_base": "#A855F7",
      "roof_type": "residential_balcony",
      "metering": {
        "main_meter_id": "B.0001__FL01__MDB",
        "all_main_meters": [
          "B.0001__FL01__MDB"
        ],
        "sub_meters_count": 0,
        "sub_meters": [],
        "total_meters": 1,
        "aggregation_rule": "USE_PRIMARY_MAIN_METER_AVOID_DOUBLE_COUNTING"
      },
      "departments": [
        "อบค."
      ],
      "department_shares": {
        "อบค.": 1
      },
      "area_m2": null,
      "mapping_status": "verified",
      "is_surveyed_coord": true,
      "model_source": "masterplan_2565_revised",
      "rotation_y": 1.5707963267948966,
      "hidden": false
    },
    "D.0015": {
      "building_id": "D.0015",
      "b_code": "D.0015",
      "name": "ต.015 โรงซ่อมเครื่องจักรกล อหข.",
      "short_name": "โรงซ่อมเครื่องจักรกล (ต.015)",
      "category": "workshop",
      "category_th": "โรงซ่อมบำรุง",
      "floors": 1,
      "description": "โรงซ่อมบำรุงเครื่องจักรกล อสร. ติด ท.0012",
      "dimensions": {
        "width": 26,
        "depth": 18,
        "height": 9
      },
      "layout_position": {
        "x": -130,
        "y": 0,
        "z": -175
      },
      "color_base": "#94A3B8",
      "roof_type": "industrial_gable",
      "metering": {
        "main_meter_id": "D.0015__FL01__MDB",
        "all_main_meters": [
          "D.0015__FL01__MDB"
        ],
        "sub_meters_count": 0,
        "sub_meters": [],
        "total_meters": 1,
        "aggregation_rule": "USE_PRIMARY_MAIN_METER_AVOID_DOUBLE_COUNTING"
      },
      "departments": [
        "อสร."
      ],
      "department_shares": {
        "อสร.": 1
      },
      "area_m2": null,
      "mapping_status": "verified",
      "is_surveyed_coord": true,
      "model_source": "masterplan_2565_revised",
      "rotation_y": 4.71238898038469,
      "hidden": false
    },
    "D.0017": {
      "building_id": "D.0017",
      "b_code": "D.0017",
      "name": "ต.0017 อาคาร โรงอาหาร",
      "short_name": "โรงอาหารหลัก (ต.0017)",
      "category": "service",
      "category_th": "อาคารสวัสดิการและบริการ",
      "floors": 1,
      "description": "โรงอาหารหลักกลางสำนักงานไทรน้อย ร้านค้า 1-5 และตู้ ATM",
      "dimensions": {
        "width": 24,
        "depth": 18,
        "height": 8
      },
      "layout_position": {
        "x": 40,
        "y": 0,
        "z": -125
      },
      "color_base": "#F8FAFC",
      "roof_type": "curved_barrel",
      "metering": {
        "main_meter_id": "D.0017__FL01__MDB",
        "all_main_meters": [
          "D.0017__FL01__MDB"
        ],
        "sub_meters_count": 5,
        "sub_meters": [
          {
            "meter_id": "D.0017__FL01__ร้านค้า_1",
            "name": "ต.0017 ร้านอาหาร 1 (จ๊ายตี๋)",
            "floor": "FL01",
            "subb_code": "ร้านค้า 1",
            "unit": "kWh"
          },
          {
            "meter_id": "D.0017__FL01__ร้านค้า_2",
            "name": "ต.0017 ร้านอาหาร 2 (ก๋วยเตี๋ยวสะบัดเส้น)",
            "floor": "FL01",
            "subb_code": "ร้านค้า 2",
            "unit": "kWh"
          },
          {
            "meter_id": "D.0017__FL01__ร้านค้า_3",
            "name": "ต.0017 ร้านอาหาร 3 (ร้านอาหารไม่ปิด)",
            "floor": "FL01",
            "subb_code": "ร้านค้า 3",
            "unit": "kWh"
          },
          {
            "meter_id": "D.0017__FL01__ร้านค้า_4",
            "name": "ต.0017 ตู้ ATM ธนาคารกรุงไทย",
            "floor": "FL01",
            "subb_code": "ร้านค้า 4",
            "unit": "kWh"
          },
          {
            "meter_id": "D.0017__FL01__ร้านค้า_5",
            "name": "ต.0017 ร้านกาแฟ ใหม่",
            "floor": "FL01",
            "subb_code": "ร้านค้า 5",
            "unit": "kWh"
          }
        ],
        "total_meters": 6,
        "aggregation_rule": "USE_PRIMARY_MAIN_METER_AVOID_DOUBLE_COUNTING"
      },
      "departments": [
        "สก.ชธธ."
      ],
      "department_shares": {
        "สก.ชธธ.": 1
      },
      "area_m2": null,
      "mapping_status": "verified",
      "is_surveyed_coord": true,
      "model_source": "masterplan_2565_revised",
      "rotation_y": 1.5707963267948966,
      "hidden": false
    },
    "D.0019": {
      "building_id": "D.0019",
      "b_code": "D.0019",
      "name": "ต.0019 อาคาร นันทนาการพร้อมอาคารจอดรถ",
      "short_name": "อาคารนันทนาการและจอดรถ (ต.0019)",
      "category": "recreation",
      "category_th": "อาคารนันทนาการและจอดรถ",
      "floors": 4,
      "description": "อาคารจอดรถ 4 ชั้น สีขาวคาดแถบเหลือง ศูนย์กีฬาฟิตเนส สหกรณ์ และร้านอาหาร",
      "dimensions": {
        "width": 32,
        "depth": 22,
        "height": 16
      },
      "layout_position": {
        "x": 95,
        "y": 0,
        "z": -130
      },
      "color_base": "#F1F5F9",
      "roof_type": "office_stepped",
      "metering": {
        "main_meter_id": "D.0019__FL01__MDB",
        "all_main_meters": [
          "D.0019__FL01__MDB"
        ],
        "sub_meters_count": 7,
        "sub_meters": [
          {
            "meter_id": "D.0019__FL01__ร้านค้า_1",
            "name": "ต.0019 ร้านอาหาร 4 (ครัวเทคแคร์)",
            "floor": "FL01",
            "subb_code": "ร้านค้า 1",
            "unit": "kWh"
          },
          {
            "meter_id": "D.0019__FL01__ร้านค้า_2",
            "name": "ต.0019 ร้านอาหาร 5 (ตี๋ใหญ่ข้าวมันไก่)",
            "floor": "FL01",
            "subb_code": "ร้านค้า 2",
            "unit": "kWh"
          },
          {
            "meter_id": "D.0019__FL01__ร้านค้า_3",
            "name": "ต.0019 ร้านอาหาร 6 (ก๋วยเตี๋ยวแก้วขวัญ)",
            "floor": "FL01",
            "subb_code": "ร้านค้า 3",
            "unit": "kWh"
          },
          {
            "meter_id": "D.0019__FL01__ร้านค้า_4",
            "name": "ต.0019 ร้านอาหาร 7 (ต้อมผลไม้สด)",
            "floor": "FL01",
            "subb_code": "ร้านค้า 4",
            "unit": "kWh"
          },
          {
            "meter_id": "D.0019__FL01__ร้านค้า_5",
            "name": "ต.0019 ร้านอาหาร 8 (ปั้นไปเรื่อย)",
            "floor": "FL01",
            "subb_code": "ร้านค้า 5",
            "unit": "kWh"
          },
          {
            "meter_id": "D.0019__FL01__ร้านค้า_6",
            "name": "ต.0019 ร้านอาหาร 9 (อาอิซะห์อาหารอิสลาม)",
            "floor": "FL01",
            "subb_code": "ร้านค้า 6",
            "unit": "kWh"
          },
          {
            "meter_id": "D.0019__FL01__ร้านค้า_7",
            "name": "ต.0019 ร้านสหกรณ์",
            "floor": "FL01",
            "subb_code": "ร้านค้า 7",
            "unit": "kWh"
          }
        ],
        "total_meters": 8,
        "aggregation_rule": "USE_PRIMARY_MAIN_METER_AVOID_DOUBLE_COUNTING"
      },
      "departments": [
        "สก.ชธธ."
      ],
      "department_shares": {
        "สก.ชธธ.": 1
      },
      "area_m2": null,
      "mapping_status": "verified",
      "is_surveyed_coord": true,
      "model_source": "masterplan_2565_revised",
      "rotation_y": 4.71238898038469,
      "hidden": false
    },
    "D.0025": {
      "building_id": "D.0025",
      "b_code": "D.0025",
      "name": "ต.0025 อาคาร อเนกประสงค์",
      "short_name": "อาคารอเนกประสงค์ (ต.0025)",
      "category": "service",
      "category_th": "อาคารอเนกประสงค์",
      "floors": 2,
      "description": "อาคารอเนกประสงค์ / กีฬา (ต.0025) อาคาร 2 ชั้น หลังคาจั่วสูง ชั้นล่างเป็นลานเสาเปิดโล่ง (Pilotis) สำหรับจอดรถยนต์ ชั้นบนหน้าต่างแถบยาวกระจกสีเขียว",
      "dimensions": {
        "width": 26,
        "depth": 22,
        "height": 10
      },
      "layout_position": {
        "x": 180,
        "y": 0,
        "z": -100
      },
      "color_base": "#E2E8F0",
      "roof_type": "sports_pilotis_d0025",
      "metering": {
        "main_meter_id": "D.0025__FL01__MDB",
        "all_main_meters": [
          "D.0025__FL01__MDB"
        ],
        "sub_meters_count": 0,
        "sub_meters": [],
        "total_meters": 1,
        "aggregation_rule": "USE_PRIMARY_MAIN_METER_AVOID_DOUBLE_COUNTING"
      },
      "departments": [
        "สก.ชธธ."
      ],
      "department_shares": {
        "สก.ชธธ.": 1
      },
      "area_m2": null,
      "mapping_status": "verified",
      "is_surveyed_coord": true,
      "model_source": "masterplan_2565_revised",
      "rotation_y": 3.141592653589793,
      "hidden": false
    },
    "D.0026": {
      "building_id": "D.0026",
      "b_code": "D.0026",
      "name": "ต.0026 อาคารระบบประปา",
      "short_name": "อาคารระบบประปา (ต.0026)",
      "category": "utility",
      "category_th": "ระบบสาธารณูปโภค",
      "floors": 1,
      "description": "สถานีควบคุมระบบประปาและสูบจ่ายน้ำสำนักงาน",
      "dimensions": {
        "width": 18,
        "depth": 14,
        "height": 6
      },
      "layout_position": {
        "x": -50,
        "y": 0,
        "z": -215
      },
      "color_base": "#38BDF8",
      "roof_type": "industrial_flat",
      "metering": {
        "main_meter_id": "D.0026__FL01__MDB",
        "all_main_meters": [
          "D.0026__FL01__MDB"
        ],
        "sub_meters_count": 0,
        "sub_meters": [],
        "total_meters": 1,
        "aggregation_rule": "USE_PRIMARY_MAIN_METER_AVOID_DOUBLE_COUNTING"
      },
      "departments": [
        "สก.ชธธ."
      ],
      "department_shares": {
        "สก.ชธธ.": 1
      },
      "area_m2": null,
      "mapping_status": "verified",
      "is_surveyed_coord": true,
      "model_source": "masterplan_2565_revised",
      "rotation_y": 1.5707963267948966,
      "hidden": false
    },
    "D.0031": {
      "building_id": "D.0031",
      "b_code": "D.0031",
      "name": "ต.0031 อาคารโรงอาหารและบริการ อหข. (ต.0017/0030 เดิม)",
      "short_name": "โรงอาหาร/บริการ อหข. (ต.0031)",
      "category": "service",
      "category_th": "อาคารบริการริมน้ำ อหข.",
      "floors": 1,
      "description": "โรงอาหารสวัสดิการพนักงาน อหข. ชายคายื่นร่มรื่น ติดแนวสระน้ำ อหข.",
      "dimensions": {
        "width": 20,
        "depth": 16,
        "height": 7
      },
      "layout_position": {
        "x": -240,
        "y": 0,
        "z": -95
      },
      "color_base": "#F8FAFC",
      "roof_type": "ohk_canteen_d0031",
      "metering": {
        "main_meter_id": "D.0031__FL01__MDB",
        "all_main_meters": [
          "D.0031__FL01__MDB"
        ],
        "sub_meters_count": 1,
        "sub_meters": [
          {
            "meter_id": "D.0031__FL01__ร้านค้า_1",
            "name": "ต.0031 ร้านข้าวแกงคุณเพ็ญศรี",
            "floor": "FL01",
            "subb_code": "ร้านค้า 1",
            "unit": "kWh"
          }
        ],
        "total_meters": 2,
        "aggregation_rule": "USE_PRIMARY_MAIN_METER_AVOID_DOUBLE_COUNTING"
      },
      "departments": [
        "อหข."
      ],
      "department_shares": {
        "อหข.": 1
      },
      "area_m2": null,
      "mapping_status": "verified",
      "is_surveyed_coord": true,
      "model_source": "asbuilt_ohk_sn_2_6_revised",
      "rotation_y": 3.141592653589793,
      "hidden": false
    },
    "D.0033": {
      "building_id": "D.0033",
      "b_code": "D.0033",
      "name": "ต.0033 อาคารทำการและปฏิบัติการงานเชื่อม อหข. (ท.004 เดิม)",
      "short_name": "อาคารทำการ/งานเชื่อม อหข. (ต.0033)",
      "category": "workshop",
      "category_th": "อาคารปฏิบัติการงานเชื่อม",
      "floors": 1,
      "description": "โรงปฏิบัติการงานเชื่อมและซ่อมโครงสร้างตัวถัง อหข. พร้อมระบบดูดระบายควันอุตสาหกรรม",
      "dimensions": {
        "width": 22,
        "depth": 22,
        "height": 8
      },
      "layout_position": {
        "x": -175,
        "y": 0,
        "z": -250
      },
      "color_base": "#94A3B8",
      "roof_type": "ohk_welding_d0033",
      "metering": {
        "main_meter_id": "D.0033__FL01__MDB",
        "all_main_meters": [
          "D.0033__FL01__MDB"
        ],
        "sub_meters_count": 0,
        "sub_meters": [],
        "total_meters": 1,
        "aggregation_rule": "USE_PRIMARY_MAIN_METER_AVOID_DOUBLE_COUNTING"
      },
      "departments": [
        "อหข."
      ],
      "department_shares": {
        "อหข.": 1
      },
      "area_m2": null,
      "mapping_status": "verified",
      "is_surveyed_coord": true,
      "model_source": "asbuilt_ohk_sn_2_6_revised",
      "rotation_y": 0,
      "hidden": false
    },
    "T.0006": {
      "building_id": "T.0006",
      "b_code": "T.0006",
      "name": "ท.0006 อาคาร บริหารอะไหล่กังหันก๊าซ 1",
      "short_name": "อะไหล่กังหันก๊าซ 1 (ท.0006)",
      "category": "warehouse",
      "category_th": "คลังพัสดุและอะไหล่",
      "floors": 1,
      "description": "คลังจัดเก็บและบริหารอะไหล่กังหันก๊าซ 1 หลังคาจั่วสีเทาขนาดใหญ่",
      "dimensions": {
        "width": 32,
        "depth": 38,
        "height": 10
      },
      "layout_position": {
        "x": 30,
        "y": 0,
        "z": -20
      },
      "color_base": "#94A3B8",
      "roof_type": "curved_barrel",
      "metering": {
        "main_meter_id": "T.0006__FL01__MDB",
        "all_main_meters": [
          "T.0006__FL01__MDB"
        ],
        "sub_meters_count": 0,
        "sub_meters": [],
        "total_meters": 1,
        "aggregation_rule": "USE_PRIMARY_MAIN_METER_AVOID_DOUBLE_COUNTING"
      },
      "departments": [
        "อรอ."
      ],
      "department_shares": {
        "อรอ.": 1
      },
      "area_m2": null,
      "mapping_status": "verified",
      "is_surveyed_coord": true,
      "model_source": "masterplan_2565_revised",
      "rotation_y": 1.5707963267948966,
      "hidden": false
    },
    "T.0007": {
      "building_id": "T.0007",
      "b_code": "T.0007",
      "name": "ท.0007 อาคาร กองบริหาร",
      "short_name": "อาคารกองบริหาร (ท.0007)",
      "category": "office",
      "category_th": "อาคารสำนักงานและบริหาร",
      "floors": 2,
      "description": "อาคารกองบริหารทั่วไป ติดทางเข้าลานสวิตช์ยาร์ด",
      "dimensions": {
        "width": 24,
        "depth": 38,
        "height": 9
      },
      "layout_position": {
        "x": 30,
        "y": 0,
        "z": 15
      },
      "color_base": "#E2E8F0",
      "roof_type": "curved_barrel",
      "metering": {
        "main_meter_id": "T.0007__FL01__MDB",
        "all_main_meters": [
          "T.0007__FL01__MDB"
        ],
        "sub_meters_count": 0,
        "sub_meters": [],
        "total_meters": 1,
        "aggregation_rule": "USE_PRIMARY_MAIN_METER_AVOID_DOUBLE_COUNTING"
      },
      "departments": [
        "สก.ชธธ."
      ],
      "department_shares": {
        "สก.ชธธ.": 1
      },
      "area_m2": null,
      "mapping_status": "verified",
      "is_surveyed_coord": true,
      "model_source": "masterplan_2565_revised",
      "rotation_y": 1.5707963267948966,
      "hidden": false
    },
    "T.0008": {
      "building_id": "T.0008",
      "b_code": "T.0008",
      "name": "ท.0008 อาคาร บริหารอะไหล่กังหันก๊าซ 2",
      "short_name": "อะไหล่กังหันก๊าซ 2 (ท.0008)",
      "category": "warehouse",
      "category_th": "คลังพัสดุและอะไหล่",
      "floors": 1,
      "description": "คลังพัสดุบริหารอะไหล่ 2 พื้นที่ 2,500 ตร.ม.",
      "dimensions": {
        "width": 32,
        "depth": 30,
        "height": 10
      },
      "layout_position": {
        "x": 35,
        "y": 0,
        "z": -70
      },
      "color_base": "#94A3B8",
      "roof_type": "curved_barrel",
      "metering": {
        "main_meter_id": "T.0008__FL01__MDB",
        "all_main_meters": [
          "T.0008__FL01__MDB"
        ],
        "sub_meters_count": 0,
        "sub_meters": [],
        "total_meters": 1,
        "aggregation_rule": "USE_PRIMARY_MAIN_METER_AVOID_DOUBLE_COUNTING"
      },
      "departments": [
        "อรอ."
      ],
      "department_shares": {
        "อรอ.": 1
      },
      "area_m2": null,
      "mapping_status": "verified",
      "is_surveyed_coord": true,
      "model_source": "masterplan_2565_revised",
      "rotation_y": 1.5707963267948966,
      "hidden": false
    },
    "T.0009": {
      "building_id": "T.0009",
      "b_code": "T.0009",
      "name": "ท.0009 อาคาร ปฏิบัติการพัสดุ (ต.0009 โรงกีฬาในร่ม)",
      "short_name": "ปฏิบัติการพัสดุ/กีฬา (ท.0009)",
      "category": "workshop",
      "category_th": "อาคารปฏิบัติการ",
      "floors": 1,
      "description": "ห้องปฏิบัติการทดสอบและงานพิเศษทางวิศวกรรม อรอ.",
      "dimensions": {
        "width": 16,
        "depth": 16,
        "height": 9
      },
      "layout_position": {
        "x": -20,
        "y": 0,
        "z": -85
      },
      "color_base": "#E2E8F0",
      "roof_type": "industrial_gable",
      "metering": {
        "main_meter_id": "T.0009__FL01__MDB",
        "all_main_meters": [
          "T.0009__FL01__MDB"
        ],
        "sub_meters_count": 0,
        "sub_meters": [],
        "total_meters": 1,
        "aggregation_rule": "USE_PRIMARY_MAIN_METER_AVOID_DOUBLE_COUNTING"
      },
      "departments": [
        "อบค."
      ],
      "department_shares": {
        "อบค.": 1
      },
      "area_m2": null,
      "mapping_status": "verified",
      "is_surveyed_coord": true,
      "model_source": "masterplan_2565_revised",
      "rotation_y": 3.141592653589793,
      "hidden": false
    },
    "T.0010": {
      "building_id": "T.0010",
      "b_code": "T.0010",
      "name": "ท.0010 อาคาร ทดสอบเครื่องกล",
      "short_name": "อาคารทดสอบเครื่องกล (ท.0010)",
      "category": "laboratory",
      "category_th": "ห้องปฏิบัติการทดสอบ",
      "floors": 1,
      "description": "อาคาร Testing Lab ทดสอบอุปกรณ์เครื่องกลและชิ้นส่วนหมุน",
      "dimensions": {
        "width": 18,
        "depth": 28,
        "height": 10
      },
      "layout_position": {
        "x": 40,
        "y": 0,
        "z": -100
      },
      "color_base": "#94A3B8",
      "roof_type": "industrial_flat",
      "metering": {
        "main_meter_id": "T.0010__FL01__MDB",
        "all_main_meters": [
          "T.0010__FL01__MDB"
        ],
        "sub_meters_count": 0,
        "sub_meters": [],
        "total_meters": 1,
        "aggregation_rule": "USE_PRIMARY_MAIN_METER_AVOID_DOUBLE_COUNTING"
      },
      "departments": [
        "อรอ."
      ],
      "department_shares": {
        "อรอ.": 1
      },
      "area_m2": null,
      "mapping_status": "verified",
      "is_surveyed_coord": true,
      "model_source": "masterplan_2565_revised",
      "rotation_y": 1.5707963267948966,
      "hidden": false
    },
    "T.0011": {
      "building_id": "T.0011",
      "b_code": "T.0011",
      "name": "ท.0011 อาคาร เครื่องมือฝ่ายบำรุงรักษาเครื่องกล",
      "short_name": "เครื่องมือบำรุงรักษาเครื่องกล (ท.0011)",
      "category": "workshop",
      "category_th": "โรงปฏิบัติการเครื่องมือ",
      "floors": 1,
      "description": "คลังเครื่องมือ อุปกรณ์ทดสอบทางวิศวกรรมเครื่องกล",
      "dimensions": {
        "width": 18,
        "depth": 30,
        "height": 9
      },
      "layout_position": {
        "x": 5,
        "y": 0,
        "z": -130
      },
      "color_base": "#94A3B8",
      "roof_type": "curved_barrel",
      "metering": {
        "main_meter_id": "T.0011__FL01__MDB",
        "all_main_meters": [
          "T.0011__FL01__MDB"
        ],
        "sub_meters_count": 0,
        "sub_meters": [],
        "total_meters": 1,
        "aggregation_rule": "USE_PRIMARY_MAIN_METER_AVOID_DOUBLE_COUNTING"
      },
      "departments": [
        "อบค."
      ],
      "department_shares": {
        "อบค.": 1
      },
      "area_m2": null,
      "mapping_status": "verified",
      "is_surveyed_coord": true,
      "model_source": "masterplan_2565_revised",
      "rotation_y": 0,
      "hidden": false
    },
    "T.0012": {
      "building_id": "T.0012",
      "b_code": "T.0012",
      "name": "ท.0012 อาคาร บำรุงรักษาเครื่องกล (ศูนย์ประดาน้ำ กฟผ.)",
      "short_name": "บำรุงรักษาเครื่องกล/ประดาน้ำ (ท.0012)",
      "category": "workshop",
      "category_th": "โรงปฏิบัติการเครื่องกลหนัก",
      "floors": 1,
      "description": "โรงงานซ่อมบำรุงและฟื้นฟูอุปกรณ์เครื่องกลขนาดใหญ่ ศูนย์ประดาน้ำ กฟผ.",
      "dimensions": {
        "width": 38,
        "depth": 22,
        "height": 11
      },
      "layout_position": {
        "x": 40,
        "y": 0,
        "z": -185
      },
      "color_base": "#94A3B8",
      "roof_type": "curved_barrel",
      "metering": {
        "main_meter_id": "T.0012__FL01__MDB",
        "all_main_meters": [
          "T.0012__FL01__MDB"
        ],
        "sub_meters_count": 0,
        "sub_meters": [],
        "total_meters": 1,
        "aggregation_rule": "USE_PRIMARY_MAIN_METER_AVOID_DOUBLE_COUNTING"
      },
      "departments": [
        "อบค."
      ],
      "department_shares": {
        "อบค.": 1
      },
      "area_m2": null,
      "mapping_status": "verified",
      "is_surveyed_coord": true,
      "model_source": "masterplan_2565_revised",
      "rotation_y": 1.5707963267948966,
      "hidden": false
    },
    "T.0014": {
      "building_id": "T.0014",
      "b_code": "T.0014",
      "name": "ท.0014 อาคาร ปฏิบัติการฝ่ายบำรุงรักษาไฟฟ้าและโยธา",
      "short_name": "ปฏิบัติการไฟฟ้าและโยธา (ท.0014)",
      "category": "workshop",
      "category_th": "โรงปฏิบัติการไฟฟ้าโยธา",
      "floors": 1,
      "description": "อาคารปฏิบัติการ 2 ชั้น สีขาวหน้าต่างแถบยาว งานไฟฟ้าและโยธา",
      "dimensions": {
        "width": 30,
        "depth": 20,
        "height": 11
      },
      "layout_position": {
        "x": 105,
        "y": 0,
        "z": -195
      },
      "color_base": "#FFFFFF",
      "roof_type": "curved_barrel",
      "metering": {
        "main_meter_id": "T.0014__FL01__MDB",
        "all_main_meters": [
          "T.0014__FL01__MDB"
        ],
        "sub_meters_count": 0,
        "sub_meters": [],
        "total_meters": 1,
        "aggregation_rule": "USE_PRIMARY_MAIN_METER_AVOID_DOUBLE_COUNTING"
      },
      "departments": [
        "อบฟ.",
        "อบย."
      ],
      "department_shares": {
        "อบฟ.": 0.95,
        "อบย.": 0.05
      },
      "area_m2": null,
      "mapping_status": "verified",
      "is_surveyed_coord": true,
      "model_source": "masterplan_2565_revised",
      "rotation_y": 0,
      "hidden": false
    },
    "T.0015": {
      "building_id": "T.0015",
      "b_code": "T.0015",
      "name": "ท.0015 อาคาร ปฏิบัติการเคมี 2",
      "short_name": "ปฏิบัติการเคมี 2 (ท.0015)",
      "category": "laboratory",
      "category_th": "ห้องปฏิบัติการเคมี",
      "floors": 4,
      "description": "ศูนย์ปฏิบัติการทดสอบเคมี (ท.0015) อาคาร 4 ชั้น แท่นโพเดียมยื่น โถงบันไดหลักสีเข้ม หลังคาทางลาดดรอปออฟ พร้อมที่จอดรถมีหลังคาคลุมด้านหน้า",
      "dimensions": {
        "width": 26,
        "depth": 20,
        "height": 14
      },
      "layout_position": {
        "x": 155,
        "y": 0,
        "z": -195
      },
      "color_base": "#F8FAFC",
      "roof_type": "chem_lab_t0015",
      "metering": {
        "main_meter_id": "T.0015__FL01__MDB",
        "all_main_meters": [
          "T.0015__FL01__MDB"
        ],
        "sub_meters_count": 0,
        "sub_meters": [],
        "total_meters": 1,
        "aggregation_rule": "USE_PRIMARY_MAIN_METER_AVOID_DOUBLE_COUNTING"
      },
      "departments": [
        "อคม."
      ],
      "department_shares": {
        "อคม.": 1
      },
      "area_m2": null,
      "mapping_status": "verified",
      "is_surveyed_coord": true,
      "model_source": "masterplan_2565_revised",
      "rotation_y": 0,
      "hidden": false
    },
    "T.0016": {
      "building_id": "T.0016",
      "b_code": "T.0016",
      "name": "ท.0016 อาคาร เคมีภัณฑ์ 1",
      "short_name": "เคมีภัณฑ์ 1 (ท.0016)",
      "category": "warehouse",
      "category_th": "คลังเก็บเคมีภัณฑ์",
      "floors": 1,
      "description": "อาคารปฏิบัติการเคมี (ท.0016) อาคารเวิร์กช็อปสีขาว หลังคาโค้ง ซุ้มทางเข้าทรงโค้งสีขาว-ส้ม กฟผ. แผงระแนงกันแดดเมทัลชีท",
      "dimensions": {
        "width": 26,
        "depth": 18,
        "height": 9
      },
      "layout_position": {
        "x": 200,
        "y": 0,
        "z": -210
      },
      "color_base": "#F1F5F9",
      "roof_type": "chemical_workshop_t0016",
      "metering": {
        "main_meter_id": "T.0016__FL01__MDB",
        "all_main_meters": [
          "T.0016__FL01__MDB"
        ],
        "sub_meters_count": 0,
        "sub_meters": [],
        "total_meters": 1,
        "aggregation_rule": "USE_PRIMARY_MAIN_METER_AVOID_DOUBLE_COUNTING"
      },
      "departments": [
        "อบฟ."
      ],
      "department_shares": {
        "อบฟ.": 1
      },
      "area_m2": null,
      "mapping_status": "verified",
      "is_surveyed_coord": true,
      "model_source": "masterplan_2565_revised",
      "rotation_y": 0,
      "hidden": false
    },
    "T.0017": {
      "building_id": "T.0017",
      "b_code": "T.0017",
      "name": "ท.0017 อาคาร ศูนย์พัฒนางานเชื่อมและทดสอบฝีมือช่างเชื่อมสากล",
      "short_name": "ศูนย์พัฒนางานเชื่อม ศพชส. (ท.0017)",
      "category": "workshop",
      "category_th": "ศูนย์ฝึกอบรมและทดสอบช่างเชื่อม",
      "floors": 1,
      "description": "ศูนย์พัฒนางานเชื่อมและทดสอบฝีมือช่างเชื่อมสากล (ท.0017) รูปทรงกระบอกโค้งมนสตรีมไลน์ คลุมเมทัลชีทสีเงิน ปล่องระบายอากาศทรงกระบอกบนหลังคา 6 จุด",
      "dimensions": {
        "width": 24,
        "depth": 20,
        "height": 10
      },
      "layout_position": {
        "x": 200,
        "y": 0,
        "z": -130
      },
      "color_base": "#CBD5E1",
      "roof_type": "competency_curved_t0017",
      "metering": {
        "main_meter_id": "T.0017__FL01__MDB",
        "all_main_meters": [
          "T.0017__FL01__MDB"
        ],
        "sub_meters_count": 0,
        "sub_meters": [],
        "total_meters": 1,
        "aggregation_rule": "USE_PRIMARY_MAIN_METER_AVOID_DOUBLE_COUNTING"
      },
      "departments": [
        "อบค."
      ],
      "department_shares": {
        "อบค.": 1
      },
      "area_m2": null,
      "mapping_status": "verified",
      "is_surveyed_coord": true,
      "model_source": "masterplan_2565_revised",
      "rotation_y": 3.141592653589793,
      "hidden": false
    },
    "T.0018": {
      "building_id": "T.0018",
      "b_code": "T.0018",
      "name": "ท.0018 อาคาร ศูนย์มาตรวิทยาและสอบเทียบเครื่องมือวัด กฟผ.",
      "short_name": "ศูนย์มาตรวิทยาและสอบเทียบ (ท.0018)",
      "category": "laboratory",
      "category_th": "อาคารห้องปฏิบัติการมาตรวิทยา",
      "floors": 2,
      "description": "ศูนย์มาตรวิทยาและสอบเทียบเครื่องมือวัด กฟผ. (ท.0018) อาคาร 2 ชั้น โดดเด่นด้วยหอทางเข้าทรงลูกบาศก์สีส้มสด กฟผ. พร้อมคานยื่นแนวนอน ครีบบังแดดแนวตั้ง และเบย์เวิร์กช็อป",
      "dimensions": {
        "width": 32,
        "depth": 18,
        "height": 10
      },
      "layout_position": {
        "x": 240,
        "y": 0,
        "z": -165
      },
      "color_base": "#F8FAFC",
      "roof_type": "metrology_center_t0018",
      "metering": {
        "main_meter_id": "T.0018__FL01__MDB",
        "all_main_meters": [
          "T.0018__FL01__MDB"
        ],
        "sub_meters_count": 0,
        "sub_meters": [],
        "total_meters": 1,
        "aggregation_rule": "USE_PRIMARY_MAIN_METER_AVOID_DOUBLE_COUNTING"
      },
      "departments": [
        "อบฟ."
      ],
      "department_shares": {
        "อบฟ.": 1
      },
      "area_m2": null,
      "mapping_status": "verified",
      "is_surveyed_coord": true,
      "model_source": "masterplan_2565_revised",
      "rotation_y": 4.71238898038469,
      "hidden": false
    },
    "T.0019": {
      "building_id": "T.0019",
      "b_code": "T.0019",
      "name": "ท.0019 อาคาร ธุรกิจบำรุงรักษา",
      "short_name": "อาคารธุรกิจบำรุงรักษา (ท.0019)",
      "category": "office",
      "category_th": "อาคารสำนักงานใหญ่ 7 ชั้น",
      "floors": 7,
      "description": "อาคารสำนักงานใหญ่ 9 ชั้น สถาปัตยกรรมกระจกสีฟ้า-ขาว ด้านหลังติดสระน้ำสวนหย่อม มีมิเตอร์รายชั้น",
      "dimensions": {
        "width": 30,
        "depth": 22,
        "height": 34
      },
      "layout_position": {
        "x": 95,
        "y": 0,
        "z": -65
      },
      "color_base": "#FFFFFF",
      "roof_type": "office_stepped",
      "metering": {
        "main_meter_id": "T.0019__FL01__Main",
        "all_main_meters": [
          "T.0019__FL01__Main"
        ],
        "sub_meters_count": 45,
        "sub_meters": [
          {
            "meter_id": "T.0019__FL01__LP1",
            "name": "ท.0019 ชั้นที่ 1 อาคารทำการ ชธธ. ระบบแสงสว่าง 1",
            "floor": "FL01",
            "subb_code": "LP1",
            "unit": "kWh"
          },
          {
            "meter_id": "T.0019__FL01__PP1",
            "name": "ท.0019 ชั้นที่ 1 อาคารทำการ ชธธ. ระบบเครื่องใช้ไฟฟ้า 1",
            "floor": "FL01",
            "subb_code": "PP1",
            "unit": "kWh"
          },
          {
            "meter_id": "T.0019__FL01__AP1",
            "name": "ท.0019 ชั้นที่ 1 อาคารทำการ ชธธ. ระบบเครื่องปรับอากาศ 1",
            "floor": "FL01",
            "subb_code": "AP1",
            "unit": "kWh"
          },
          {
            "meter_id": "T.0019__FL01__EMDB_1",
            "name": "ท.0019 ชั้นที่ 1 อาคารทำการ ชธธ. (EMDB)",
            "floor": "FL01",
            "subb_code": "EMDB 1",
            "unit": "kWh"
          },
          {
            "meter_id": "T.0019__FL03__SCB_3",
            "name": "ท.0019 ชั้นที่ 3 อาคารทำการ ชธธ.",
            "floor": "FL03",
            "subb_code": "SCB 3",
            "unit": "kWh"
          },
          {
            "meter_id": "T.0019__FL03__LP3",
            "name": "ท.0019 ชั้นที่ 3 อาคารทำการ ชธธ. ระบบแสงสว่าง 3",
            "floor": "FL03",
            "subb_code": "LP3",
            "unit": "kWh"
          },
          {
            "meter_id": "T.0019__FL03__PP3",
            "name": "ท.0019 ชั้นที่ 3 อาคารทำการ ชธธ. ระบบเครื่องใช้ไฟฟ้า 3",
            "floor": "FL03",
            "subb_code": "PP3",
            "unit": "kWh"
          },
          {
            "meter_id": "T.0019__FL03__AP3",
            "name": "ท.0019 ชั้นที่ 3 อาคารทำการ ชธธ. ระบบเครื่องปรับอากาศ 3",
            "floor": "FL03",
            "subb_code": "AP3",
            "unit": "kWh"
          },
          {
            "meter_id": "T.0019__FL03__ร้านค้า",
            "name": "ท.0019 ชั้นที่ 3 อาคารทำการ ชธธ.ร้านกาแฟ",
            "floor": "FL03",
            "subb_code": "ร้านค้า",
            "unit": "kWh"
          },
          {
            "meter_id": "T.0019__FL04__SCB_4",
            "name": "ท.0019 ชั้นที่ 4 อบย.",
            "floor": "FL04",
            "subb_code": "SCB 4",
            "unit": "kWh"
          },
          {
            "meter_id": "T.0019__FL04__LP4",
            "name": "ท.0019 ชั้นที่ 4 อาคารทำการ ชธธ. ระบบแสงสว่าง 4",
            "floor": "FL04",
            "subb_code": "LP4",
            "unit": "kWh"
          },
          {
            "meter_id": "T.0019__FL04__PP41",
            "name": "ท.0019 ชั้นที่ 4 อาคารทำการ ชธธ. ระบบเครื่องใช้ไฟฟ้า 4/1",
            "floor": "FL04",
            "subb_code": "PP41",
            "unit": "kWh"
          },
          {
            "meter_id": "T.0019__FL04__PP42",
            "name": "ท.0019 ชั้นที่ 4 อาคารทำการ ชธธ. ระบบเครื่องใช้ไฟฟ้า 4/2",
            "floor": "FL04",
            "subb_code": "PP42",
            "unit": "kWh"
          },
          {
            "meter_id": "T.0019__FL04__AP4",
            "name": "ท.0019 ชั้นที่ 4 อาคารทำการ ชธธ. ระบบเครื่องปรับอากาศ 4",
            "floor": "FL04",
            "subb_code": "AP4",
            "unit": "kWh"
          },
          {
            "meter_id": "T.0019__FL05__SCB_5",
            "name": "ท.0019 ชั้นที่ 5 อคม.,อบฟ.",
            "floor": "FL05",
            "subb_code": "SCB 5",
            "unit": "kWh"
          },
          {
            "meter_id": "T.0019__FL05__LP5",
            "name": "ท.0019 ชั้นที่ 5 อาคารทำการ ชธธ. ระบบแสงสว่าง 5",
            "floor": "FL05",
            "subb_code": "LP5",
            "unit": "kWh"
          },
          {
            "meter_id": "T.0019__FL05__PP51",
            "name": "ท.0019 ชั้นที่ 5 อาคารทำการ ชธธ. ระบบเครื่องใช้ไฟฟ้า 5/1",
            "floor": "FL05",
            "subb_code": "PP51",
            "unit": "kWh"
          },
          {
            "meter_id": "T.0019__FL05__PP52",
            "name": "ท.0019 ชั้นที่ 5 อาคารทำการ ชธธ. ระบบเครื่องใช้ไฟฟ้า 5/2",
            "floor": "FL05",
            "subb_code": "PP52",
            "unit": "kWh"
          },
          {
            "meter_id": "T.0019__FL05__AP5",
            "name": "ท.0019 ชั้นที่ 5 อาคารทำการ ชธธ. ระบบเครื่องปรับอากาศ 5",
            "floor": "FL05",
            "subb_code": "AP5",
            "unit": "kWh"
          },
          {
            "meter_id": "T.0019__FL06__SCB_6",
            "name": "ท.0019 ชั้นที่ 6 อบฟ.",
            "floor": "FL06",
            "subb_code": "SCB 6",
            "unit": "kWh"
          },
          {
            "meter_id": "T.0019__FL06__LP6",
            "name": "ท.0019 ชั้นที่ 6 อาคารทำการ ชธธ. ระบบแสงสว่าง 6",
            "floor": "FL06",
            "subb_code": "LP6",
            "unit": "kWh"
          },
          {
            "meter_id": "T.0019__FL06__PP61",
            "name": "ท.0019 ชั้นที่ 6 อาคารทำการ ชธธ. ระบบเครื่องใช้ไฟฟ้า 6/1",
            "floor": "FL06",
            "subb_code": "PP61",
            "unit": "kWh"
          },
          {
            "meter_id": "T.0019__FL06__PP62",
            "name": "ท.0019 ชั้นที่ 6 อาคารทำการ ชธธ. ระบบเครื่องใช้ไฟฟ้า 6/2",
            "floor": "FL06",
            "subb_code": "PP62",
            "unit": "kWh"
          },
          {
            "meter_id": "T.0019__FL06__AP6",
            "name": "ท.0019 ชั้นที่ 6 อาคารทำการ ชธธ. ระบบเครื่องปรับอากาศ 6",
            "floor": "FL06",
            "subb_code": "AP6",
            "unit": "kWh"
          },
          {
            "meter_id": "T.0019__FL07__SCB_7",
            "name": "ท.0019 ชั้นที่ 7 อบฟ.",
            "floor": "FL07",
            "subb_code": "SCB 7",
            "unit": "kWh"
          },
          {
            "meter_id": "T.0019__FL07__LP7",
            "name": "ท.0019 ชั้นที่ 7 อาคารทำการ ชธธ. ระบบแสงสว่าง 7",
            "floor": "FL07",
            "subb_code": "LP7",
            "unit": "kWh"
          },
          {
            "meter_id": "T.0019__FL07__PP71",
            "name": "ท.0019 ชั้นที่ 7 อาคารทำการ ชธธ. ระบบเครื่องใช้ไฟฟ้า 7/1",
            "floor": "FL07",
            "subb_code": "PP71",
            "unit": "kWh"
          },
          {
            "meter_id": "T.0019__FL07__PP72",
            "name": "ท.0019 ชั้นที่ 7 อาคารทำการ ชธธ. ระบบเครื่องใช้ไฟฟ้า 7/2",
            "floor": "FL07",
            "subb_code": "PP72",
            "unit": "kWh"
          },
          {
            "meter_id": "T.0019__FL07__AP7",
            "name": "ท.0019 ชั้นที่ 7 อาคารทำการ ชธธ. ระบบเครื่องปรับอากาศ 7",
            "floor": "FL07",
            "subb_code": "AP7",
            "unit": "kWh"
          },
          {
            "meter_id": "T.0019__FL08__SCB_8",
            "name": "ท.0019 ชั้นที่ 8 อบค.",
            "floor": "FL08",
            "subb_code": "SCB 8",
            "unit": "kWh"
          },
          {
            "meter_id": "T.0019__FL08__LP8",
            "name": "ท.0019 ชั้นที่ 8 อาคารทำการ ชธธ. ระบบแสงสว่าง 8",
            "floor": "FL08",
            "subb_code": "LP8",
            "unit": "kWh"
          },
          {
            "meter_id": "T.0019__FL08__PP81",
            "name": "ท.0019 ชั้นที่ 8 อาคารทำการ ชธธ. ระบบเครื่องใช้ไฟฟ้า 8/1",
            "floor": "FL08",
            "subb_code": "PP81",
            "unit": "kWh"
          },
          {
            "meter_id": "T.0019__FL08__PP82",
            "name": "ท.0019 ชั้นที่ 8 อาคารทำการ ชธธ. ระบบเครื่องใช้ไฟฟ้า 8/2",
            "floor": "FL08",
            "subb_code": "PP82",
            "unit": "kWh"
          },
          {
            "meter_id": "T.0019__FL08__AP8",
            "name": "ท.0019 ชั้นที่ 8 อาคารทำการ ชธธ. ระบบเครื่องปรับอากาศ 8",
            "floor": "FL08",
            "subb_code": "AP8",
            "unit": "kWh"
          },
          {
            "meter_id": "T.0019__FL09__SCB_9",
            "name": "ท.0019 ชั้นที่ 9 (รวม)",
            "floor": "FL09",
            "subb_code": "SCB 9",
            "unit": "kWh"
          },
          {
            "meter_id": "T.0019__FL09__LP9",
            "name": "ท.0019 ชั้นที่ 9 อาคารทำการ ชธธ. ระบบแสงสว่าง 9",
            "floor": "FL09",
            "subb_code": "LP9",
            "unit": "kWh"
          },
          {
            "meter_id": "T.0019__FL09__PP91",
            "name": "ท.0019 ชั้นที่ 9 อาคารทำการ ชธธ. ระบบเครื่องใช้ไฟฟ้า 9/1",
            "floor": "FL09",
            "subb_code": "PP91",
            "unit": "kWh"
          },
          {
            "meter_id": "T.0019__FL09__PP92",
            "name": "ท.0019 ชั้นที่ 9 อาคารทำการ ชธธ. ระบบเครื่องใช้ไฟฟ้า 9/2",
            "floor": "FL09",
            "subb_code": "PP92",
            "unit": "kWh"
          },
          {
            "meter_id": "T.0019__FL09__AP9",
            "name": "ท.0019 ชั้นที่ 9 อาคารทำการ ชธธ. ระบบเครื่องปรับอากาศ 9",
            "floor": "FL09",
            "subb_code": "AP9",
            "unit": "kWh"
          },
          {
            "meter_id": "T.0019__FL09__PPD",
            "name": "ท.0019 ชั้นที่ 9 PPD",
            "floor": "FL09",
            "subb_code": "PPD",
            "unit": "kWh"
          },
          {
            "meter_id": "T.0019__FL09__PPAC_1",
            "name": "ท.0019 ชั้นที่ 9 อาคารทำการ ชธธ. แอร์รวม 1",
            "floor": "FL09",
            "subb_code": "PPAC 1",
            "unit": "kWh"
          },
          {
            "meter_id": "T.0019__FL09__PPAC_2",
            "name": "ท.0019 ชั้นที่ 9 อาคารทำการ ชธธ. แอร์รวม 2",
            "floor": "FL09",
            "subb_code": "PPAC 2",
            "unit": "kWh"
          },
          {
            "meter_id": "T.0019__FL09__PPAC_3",
            "name": "ท.0019 ชั้นที่ 9 อาคารทำการ ชธธ. แอร์รวม 3",
            "floor": "FL09",
            "subb_code": "PPAC 3",
            "unit": "kWh"
          },
          {
            "meter_id": "T.0019__FL09__BP",
            "name": "ท.0019 Booster Pump",
            "floor": "FL09",
            "subb_code": "BP",
            "unit": "kWh"
          },
          {
            "meter_id": "T.0019__FL09__PPL",
            "name": "ท.0019 PPL (Lift)",
            "floor": "FL09",
            "subb_code": "PPL",
            "unit": "kWh"
          }
        ],
        "total_meters": 46,
        "aggregation_rule": "USE_PRIMARY_MAIN_METER_AVOID_DOUBLE_COUNTING"
      },
      "departments": [
        "สก.ชธธ.",
        "อบค.",
        "อบฟ.",
        "อคม.",
        "อบย."
      ],
      "department_shares": {
        "สก.ชธธ.": 1.7,
        "อบค.": 1.7,
        "อบฟ.": 2.7,
        "อคม.": 0.7,
        "อบย.": 1.2
      },
      "area_m2": null,
      "mapping_status": "verified",
      "is_surveyed_coord": true,
      "model_source": "masterplan_2565_revised",
      "rotation_y": 4.71238898038469,
      "hidden": false
    },
    "T.0020": {
      "building_id": "T.0020",
      "b_code": "T.0020",
      "name": "ท.0020 อาคาร ศูนย์รับรองสมรรถนะงานเดินเครื่องและบำรุงรักษา",
      "short_name": "ศูนย์รับรองสมรรถนะ (ท.0020)",
      "category": "office",
      "category_th": "อาคารรับรองสมรรถนะ",
      "floors": 2,
      "description": "ศูนย์รับรองสมรรถนะงานเดินเครื่องและบำรุงรักษา (ท.0020) อาคาร 2 ชั้น หลังลานปฏิมากรรมกังหันไอน้ำ พร้อมบันไดหนีไฟเหล็กโปร่งราวจับสีส้ม-แดง",
      "dimensions": {
        "width": 26,
        "depth": 18,
        "height": 11
      },
      "layout_position": {
        "x": 95,
        "y": 0,
        "z": -5
      },
      "color_base": "#F8FAFC",
      "roof_type": "competency_center_t0020",
      "metering": {
        "main_meter_id": "T.0020__FL01__SCB_21",
        "all_main_meters": [
          "T.0020__FL01__SCB_21"
        ],
        "sub_meters_count": 12,
        "sub_meters": [
          {
            "meter_id": "T.0020__FL01__LP21",
            "name": "ท.0020 อาคาร ศูนย์รับรองสมรรถนะฯ ระบบแสงสว่าง 1",
            "floor": "FL01",
            "subb_code": "LP21",
            "unit": "kWh"
          },
          {
            "meter_id": "T.0020__FL01__PP21",
            "name": "ท.0020 อาคาร ศูนย์รับรองสมรรถนะฯ ระบบเครื่องใช้ไฟฟ้า 1",
            "floor": "FL01",
            "subb_code": "PP21",
            "unit": "kWh"
          },
          {
            "meter_id": "T.0020__FL01__AP21",
            "name": "ท.0020 อาคาร ศูนย์รับรองสมรรถนะฯ ระบบเครื่องปรับอากาศ 1",
            "floor": "FL01",
            "subb_code": "AP21",
            "unit": "kWh"
          },
          {
            "meter_id": "T.0020__FL02__SCB_22",
            "name": "ท.0020 ชั้นที่ 2",
            "floor": "FL02",
            "subb_code": "SCB 22",
            "unit": "kWh"
          },
          {
            "meter_id": "T.0020__FL01__LP22",
            "name": "ท.0020 อาคาร ศูนย์รับรองสมรรถนะฯ ระบบแสงสว่าง 2",
            "floor": "FL01",
            "subb_code": "LP22",
            "unit": "kWh"
          },
          {
            "meter_id": "T.0020__FL01__PP22",
            "name": "ท.0020 อาคาร ศูนย์รับรองสมรรถนะฯ ระบบเครื่องใช้ไฟฟ้า 2",
            "floor": "FL01",
            "subb_code": "PP22",
            "unit": "kWh"
          },
          {
            "meter_id": "T.0020__FL01__AP22",
            "name": "ท.0020 อาคาร ศูนย์รับรองสมรรถนะฯ ระบบเครื่องปรับอากาศ 2",
            "floor": "FL01",
            "subb_code": "AP22",
            "unit": "kWh"
          },
          {
            "meter_id": "T.0020__FL03__SCB_23",
            "name": "ท.0020 ชั้นที่ 3",
            "floor": "FL03",
            "subb_code": "SCB 23",
            "unit": "kWh"
          },
          {
            "meter_id": "T.0020__FL01__LP23",
            "name": "ท.0020 อาคาร ศูนย์รับรองสมรรถนะฯ ระบบแสงสว่าง 3",
            "floor": "FL01",
            "subb_code": "LP23",
            "unit": "kWh"
          },
          {
            "meter_id": "T.0020__FL01__PP23",
            "name": "ท.0020 อาคาร ศูนย์รับรองสมรรถนะฯ ระบบเครื่องใช้ไฟฟ้า 3",
            "floor": "FL01",
            "subb_code": "PP23",
            "unit": "kWh"
          },
          {
            "meter_id": "T.0020__FL01__AP23",
            "name": "ท.0020 อาคาร ศูนย์รับรองสมรรถนะฯ ระบบเครื่องปรับอากาศ 3",
            "floor": "FL01",
            "subb_code": "AP23",
            "unit": "kWh"
          },
          {
            "meter_id": "T.0020__FL03__PPAC_3",
            "name": "ท.0020 แอร์รวม",
            "floor": "FL03",
            "subb_code": "PPAC 3",
            "unit": "kWh"
          }
        ],
        "total_meters": 13,
        "aggregation_rule": "USE_PRIMARY_MAIN_METER_AVOID_DOUBLE_COUNTING"
      },
      "departments": [
        "สก.ชธธ."
      ],
      "department_shares": {
        "สก.ชธธ.": 1
      },
      "area_m2": null,
      "mapping_status": "verified",
      "is_surveyed_coord": true,
      "model_source": "masterplan_2565_revised",
      "rotation_y": 4.71238898038469,
      "hidden": false
    },
    "T.0022": {
      "building_id": "T.0022",
      "b_code": "T.0022",
      "name": "ท.0022 อาคาร Warehouse ห้องกัมมันตภาพรังสี (ท.0002 เดิม)",
      "short_name": "Warehouse กัมมันตภาพรังสี (ท.0022)",
      "category": "warehouse",
      "category_th": "คลังพัสดุและห้องปฏิบัติการ",
      "floors": 1,
      "description": "อาคารควบคุมพิเศษสำหรับการทดสอบแบบไม่ทำลายด้วยรังสี (NDT)",
      "dimensions": {
        "width": 24,
        "depth": 16,
        "height": 8
      },
      "layout_position": {
        "x": -195,
        "y": 0,
        "z": 10
      },
      "color_base": "#64748B",
      "roof_type": "industrial_gable",
      "metering": {
        "main_meter_id": "T.0022__FL01__MDB",
        "all_main_meters": [
          "T.0022__FL01__MDB"
        ],
        "sub_meters_count": 0,
        "sub_meters": [],
        "total_meters": 1,
        "aggregation_rule": "USE_PRIMARY_MAIN_METER_AVOID_DOUBLE_COUNTING"
      },
      "departments": [
        "อบค."
      ],
      "department_shares": {
        "อบค.": 1
      },
      "area_m2": null,
      "mapping_status": "verified",
      "is_surveyed_coord": true,
      "model_source": "masterplan_2565_revised",
      "rotation_y": 1.5707963267948966,
      "hidden": false
    },
    "T.0023": {
      "building_id": "T.0023",
      "b_code": "T.0023",
      "name": "ท.0023 อาคาร Construction Shop (ท.0001 เดิม)",
      "short_name": "Construction Shop (ท.0023)",
      "category": "workshop",
      "category_th": "โรงปฏิบัติการก่อสร้าง",
      "floors": 1,
      "description": "โรงงานประกอบและสร้างชิ้นส่วนโครงสร้างวิศวกรรม",
      "dimensions": {
        "width": 26,
        "depth": 18,
        "height": 9
      },
      "layout_position": {
        "x": -195,
        "y": 0,
        "z": -35
      },
      "color_base": "#94A3B8",
      "roof_type": "industrial_gable",
      "metering": {
        "main_meter_id": "T.0023__FL01__MDB",
        "all_main_meters": [
          "T.0023__FL01__MDB"
        ],
        "sub_meters_count": 0,
        "sub_meters": [],
        "total_meters": 1,
        "aggregation_rule": "USE_PRIMARY_MAIN_METER_AVOID_DOUBLE_COUNTING"
      },
      "departments": [
        "อบค."
      ],
      "department_shares": {
        "อบค.": 1
      },
      "area_m2": null,
      "mapping_status": "verified",
      "is_surveyed_coord": true,
      "model_source": "masterplan_2565_revised",
      "rotation_y": 1.5707963267948966,
      "hidden": false
    },
    "T.0025": {
      "building_id": "T.0025",
      "b_code": "T.0025",
      "name": "ท.0025 อาคาร เก็บเครื่องจักร อสร. (ท.008 เดิม)",
      "short_name": "อาคารเก็บเครื่องจักร อสร. (ท.0025)",
      "category": "warehouse",
      "category_th": "อาคารเก็บรักษาเครื่องจักร",
      "floors": 1,
      "description": "คลังจัดเก็บเครื่องจักร อสร. ริมสระน้ำ 3",
      "dimensions": {
        "width": 24,
        "depth": 20,
        "height": 8
      },
      "layout_position": {
        "x": -130,
        "y": 0,
        "z": -110
      },
      "color_base": "#94A3B8",
      "roof_type": "industrial_gable",
      "metering": {
        "main_meter_id": "T.0025__FL01__MDB",
        "all_main_meters": [
          "T.0025__FL01__MDB"
        ],
        "sub_meters_count": 0,
        "sub_meters": [],
        "total_meters": 1,
        "aggregation_rule": "USE_PRIMARY_MAIN_METER_AVOID_DOUBLE_COUNTING"
      },
      "departments": [
        "อสร."
      ],
      "department_shares": {
        "อสร.": 1
      },
      "area_m2": null,
      "mapping_status": "verified",
      "is_surveyed_coord": true,
      "model_source": "masterplan_2565_revised",
      "rotation_y": 3.141592653589793,
      "hidden": false
    },
    "T.0026": {
      "building_id": "T.0026",
      "b_code": "T.0026",
      "name": "ท.0026 อาคารสำนักงาน กขส-ห. อหข. (ท.005 เดิม)",
      "short_name": "สำนักงานขนส่ง อหข. (ท.0026)",
      "category": "office",
      "category_th": "อาคารสำนักงานและบริหาร อหข.",
      "floors": 2,
      "description": "อาคารที่ทำการและสำนักงานบริหารการขนส่ง อหข. 2 ชั้น (แปลน L-Shape) ด้านหลังมีโรงจอดรถในร่ม 16 คัน ติดวงเวียนใหญ่",
      "dimensions": {
        "width": 24,
        "depth": 18,
        "height": 11
      },
      "layout_position": {
        "x": -275,
        "y": 0,
        "z": -110
      },
      "color_base": "#FFFFFF",
      "roof_type": "ohk_office_t0026",
      "metering": {
        "main_meter_id": "T.0026__FL01__MDB",
        "all_main_meters": [
          "T.0026__FL01__MDB"
        ],
        "sub_meters_count": 0,
        "sub_meters": [],
        "total_meters": 1,
        "aggregation_rule": "USE_PRIMARY_MAIN_METER_AVOID_DOUBLE_COUNTING"
      },
      "departments": [
        "อหข."
      ],
      "department_shares": {
        "อหข.": 1
      },
      "area_m2": null,
      "mapping_status": "verified",
      "is_surveyed_coord": true,
      "model_source": "asbuilt_ohk_sn_2_6_revised",
      "rotation_y": 3.141592653589793,
      "hidden": false
    },
    "T.0027": {
      "building_id": "T.0027",
      "b_code": "T.0027",
      "name": "ท.0027 อาคารโรงจอดยานพาหนะและซ่อมตรวจสภาพ อหข. (ต.017 เดิม)",
      "short_name": "โรงจอดยานพาหนะ อหข. (ท.0027)",
      "category": "workshop",
      "category_th": "อาคารปฏิบัติการและโรงจอดยานพาหนะ (Workshop)",
      "floors": 1,
      "description": "อาคารปฏิบัติการและโรงจอดยานพาหนะ อหข. โครงสร้างหลังคาโค้งทรงโดม (Arched Dome Hangar) สไตล์เดียวกับอาคาร ท.0028 แบ่งเป็นโซนโรงจอดยานพาหนะตรวจสภาพแบบเปิด และโซนห้องปฏิบัติการซ่อมบำรุงในร่มพร้อมประตูม้วนอัตโนมัติ",
      "dimensions": {
        "width": 60,
        "depth": 39,
        "height": 9
      },
      "layout_position": {
        "x": -265,
        "y": 0,
        "z": -215
      },
      "color_base": "#64748B",
      "roof_type": "ohk_garage_t0027",
      "metering": {
        "main_meter_id": "T.0027__FL01__MDB",
        "all_main_meters": [
          "T.0027__FL01__MDB"
        ],
        "sub_meters_count": 0,
        "sub_meters": [],
        "total_meters": 1,
        "aggregation_rule": "USE_PRIMARY_MAIN_METER_AVOID_DOUBLE_COUNTING"
      },
      "departments": [
        "อหข."
      ],
      "department_shares": {
        "อหข.": 1
      },
      "area_m2": null,
      "mapping_status": "verified",
      "is_surveyed_coord": true,
      "model_source": "asbuilt_ohk_sn_2_6_revised",
      "rotation_y": 0,
      "hidden": false
    },
    "T.0028": {
      "building_id": "T.0028",
      "b_code": "T.0028",
      "name": "ท.0028 อาคารปฏิบัติการ 1 ซ่อมเครื่องจักรกลหนัก อหข.",
      "short_name": "ปฏิบัติการ 1 เครื่องจักรกลหนัก (ท.0028)",
      "category": "workshop",
      "category_th": "โรงซ่อมเครื่องจักรกลหนัก",
      "floors": 1,
      "description": "อาคารปฏิบัติการ 1 ซ่อมเครื่องจักรกลหนัก อหข. (ท.0028) โรงซ่อมหลังคาโค้งพร้อม 4 ประตูม้วนเหล็กสีเทาเข้ม บันไดเหล็กภายนอกสีเหลือง และลานคอนกรีตกลับรถบรรทุกหนัก",
      "dimensions": {
        "width": 34,
        "depth": 39,
        "height": 10
      },
      "layout_position": {
        "x": -210,
        "y": 0,
        "z": -215
      },
      "color_base": "#94A3B8",
      "roof_type": "ohk_heavy_garage_t0028",
      "metering": {
        "main_meter_id": "T.0028__FL01__MDB",
        "all_main_meters": [
          "T.0028__FL01__MDB"
        ],
        "sub_meters_count": 0,
        "sub_meters": [],
        "total_meters": 1,
        "aggregation_rule": "USE_PRIMARY_MAIN_METER_AVOID_DOUBLE_COUNTING"
      },
      "departments": [
        "อหข."
      ],
      "department_shares": {
        "อหข.": 1
      },
      "area_m2": null,
      "mapping_status": "verified",
      "is_surveyed_coord": true,
      "model_source": "asbuilt_ohk_sn_2_6_revised",
      "rotation_y": 0,
      "hidden": false
    },
    "T.0029": {
      "building_id": "T.0029",
      "b_code": "T.0029",
      "name": "ท.0029 อาคารปฏิบัติการ 2 ซ่อมเครื่องจักรกลหนัก อหข.",
      "short_name": "ปฏิบัติการ 2 เครื่องจักรกลหนัก (ท.0029)",
      "category": "workshop",
      "category_th": "โรงซ่อมเครื่องจักรกลหนัก",
      "floors": 1,
      "description": "อาคารปฏิบัติการ 2 ซ่อมเครื่องจักรกลหนัก อหข. (ท.0029) โรงซ่อมขนาดใหญ่หลังคาโค้ง พร้อมมอนิเตอร์ระบายอากาศและเครนเหนือศีรษะ ประตูบานเลื่อนขนาดใหญ่สำหรับรถเทรลเลอร์",
      "dimensions": {
        "width": 34,
        "depth": 22,
        "height": 11
      },
      "layout_position": {
        "x": -185,
        "y": 0,
        "z": -160
      },
      "color_base": "#94A3B8",
      "roof_type": "ohk_heavy_workshop_t0029",
      "metering": {
        "main_meter_id": "T.0029__FL01__MDB",
        "all_main_meters": [
          "T.0029__FL01__MDB"
        ],
        "sub_meters_count": 0,
        "sub_meters": [],
        "total_meters": 1,
        "aggregation_rule": "USE_PRIMARY_MAIN_METER_AVOID_DOUBLE_COUNTING"
      },
      "departments": [
        "อหข."
      ],
      "department_shares": {
        "อหข.": 1
      },
      "area_m2": null,
      "mapping_status": "verified",
      "is_surveyed_coord": true,
      "model_source": "asbuilt_ohk_sn_2_6_revised",
      "rotation_y": 4.71238898038469,
      "hidden": false
    }
  },
  "source_document": "ผังเลขอาคาร 1-02-65 / AS-BUILT DRAWING อขน. SNO-RF11-SN-2/6",
  "last_updated": "2026-11-13T09:50:00+07:00"
};
