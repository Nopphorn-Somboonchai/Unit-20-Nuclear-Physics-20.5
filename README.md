# ⚛️ Interactive Physics Learning Portal (Unit 20.5)

> **รายวิชา ฟิสิกส์ 6 (ว33206) | ภาคเรียนที่ 2 | บทที่ 20 ฟิสิกส์นิวเคลียร์และฟิสิกส์อนุภาค — หัวข้อ 20.5 ฟิสิกส์อนุภาค**

[![Physics Learning Standard v1.13.0](https://img.shields.io/badge/Physics_Learning_Standard-v1.13.0-orange.svg)](.agents/skills/physics-learning-standard/SKILL.md)
[![Status: not published](https://img.shields.io/badge/Status-not_published-yellow.svg)](#1-ข้อมูลโครงการ-project-identity)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

> [!IMPORTANT]
> **สถานะโครงการ `R4 COMPLETE — NOT PUBLISHED`** บทเรียน แบบจำลอง โจทย์ฝึก และข้อสอบใช้งานได้ครบแล้ว ยังไม่ได้เปิดเว็บด้วย GitHub Pages ดู [PROJECT_STATE.md](PROJECT_STATE.md)

---

## 📌 สารบัญ

1. [ข้อมูลโครงการ](#1-ข้อมูลโครงการ-project-identity)
2. [ภาพรวมโครงการ](#2-ภาพรวมโครงการ-project-overview)
3. [จุดประสงค์การเรียนรู้](#3-จุดประสงค์การเรียนรู้-learning-objectives)
4. [ขอบเขตและสูตรสำคัญ](#4-ขอบเขตและสูตรสำคัญ-physics-scope)
5. [กิจกรรมการเรียนรู้](#5-กิจกรรมการเรียนรู้-learning-features)
6. [โครงสร้างโปรเจกต์](#6-โครงสร้างโปรเจกต์-project-structure)
7. [การติดตั้งและการใช้งาน](#7-การติดตั้งและการใช้งาน-installation-and-usage)
8. [การทดสอบ](#8-การทดสอบ-validation)
9. [การเข้าถึงและข้อมูลผู้เรียน](#9-การเข้าถึงและข้อมูลผู้เรียน-accessibility-and-privacy)
10. [เอกสารอ้างอิงและสัญญาอนุญาต](#10-เอกสารอ้างอิงและสัญญาอนุญาต-references-and-license)

---

# 1. ข้อมูลโครงการ (Project Identity)

| รายการ | รายละเอียด |
| --- | --- |
| Repository profile | `learning-unit` |
| Standard version | `1.13.0` |
| Compliance status | `Conditionally compliant` |
| Maintainer | Nopphorn Somboonchai |
| เวอร์ชัน | `0.1.0` |
| สถานะโครงการ | R4 เสร็จครบ M1–M7 ยังไม่ได้เผยแพร่ |
| มาตรฐาน | [Physics Learning Standard](.agents/skills/physics-learning-standard/SKILL.md) |
| กลุ่มผู้เรียน | นักเรียนระดับชั้นมัธยมศึกษาปีที่ 6 |
| โรงเรียน | โรงเรียนห้องสอนศึกษา ในพระอุปถัมภ์ฯ |

---

# 2. ภาพรวมโครงการ (Project Overview)

หน่วยนี้ครอบคลุมบทที่ 20 หัวข้อ **20.5 ฟิสิกส์อนุภาค** ตามหนังสือเรียนและคู่มือครู สสวท. ใช้เวลาเรียนประมาณ 6 ชั่วโมง

| บทเรียน | เนื้อหา |
| --- | --- |
| **A · อนุภาคมูลฐานและปฏิอนุภาค** | เครื่องเร่งอนุภาค โพซิตรอน ปฏิอนุภาค และการประลัย |
| **B · จากมีซอนถึงควาร์ก** | มีซอน มิวออน นิวทริโน และแบบจำลองควาร์ก |
| **C · แบบจำลองมาตรฐาน** | ควาร์ก เลปตอน อนุภาคสื่อแรง ฮิกส์ และแรงพื้นฐาน |
| **D · อธิบายธรรมชาติด้วยควาร์ก** | องค์ประกอบของนิวคลีออน แรงนิวเคลียร์ และการสลายให้บีตา |
| **E · ประโยชน์จากการวิจัย** | การแพทย์ อุตสาหกรรม ความปลอดภัย และเทคโนโลยีสารสนเทศ |

ภาพประกอบวาดใหม่เป็น SVG ยกเว้นภาพถ่าย แผนที่ และผังของเซิร์น 5 ภาพซึ่งมาจาก Wikimedia Commons จุดที่เว็บต่างจากหนังสือเรียนมีหมายเหตุกำกับไว้ที่เนื้อหานั้น

---

# 3. จุดประสงค์การเรียนรู้ (Learning Objectives)

- ยกตัวอย่างการค้นคว้าวิจัยที่ค้นพบอนุภาคมูลฐาน
- ระบุชนิดและสมบัติของอนุภาคมูลฐาน
- อธิบายพฤติกรรมและอันตรกิริยาของอนุภาคมูลฐานโดยอาศัยแบบจำลองมาตรฐาน
- ยกตัวอย่างประโยชน์ที่ได้จากการค้นคว้าวิจัยด้านฟิสิกส์อนุภาค

---

# 4. ขอบเขตและสูตรสำคัญ (Physics Scope)

| ปริมาณ | สูตร | หน่วย |
| --- | --- | --- |
| ประจุรวมของควาร์ก $q$ | $q = \sum q_i$ | $e$ |
| พลังงานจากการประลัยของอนุภาคกับปฏิอนุภาคที่หยุดนิ่ง $E$ | $E = 2mc^2$ | MeV หรือ J |
| ความยาวคลื่นเดอบรอยล์ $\lambda$ | $\lambda = h/p$ | m |
| มวลจากพลังงาน $m$ | $m = E/c^2$ | kg |

ค่าคงที่: $c = 2.998 \times 10^8\ \mathrm{m/s}$, $1\ \mathrm{eV} = 1.602 \times 10^{-19}\ \mathrm{J}$, $h = 6.626 \times 10^{-34}\ \mathrm{J \cdot s}$ มวลของอนุภาคใช้ค่าจาก Particle Data Group (PDG) ฉบับ 2026 และเก็บไว้ที่ [`src/physics/particle-data.js`](src/physics/particle-data.js) ไฟล์เดียว

---

# 5. กิจกรรมการเรียนรู้ (Learning Features)

| กิจกรรม | สิ่งที่ผู้เรียนทำได้ |
| --- | --- |
| **SIM01 · ประกอบอนุภาคจากควาร์ก** | เลือกควาร์กหรือแอนติควาร์กมาประกอบกัน แล้วดูผลรวมของประจุ |
| **SIM02 · การสลายให้บีตาระดับควาร์ก** | ดูทีละขั้นว่านิวตรอนเปลี่ยนเป็นโปรตอนอย่างไร |
| **SIM03 · หลักการของเครื่อง PET** | ใช้โฟตอนคู่จากการประลัยหาตำแหน่งที่เกิดการประลัย |
| **INFO01 · แผนภาพแบบจำลองมาตรฐาน** | เลือกอนุภาคมูลฐานเพื่อดูกลุ่ม ประจุ มวล และแรงที่เกี่ยวข้อง |
| **PRA01 · ฝึกทำโจทย์** | ทำโจทย์ 20 ข้อ (แนวคิด 10 · คำนวณ 5 · ประยุกต์ 5) ในโหมดมาตรฐานหรือโหมดสุ่มตามเลขที่ 1–40 |
| **EXAM01 · สอบเก็บคะแนน** | ทำข้อสอบ 5 ข้อ (แนวคิด 3 · คำนวณ 2) ใน 15 นาที คะแนนเต็ม 10 ผ่านที่ 6 คะแนน |

เกณฑ์ตรวจคำตอบตัวเลขคือ ±3% รุ่นนี้ไม่มีใบงาน Word และโหมดครู

---

# 6. โครงสร้างโปรเจกต์ (Project Structure)

เว็บใช้ HTML, JavaScript, Tailwind CSS, Canvas, KaTeX และ esbuild โดยแยกแบบจำลองฟิสิกส์ออกจากส่วนแสดงผล

| ไฟล์หรือโฟลเดอร์ | หน้าที่ |
| --- | --- |
| [`index.html`](index.html) | หน้าเว็บหลักและเนื้อหาบทเรียน |
| [`src/main.js`](src/main.js) | จุดเริ่มต้นของแอป |
| [`src/physics/`](src/physics/) | สมการ หน่วย และข้อมูลทางฟิสิกส์ |
| [`src/application/`](src/application/) | ตรรกะของแบบจำลอง โจทย์ และแบบสอบ |
| [`src/adapters/`](src/adapters/) | ส่วนติดต่อผู้ใช้ กราฟ สูตร และ Local Storage |
| [`assets/images/cern/`](assets/images/cern/) | ภาพของเซิร์นที่ย่อขนาดแล้ว |
| [`assets/styles/`](assets/styles/) และ [`dist/`](dist/) | สไตล์และไฟล์ที่ได้จากการ build |
| [`tests/`](tests/) | ชุดทดสอบ Node.js และเบราว์เซอร์ |

ทิศทางการพึ่งพาเป็น `UI → Adapters → Application → Physics`

---

# 7. การติดตั้งและการใช้งาน (Installation and Usage)

ติดตั้ง [Node.js และ npm](https://nodejs.org/) แล้วรันคำสั่งต่อไปนี้จากโฟลเดอร์โปรเจกต์

```bash
npm ci
npm run build
npm run serve
```

เปิด [http://localhost:8080](http://localhost:8080) แล้วเลือก **บทเรียน**, **Simulations**, **ฝึกทำโจทย์** หรือ **สอบเก็บคะแนน** จากเมนู

---

# 8. การทดสอบ (Validation)

```bash
npm run build
npm test
npm run test:e2e
```

ปิด `npm run serve` ก่อนรันชุด E2E เพราะใช้พอร์ต `8080` เหมือนกัน

ตรวจโครงสร้าง repository ตาม Physics Learning Standard ด้วย PowerShell

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .agents/skills/physics-learning-standard/references/scripts/validate-repository.ps1 -Target .
```

ผลตรวจล่าสุดบันทึกไว้ใน [PROJECT_STATE.md](PROJECT_STATE.md#6-ผลการตรวจสอบ)

---

# 9. การเข้าถึงและข้อมูลผู้เรียน (Accessibility and Privacy)

- เว็บไซต์ใช้ภาษาไทยพร้อมศัพท์ฟิสิกส์ภาษาอังกฤษ มีลิงก์ข้ามไปยังเนื้อหาหลัก รองรับการเลื่อนตารางด้วยคีย์บอร์ด และมีข้อความกำกับข้อมูลสำคัญในกราฟ
- แบบสอบเก็บชื่อ ชั้น เลขที่ คำตอบ และคะแนนใน Local Storage ของเบราว์เซอร์ที่ใช้สอบ (ขึ้นต้นด้วย `u20_5_`) ผู้เรียนลบผลล่าสุดได้ ส่วนบทเรียน แบบจำลอง และโหมดฝึกใช้งานได้โดยไม่บันทึกข้อมูลผู้เรียน
- ข้อจำกัดของการนำทางด้วยคีย์บอร์ดและรายการที่ยังไม่ได้ตรวจอยู่ใน [PROJECT_STATE.md](PROJECT_STATE.md#7-ความเสี่ยงและเรื่องที่เลื่อนไว้)

---

# 10. เอกสารอ้างอิงและสัญญาอนุญาต (References and License)

- สสวท. *หนังสือเรียนและคู่มือครูรายวิชาเพิ่มเติม ฟิสิกส์ ม.6 เล่ม 6* บทที่ 20 หัวข้อ 20.5 ดูที่มาของเนื้อหาแต่ละส่วนใน [CONTENT_TRACEABILITY.md](CONTENT_TRACEABILITY.md)
- ดูข้อตัดสินใจและรายการตรวจรับใน [PROJECT_STATE.md](PROJECT_STATE.md) และ [HANDOFF.md](HANDOFF.md)
- โค้ดตั้งต้นมาจาก Unit 20.3 โดยผู้พัฒนาคนเดียวกัน โครงการนี้เผยแพร่ภายใต้ [MIT License](LICENSE) ยกเว้นภาพในตารางข้างล่าง

ภาพใน `assets/images/cern/` **ไม่ได้อยู่ใต้ MIT License** แต่ใช้สัญญาอนุญาตของแต่ละภาพ พบจากบทความ [CERN](https://en.wikipedia.org/wiki/CERN) ใน Wikipedia

| ไฟล์ | ผู้สร้างและต้นฉบับ | สัญญาอนุญาต | สิ่งที่แก้ไข |
| --- | --- | --- | --- |
| `lhc-map.webp` | [Andrzej Barabasz (Chepry)](https://commons.wikimedia.org/wiki/File:CERN_LHC_map_en_AB.svg) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | แปลงจาก SVG เป็น WebP |
| `lhc-tunnel.webp` | [ESO](https://commons.wikimedia.org/wiki/File:ESO_and_CERN_sign_cooperation_agreement.jpg) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | ตัดมาเฉพาะส่วนอุโมงค์และย่อขนาด |
| `accelerator-complex-2022.webp` | [Fabienne Landua / CERN](https://commons.wikimedia.org/wiki/File:CERN_accelerator_complex_2022.png) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | ย่อขนาด |
| `cms-detector.webp` | [Tighef](https://commons.wikimedia.org/wiki/File:View_inside_detector_at_the_CMS_cavern_LHC_CERN.jpg) | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) | ย่อขนาด |
| `antimatter-factory.webp` | [Mramoeba](https://commons.wikimedia.org/wiki/File:Interior_of_Antimatter_Factory,_CERN.jpg) | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) | ย่อขนาด |
