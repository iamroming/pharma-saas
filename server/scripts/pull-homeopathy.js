import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function main() {
  console.log('Fetching homeopathy data from GitHub (mannasoumya/myhomeo)...');

  const url = 'https://raw.githubusercontent.com/mannasoumya/myhomeo/master/medicines4.json';
  const res = await fetch(url);

  if (!res.ok) {
    throw new Error(`Failed to fetch: ${res.status} ${res.statusText}`);
  }

  const rawData = await res.json();
  const keys = Object.keys(rawData);
  console.log(`Fetched ${keys.length} medicines from GitHub cloud`);

  // Convert to our format
  const medicines = keys.map((key, index) => {
    const med = rawData[key];
    const allSymptoms = [];

    // Extract symptoms from all body system categories
    if (med.symptoms) {
      Object.values(med.symptoms).forEach(text => {
        if (typeof text === 'string') {
          // Split by sentences and extract key symptom phrases
          const sentences = text.split(/[.!;]/).map(s => s.trim()).filter(s => s.length > 3);
          sentences.forEach(s => {
            // Clean up the symptom text
            const cleaned = s.replace(/\([^)]*\)/g, '').replace(/\s+/g, ' ').trim();
            if (cleaned.length > 3 && cleaned.length < 200) {
              allSymptoms.push(cleaned);
            }
          });
        }
      });
    }

    // Also add keypoint symptoms
    if (med.keypoints && Array.isArray(med.keypoints)) {
      med.keypoints.forEach(kp => {
        if (typeof kp === 'string' && kp.length > 3 && kp.length < 200) {
          const cleaned = kp.replace(/\([^)]*\)/g, '').replace(/\s+/g, ' ').trim();
          if (cleaned.length > 3 && !allSymptoms.includes(cleaned)) {
            allSymptoms.push(cleaned);
          }
        }
      });
    }

    // Determine category from symptoms keys
    const categories = med.symptoms ? Object.keys(med.symptoms) : [];
    let category = 'General';
    if (categories.includes('skin')) category = 'Skin';
    else if (categories.includes('stomach') || categories.includes('abdomen')) category = 'Digestive';
    else if (categories.includes('respiratory') || categories.includes('chest')) category = 'Respiratory';
    else if (categories.includes('head') || categories.includes('eyes')) category = 'Head/Eyes';
    else if (categories.includes('fever')) category = 'Fever';
    else if (categories.includes('female') || categories.includes('male')) category = 'Reproductive';
    else if (categories.includes('extremities') || categories.includes('back')) category = 'Musculoskeletal';
    else if (categories.includes('mind')) category = 'Mind/Emotional';
    else if (categories.includes('heart')) category = 'Heart';

    return {
      id: index + 1,
      name: med.long_name || med.short_name,
      short_name: med.short_name,
      symptoms: allSymptoms.slice(0, 20), // Limit to top 20 symptoms
      symptoms_csv: allSymptoms.slice(0, 20).join(', '),
      category: category,
      body_systems: categories,
      potencies: med.dose || null,
      description: (med.description || '').replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim().slice(0, 500),
      source_url: `https://github.com/mannasoumya/myhomeo/blob/master/${med.link || ''}`,
    };
  });

  // Build symptoms index
  const symptomsIndex = {};
  medicines.forEach(med => {
    med.symptoms.forEach(sym => {
      const key = sym.toLowerCase().slice(0, 80);
      if (!symptomsIndex[key]) symptomsIndex[key] = [];
      if (!symptomsIndex[key].includes(med.id)) {
        symptomsIndex[key].push(med.id);
      }
    });
  });

  const output = {
    source: "github_mannasoumya_myhomeo",
    source_url: "https://github.com/mannasoumya/myhomeo",
    pulled_at: new Date().toISOString(),
    total: medicines.length,
    total_symptoms: Object.keys(symptomsIndex).length,
    medicines: medicines,
    symptoms_index: symptomsIndex,
  };

  const outPath = path.join(__dirname, '..', '..', 'homeopathy_medicines.json');
  fs.writeFileSync(outPath, JSON.stringify(output, null, 2));
  console.log(`\nJSON saved to: ${outPath}`);
  console.log(`Total medicines: ${medicines.length}`);
  console.log(`Total unique symptoms indexed: ${Object.keys(symptomsIndex).length}`);

  // Print category breakdown
  const cats = {};
  medicines.forEach(m => { cats[m.category] = (cats[m.category] || 0) + 1; });
  console.log('\n--- Category Breakdown ---');
  Object.entries(cats).sort((a, b) => b[1] - a[1]).forEach(([cat, count]) => {
    console.log(`  ${cat}: ${count}`);
  });

  // Print first 5 medicines
  console.log('\n--- Sample Medicines ---');
  medicines.slice(0, 5).forEach(m => {
    console.log(`  ${m.id}. ${m.name} [${m.category}] — ${m.symptoms.length} symptoms`);
  });
}

main().catch(e => {
  console.error('FATAL:', e.message);
  process.exit(1);
});
