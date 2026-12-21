import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createClient } from '@supabase/supabase-js';
import type { IndexedCorpusEntry } from '../features/ai/ml-types';

interface ModelWithEmbeddings {
  stats: { embeddingDim: number };
  corpus: IndexedCorpusEntry[];
  corpusRuEmbB64?: string;
  corpusLezEmbB64?: string;
}

interface CorpusEmbeddingsFile {
  embeddingDim: number;
  corpusRuEmbB64: string;
  corpusLezEmbB64: string;
}

function toPgVectorString(int8Matrix: Int8Array, row: number, dim: number): string {
  const off = row * dim;
  const parts = new Array<string>(dim);
  for (let d = 0; d < dim; d++) {
    parts[d] = (int8Matrix[off + d] / 127).toFixed(5);
  }
  return `[${parts.join(',')}]`;
}

async function main() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !serviceRoleKey) {
    throw new Error('Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in environment');
  }

  const root = process.cwd();
  const modelPath = resolve(root, 'content/ml/lezgi-mt-model.json');
  const embPath = resolve(root, 'content/ml/lezgi-mt-corpus-emb.json');

  const model = JSON.parse(readFileSync(modelPath, 'utf8')) as ModelWithEmbeddings;
  const embFile = existsSync(embPath)
    ? (JSON.parse(readFileSync(embPath, 'utf8')) as CorpusEmbeddingsFile)
    : null;

  const ruB64 = embFile?.corpusRuEmbB64 ?? model.corpusRuEmbB64;
  const lezB64 = embFile?.corpusLezEmbB64 ?? model.corpusLezEmbB64;
  const dim = embFile?.embeddingDim ?? model.stats.embeddingDim;

  if (!ruB64 || !lezB64) {
    throw new Error('Missing corpusRuEmbB64 / corpusLezEmbB64 in model or lezgi-mt-corpus-emb.json');
  }

  const ruBuf = Buffer.from(ruB64, 'base64');
  const lezBuf = Buffer.from(lezB64, 'base64');
  const ruEmb = new Int8Array(ruBuf.buffer, ruBuf.byteOffset, ruBuf.byteLength);
  const lezEmb = new Int8Array(lezBuf.buffer, lezBuf.byteOffset, lezBuf.byteLength);

  if (ruEmb.length !== model.corpus.length * dim || lezEmb.length !== model.corpus.length * dim) {
    throw new Error(
      `Embedding shape mismatch: expected ${model.corpus.length * dim}, got ru=${ruEmb.length}, lez=${lezEmb.length}`,
    );
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const batchSize = 400;
  let uploaded = 0;

  for (let start = 0; start < model.corpus.length; start += batchSize) {
    const end = Math.min(start + batchSize, model.corpus.length);
    const rows = [];
    for (let i = start; i < end; i++) {
      const item = model.corpus[i];
      rows.push({
        id: i,
        ru: item.ru,
        lez: item.lez,
        transcription_ru: item.transcriptionRu ?? null,
        source_kind: item.source ?? 'corpus',
        ru_emb: toPgVectorString(ruEmb, i, dim),
        lez_emb: toPgVectorString(lezEmb, i, dim),
      });
    }

    const { error } = await supabase.from('ml_corpus_entries').upsert(rows, { onConflict: 'id' });
    if (error) {
      throw new Error(`Upsert failed at batch ${start}-${end}: ${error.message}`);
    }
    uploaded += rows.length;
    console.log(`Synced ${uploaded}/${model.corpus.length} ML corpus rows...`);
  }

  const { error: cleanupError } = await supabase
    .from('ml_corpus_entries')
    .delete()
    .gte('id', model.corpus.length);
  if (cleanupError) {
    throw new Error(`Cleanup failed: ${cleanupError.message}`);
  }

  // Smoke test RPC using row 0's embedding
  const probeVec = toPgVectorString(ruEmb, 0, dim);
  const { data: probeData, error: probeError } = await supabase.rpc('match_ml_corpus', {
    query_emb: probeVec,
    direction: 'ru_to_lez',
    match_count: 3,
  });
  if (probeError) {
    throw new Error(`RPC smoke test failed: ${probeError.message}`);
  }

  console.log('Supabase pgvector sync complete. Smoke test top match:', JSON.stringify(probeData?.[0] ?? null));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
