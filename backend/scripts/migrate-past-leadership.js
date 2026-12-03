import 'dotenv/config';
import mongoose from 'mongoose';
import { access } from 'node:fs/promises';
import { basename, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Content } from '../src/models.js';

const tenures = [
  { tenureId: '2016-2019', years: '2016–2019', title: '2016–2019 Executive Committee', displayOrder: 0, published: true },
  { tenureId: '2020-2022', years: '2020–2022', title: '2020–2022 Executive Committee', displayOrder: 1, published: true },
  { tenureId: '2023-2025', years: '2023–2025', title: '2023–2025 Executive Committee', displayOrder: 2, published: true }
].map(row => ({ ...row, type: 'past-leadership-tenure' }));

const entries = [
  ['2016-2019','R. Duddley Douglas','President','R.Duddley Douglas.jpeg'],
  ['2016-2019','M. V. Kannan','Vice President','M.V.Kannan.jpeg'],
  ['2016-2019','D. Raja','Secretary','D.Raja.jpeg'],
  ['2016-2019','M. Arul','Treasurer','M.Arul.jpeg'],
  ['2016-2019','S. Thirupathi','Joint Secretary','S.Thirupath.jpeg'],
  ['2016-2019','D. Rojy','Joint Treasurer','D.Rojy.jpeg'],
  ['2020-2022','M. V. Kannan','President','M.V.Kannan.jpeg'],
  ['2020-2022','P. D. Sekar','Vice President','P.D.Sekar.jpeg'],
  ['2020-2022','Harihapandian','Vice President','Harihapandian.jpeg'],
  ['2020-2022','S. Thirupathi','Secretary','S.Thirupathi.jpeg'],
  ['2020-2022','Varadarassou','Secretary','Varadarassou.jpeg'],
  ['2020-2022','D. Rojy','Treasurer','D.Rojy.jpeg'],
  ['2020-2022','G. Buvaneswari','Joint Secretary','G.Buvaneswari.jpeg'],
  ['2020-2022','S. Balamurali','Joint Treasurer','S.Balamurali.jpeg'],
  ['2023-2025','R. Duddley Douglas','President','R.Duddley Douglas.jpeg'],
  ['2023-2025','Zaibunnesa Begum.M.I','President','Zaibunnesa begum.M.I.jpeg'],
  ['2023-2025','Harihapandian','Vice President','Harihapandian.jpeg'],
  ['2023-2025','Krishnaraj','Vice President','Krishnaraj.jpeg'],
  ['2023-2025','Dr. Sivaranjini','Secretary','Dr.Sivaranjini.jpeg'],
  ['2023-2025','Gopu','Treasurer','Gopu.jpeg'],
  ['2023-2025','Mahendiran','Joint Secretary','Mahendiran.jpeg'],
  ['2023-2025','Arunkumar @ Sai Arun','Joint Treasurer','Arunkumar @ Sai Arun.jpeg']
];
const orderByTenure = {};
const assetsRoot = fileURLToPath(new URL('../../frontend/public/past-office-bearers/', import.meta.url));
const profiles = entries.map(([tenureId, name, position, file]) => {
  const displayOrder = orderByTenure[tenureId] || 0;
  orderByTenure[tenureId] = displayOrder + 1;
  return {
    type: 'past-leadership-person',
    historicalId: `${tenureId}:${displayOrder + 1}`,
    tenureId,
    name,
    position,
    designation: '',
    organisation: '',
    location: '',
    image: `/past-office-bearers/${tenureId}/${encodeURI(file)}`,
    displayOrder,
    published: true
  };
});

async function run() {
  const missingPhotos = [];
  for (const row of profiles) {
    try { await access(join(assetsRoot, row.tenureId, basename(decodeURI(row.image)))); }
    catch { missingPhotos.push({ name: row.name, tenureId: row.tenureId, image: row.image }); }
  }
  if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is not configured; past leadership migration was not run.');
  await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 10000 });
  let createdTenures = 0;
  let createdProfiles = 0;
  for (const row of tenures) {
    const result = await Content.updateOne({ type: row.type, tenureId: row.tenureId }, { $setOnInsert: row }, { upsert: true });
    createdTenures += result.upsertedCount || 0;
  }
  for (const row of profiles) {
    const result = await Content.updateOne({ type: row.type, historicalId: row.historicalId }, { $setOnInsert: row }, { upsert: true });
    createdProfiles += result.upsertedCount || 0;
  }
  const staleArunUrl = '/past-office-bearers/2023-2025/Arunkumar%20%40%20Sai%20Arun.jpeg';
  const fixedArunUrl = '/past-office-bearers/2023-2025/Arunkumar%20@%20Sai%20Arun.jpeg';
  const repaired = await Content.updateOne({ type: 'past-leadership-person', historicalId: '2023-2025:8', image: staleArunUrl }, { $set: { image: fixedArunUrl } });
  await Content.collection.createIndex({ tenureId: 1 }, { name: 'past_leadership_tenure_unique', unique: true, partialFilterExpression: { type: 'past-leadership-tenure' } });
  await Content.collection.createIndex({ historicalId: 1 }, { name: 'past_leadership_person_unique', unique: true, partialFilterExpression: { type: 'past-leadership-person' } });
  console.log(JSON.stringify({ createdTenures, createdProfiles, repairedPhotoPaths: repaired.modifiedCount, profiles: profiles.length, missingPhotos, unusedPhotos: ['reference/past-office-bearers/2023-2025/D.Rojy.jpeg', 'reference/past-office-bearers/2023-2025/Vinothkumar.jpeg'] }));
}

run().catch(error => { console.error('Past leadership migration failed:', error.message); process.exitCode = 1; }).finally(() => mongoose.disconnect());
