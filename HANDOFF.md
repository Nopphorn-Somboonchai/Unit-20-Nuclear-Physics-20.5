# HANDOFF — Unit 20.5

## 1. สถานะ

`R4 COMPLETE — NOT PUBLISHED` (2026-12-30) ใช้งานได้ครบทุกส่วน โค้ดอยู่บน GitHub แล้ว แต่ยังไม่เปิดเว็บด้วย GitHub Pages ผลทดสอบอยู่ใน [PROJECT_STATE.md](PROJECT_STATE.md#6-ผลการตรวจสอบ)

## 2. เปิดดูเว็บ

```bash
npm ci
npm run build
npm run serve
```

เปิด <http://localhost:8080>

## 3. จุดที่ขอให้ตรวจ

| # | ตรวจอะไร | ดูที่ |
| :-: | :-- | :-- |
| 1 | โจทย์ที่ผู้พัฒนาแต่งเอง: N3, N4, N5, A4, A5 | ฝึกทำโจทย์ และ [PROJECT_STATE.md](PROJECT_STATE.md#5-สิ่งที่ขอให้เจ้าของโครงการตรวจ) |
| 2 | ตัวอย่างคำนวณที่แต่งเอง 2 ข้อ | บทเรียน PART B และ C |
| 3 | หมายเหตุสีเหลืองตรงจุดที่ต่างจากหนังสือเรียน | บทเรียนทุก PART |
| 4 | แบบจำลอง 3 ตัวและแผนภาพ 1 ตัว | Simulations |
| 5 | การแสดงผลบน iPhone หรือ iPad จริง | ทั้งเว็บ |

## 4. ขั้นตอนเมื่อแก้ไขหรือเผยแพร่

1. รัน `npm run build` หลังแก้ไฟล์ครั้งสุดท้ายและก่อน commit เพราะ `dist/bundle.js` และ `assets/styles/style.css` เป็นไฟล์ build ที่เว็บโหลดโดยตรง ข้อความใน test และเอกสารก็มีผลต่อ `style.css`
2. รัน `npm test` และ `npm run test:e2e` ให้ผ่าน แล้วตรวจว่าไม่มีไฟล์ `PhysicsBook*` ติดไปกับ commit
3. commit, push และเปิด GitHub Pages เมื่อเจ้าของโครงการอนุมัติเท่านั้น

## 5. กติกาสำหรับผู้พัฒนาคนถัดไป

- key ของ Local Storage ต้องขึ้นต้นด้วย `u20_5_`
- ไม่แก้ `vendor/katex/` และ `.agents/skills/`
- ไม่ใช้ `<form>`, `<select>` หรือ `<textarea>` (integration test ตรวจ)
- `src/physics/` และ `src/application/` ต้องไม่เรียก DOM หรือ storage
- มวลและประจุของอนุภาคแก้ที่ `src/physics/particle-data.js` แล้วแก้ตารางใน `index.html` ให้ตรงกัน (integration test ตรวจ)
- แก้โจทย์ใน `assessment-bank.js` ต้องแก้ตัวคำนวณคำตอบแยกใน `tests/assessment.test.js` ด้วย
- เพิ่มหรือแก้เนื้อหาต้องเพิ่มแถวใน [CONTENT_TRACEABILITY.md](CONTENT_TRACEABILITY.md)
- ห้ามนำไฟล์หนังสือเรียนหรือคู่มือครูเข้า repo
- ภาพจากภายนอกต้องมีสัญญาอนุญาตเปิด เก็บเป็น WebP ใน `assets/images/` ไม่เกิน 250 KB ต่อภาพ และแสดงผู้สร้าง ต้นฉบับ และสัญญาใต้ภาพ (integration test ตรวจ)
