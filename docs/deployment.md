# คู่มือ Deploy

ใช้ repo เดียว แยกเป็น 2 Vercel projects และฐานข้อมูล Neon 1 ตัว

```
Browser -> kanbun-web  /api/*  --rewrite-->  kanbun-api  -->  Neon
```

ต้อง deploy API ก่อน เพราะตอน build เว็บต้องรู้ URL ของ API

โปรเจกต์นี้ไม่มี `vercel.json` เพราะค่าในไฟล์จะชนะค่าที่ตั้งในเว็บ Vercel

## 1. สร้างฐานข้อมูลที่ Neon

1. สร้าง project ที่ <https://console.neon.tech> เลือก region **AWS Asia Pacific (Singapore)**
2. กด **Connect** แล้วคัดลอก connection string 2 แบบ
   - เปิด connection pooling (host มีคำว่า `-pooler`) ใช้เป็น `DATABASE_URL`
   - ปิด connection pooling ใช้เป็น `DIRECT_URL`
3. สร้าง branch ชื่อ `preview` แล้วคัดลอกทั้ง 2 แบบของ branch นี้ไว้ด้วย

แอปใช้แบบ pooled ส่วน migration ต้องใช้แบบ direct

## 2. สร้าง project ของ API

1. ไปที่ <https://vercel.com/new> แล้ว import `dn_w_kanbun`
2. ตั้งค่าดังนี้ ช่องอื่นใช้ค่าเริ่มต้น

   | ช่อง | ค่า |
   |---|---|
   | Project Name | `kanbun-api` |
   | Root Directory | `apps/api` |
   | Framework Preset | NestJS |

3. ที่ **Build and Output Settings** เปิด Override ของ **Build Command** แล้วใส่

   ```
   cd ../.. && pnpm turbo run build --filter=api && pnpm --filter api exec prisma migrate deploy
   ```

   คำสั่งนี้ build `packages/contracts` และ API ก่อน แล้วจึง migrate ฐานข้อมูล

4. เพิ่ม Environment Variables โดยแยกค่าของ Production กับ Preview

   | ชื่อ | Production | Preview |
   |---|---|---|
   | `DATABASE_URL` | pooled ของ branch หลัก | pooled ของ branch `preview` |
   | `DIRECT_URL` | direct ของ branch หลัก | direct ของ branch `preview` |
   | `INVITE_CODE` | รหัสเชิญ อย่างน้อย 16 ตัวอักษร | ใช้รหัสอื่น |

   สร้างรหัสเชิญด้วย `openssl rand -hex 16` แล้วส่งให้เฉพาะคนที่อยากให้สมัคร เปลี่ยนรหัสได้โดยแก้ค่านี้
   แล้ว Redeploy คนที่สมัครไปแล้วไม่ได้รับผลกระทบ

   ถ้าเคยใส่ `APP_PASSWORD` กับ `SESSION_SECRET` ไว้ ลบได้หลัง deploy เวอร์ชันนี้สำเร็จ

5. กด Deploy แล้วเปิด `https://<โดเมน API>/api/health` ต้องได้ `{"status":"ok"}`
6. ไปที่ **Settings > Functions > Function Regions** เลือก **Singapore (`sin1`)** อย่างเดียว บันทึก แล้ว Redeploy

## 3. สร้าง project ของเว็บ

1. Import repo เดิมอีกครั้ง
2. ตั้งค่าดังนี้

   | ช่อง | ค่า |
   |---|---|
   | Project Name | `kanbun-web` |
   | Root Directory | `apps/web` |
   | Framework Preset | Next.js |

3. เปิด Override ของ **Build Command** แล้วใส่

   ```
   cd ../.. && pnpm turbo run build --filter=web
   ```

4. เพิ่ม `API_URL` เป็นโดเมน production ของ API เช่น `https://kanbun-api.vercel.app`
   ต้องมี `https://` และไม่มี `/` หรือ `/api` ต่อท้าย

   **เลือก environment เป็น Production อย่างเดียว** ถ้าใส่ใน Preview ด้วย หน้า preview จะแก้ข้อมูลจริง

   เมื่อไม่มี `API_URL` ใน Preview การ build ของ preview จะล้มพร้อมข้อความ `API_URL is required`
   ซึ่งตั้งใจให้เป็นแบบนั้น ถ้าอยากใช้ preview ให้ใส่โดเมน preview ของ `kanbun-api` แทน และต้องปิด
   Deployment Protection ของ preview ใน `kanbun-api` ก่อน ไม่อย่างนั้นเว็บจะเรียก API ไม่ได้
5. กด Deploy แล้วเปิด `https://<โดเมนเว็บ>/api/health` ต้องได้ `{"status":"ok"}`

`API_URL` ถูกอ่านตอน build ถ้าแก้ค่าต้อง Redeploy เว็บด้วย

## 4. Migration

| เมื่อไร | คำสั่ง | ทำอะไร |
|---|---|---|
| แก้ schema ในเครื่อง | `pnpm --filter api exec prisma migrate dev --name <ชื่อ>` | สร้างไฟล์ migration แล้วต้อง commit |
| Vercel deploy API | `prisma migrate deploy` (อยู่ใน Build Command) | รันเฉพาะ migration ที่ยังไม่เคยรัน |

ลำดับเมื่อ push เข้า `main`

```
build -> migrate -> เปิด API เวอร์ชันใหม่
```

ถ้า build หรือ migrate ล้มเหลว deploy จะหยุด และ API เวอร์ชันเดิมยังทำงานต่อ

กฎที่ต้องจำ

- ห้ามใช้ `migrate dev` กับ production เพราะอาจขอ reset ฐานข้อมูล
- เพิ่มของใหม่ก่อน แล้วลบของเก่าใน deploy รอบถัดไป เพราะมีช่วงที่ API เวอร์ชันเก่าใช้ตารางใหม่
- Rollback ใน Vercel ย้อนแค่โค้ด ไม่ย้อนฐานข้อมูล

## 5. รีเซ็ตรหัสผ่านให้ผู้ใช้

เว็บไม่มีปุ่มลืมรหัสผ่าน ให้รันจากเครื่องตัวเอง โดยใช้ connection string ของ production

```bash
read -rs DATABASE_URL && export DATABASE_URL
pnpm --filter api reset-password <username>
unset DATABASE_URL
```

บรรทัดแรกจะรอให้วาง connection string แล้วกด Enter ข้อความที่วางจะไม่แสดงและไม่ถูกเก็บใน history
คำสั่งจะแสดงรหัสผ่านใหม่ และทำให้ทุกเครื่องของผู้ใช้คนนั้นต้อง login ใหม่ ถ้าไม่ตั้ง `DATABASE_URL`
คำสั่งจะใช้ฐานข้อมูลในเครื่อง

ผู้ใช้ยังเปลี่ยนรหัสผ่านเองไม่ได้ รหัสใหม่นี้จึงเป็นรหัสถาวรที่คุณรู้ด้วย ส่งให้เจ้าตัวทางช่องทางส่วนตัว
แล้วลบข้อความทิ้ง และบอกให้เก็บไว้ในโปรแกรมจัดการรหัสผ่าน

## แก้ปัญหา

| อาการ | ตรวจที่ |
|---|---|
| Build เว็บขึ้น `API_URL is required` | ยังไม่ได้ใส่ `API_URL` ใน environment นั้น |
| Build API ล้มที่ `prisma migrate deploy` | `DIRECT_URL` ของ environment นั้น ต้องไม่ใช่แบบ `-pooler` |
| `/api/health` ของ API ได้ 500 | `DATABASE_URL` แล้วดู Runtime Logs |
| ทุกหน้าของ API ได้ 500 และ log ขึ้น `Invalid environment variables` | ตัวแปรที่ log ระบุชื่อไว้ แก้แล้ว Redeploy |
| ขึ้น `Too many attempts` | ใส่รหัสผิดครบ 5 ครั้ง รอ 15 นาที ถ้าเป็นหน้า login รีเซ็ตรหัสผ่านตามข้อ 5 แทนได้ แต่หน้าสมัครต้องรออย่างเดียว |
| API ผ่าน แต่ `/api/health` ของเว็บได้ 404 | `API_URL` ต้องไม่ลงท้ายด้วย `/api` |
| `Cannot find module '@kanbun/contracts'` | ยังไม่ได้ Override Build Command หรือพิมพ์ผิด |

ก่อนส่ง log ให้คนอื่นดู ให้ลบรหัสผ่านใน connection string ออกก่อน
