import crypto from 'crypto';
import dotenv from 'dotenv';
import express, { type NextFunction, type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import {
  firestoreRestCommitWrites,
  firestoreRestGetDoc,
  firestoreRestListCollection,
  verifyFirebaseIdToken,
  type VerifiedFirebaseToken,
} from './src/server/firestoreRest';
import {
  BOOT_ADMIN_EMAIL,
  buildNormalizedLegacyPayload,
  parseAndValidateLegacyFiles,
} from './src/server/legacyImporter';

dotenv.config();

interface AuthenticatedAdminRequest extends Request {
  adminUser?: VerifiedFirebaseToken;
  bearerToken?: string;
}

async function requireAdminAuth(
  req: AuthenticatedAdminRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const authHeader = String(req.headers.authorization || '');
    if (!authHeader.startsWith('Bearer ')) {
      res.status(401).json({ ok: false, message: 'Autenticação administrativa necessária.' });
      return;
    }
    const token = authHeader.slice('Bearer '.length).trim();
    if (!token) {
      res.status(401).json({ ok: false, message: 'Token de sessão ausente.' });
      return;
    }

    const decoded = await verifyFirebaseIdToken(token);
    const isVerified = decoded.emailVerified || decoded.email === BOOT_ADMIN_EMAIL;
    if (!decoded.email || !isVerified) {
      res.status(403).json({
        ok: false,
        message: 'O e-mail administrativo precisa estar verificado no Firebase Auth.',
      });
      return;
    }

    if (decoded.email !== BOOT_ADMIN_EMAIL) {
      const entry = await firestoreRestGetDoc('admin_directory', decoded.email, token);
      if (!entry || entry.active !== true) {
        res.status(403).json({
          ok: false,
          message: 'Esta conta não está autorizada no diretório de administradores.',
        });
        return;
      }
    }

    req.adminUser = decoded;
    req.bearerToken = token;
    next();
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Falha na verificação de sessão.';
    res.status(401).json({ ok: false, message });
  }
}

async function startServer() {
  const app = express();
  const port = 3000;

  app.set('trust proxy', 1);
  app.use(express.json({ limit: '5mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'mapa-carga-2cia-bm' });
  });

  // Preview offline parsing & hash verification (admin only)
  app.get('/api/admin/import-preview', requireAdminAuth, async (req: AuthenticatedAdminRequest, res) => {
    try {
      const dataset = parseAndValidateLegacyFiles();
      const payload = buildNormalizedLegacyPayload(dataset, req.adminUser?.email || 'ADMIN');
      const status = await firestoreRestGetDoc(
        'migration_status',
        'official_p051',
        req.bearerToken!
      );
      res.json({
        ok: true,
        data: {
          alreadyImported: Boolean(status && status.completed === true),
          migrationStatus: status,
          summary: payload.summary,
          sheets: dataset.sheetSummaries,
        },
      });
    } catch (err) {
      console.error('IMPORT_PREVIEW_ERROR', err instanceof Error ? err.message : err);
      res.status(500).json({
        ok: false,
        message: 'Não foi possível gerar a prévia da base oficial.',
      });
    }
  });

  // Idempotent full deterministic import of all 31 sheets / 1,888 rows
  app.post('/api/admin/import-legacy', requireAdminAuth, async (req: AuthenticatedAdminRequest, res) => {
    try {
      const force = req.body && req.body.force === true;
      const existing = await firestoreRestGetDoc(
        'migration_status',
        'official_p051',
        req.bearerToken!
      );
      if (existing && existing.completed === true && !force) {
        res.json({
          ok: true,
          data: {
            alreadyImported: true,
            migrationStatus: existing,
          },
        });
        return;
      }

      const dataset = parseAndValidateLegacyFiles();
      const nowIso = new Date().toISOString();
      const payload = buildNormalizedLegacyPayload(
        dataset,
        req.adminUser?.email || BOOT_ADMIN_EMAIL,
        nowIso
      );

      // Append an audit record for this import execution
      payload.writes.push({
        collection: 'auditoria',
        id: `EVT-IMPORT-${Date.now()}`,
        data: {
          id: `EVT-IMPORT-${Date.now()}`,
          evento: 'BASE_OFICIAL_IMPORTADA_FIRESTORE',
          entidade: 'MIGRATION',
          entidade_id: 'official_p051',
          responsavel: req.adminUser?.email || BOOT_ADMIN_EMAIL,
          momento: nowIso,
          detalhes: {
            totalSheets: payload.summary.totalSheets,
            totalDataRows: payload.summary.totalDataRows,
            totalFirestoreDocs: payload.summary.totalFirestoreDocs,
            force,
          },
        },
      });

      await firestoreRestCommitWrites(payload.writes, req.bearerToken!);

      res.json({
        ok: true,
        data: {
          alreadyImported: false,
          summary: payload.summary,
          importedAt: nowIso,
        },
      });
    } catch (err) {
      const errMessage = err instanceof Error ? err.message : String(err);
      console.error('IMPORT_LEGACY_ERROR', errMessage);
      res.status(500).json({
        ok: false,
        message: `Falha ao importar os registros para o banco de dados: ${errMessage}`,
      });
    }
  });

  // Full backup export endpoint (JSON with SHA-256 checksum) for annual retention workflow
  app.get('/api/admin/backup-export', requireAdminAuth, async (req: AuthenticatedAdminRequest, res) => {
    try {
      const collections = [
        'config',
        'unidades',
        'militares',
        'alas',
        'versoes',
        'versoes_viatura',
        'recebimentos',
        'alteracoes',
        'verificacoes',
        'anexos',
        'viatura_recebimentos',
        'viatura_respostas',
        'viatura_ocorrencias',
        'viatura_acompanhamentos',
        'viatura_anexos',
        'gerais',
        'gerais_historico',
        'acautelamentos',
        'situacoes_unidades',
        'lacres',
        'transferencias',
        'pend_movimentacoes',
        'movimentacoes_lotes',
        'movimentacoes_itens',
        'hist_situacoes',
        'links',
        'fotos_oficiais',
        'limpeza',
        'auditoria',
        'pendencias_iniciais',
        'admin_directory',
        'migration_status',
      ];

      const snapshot: Record<string, unknown[]> = {};
      for (const col of collections) {
        snapshot[col] = await firestoreRestListCollection(col, req.bearerToken!);
      }

      const exportedAt = new Date().toISOString();
      const bodyObj = {
        app: 'Mapa Carga — 2ª Cia BM Araguari',
        exportedAt,
        exportedBy: req.adminUser?.email || BOOT_ADMIN_EMAIL,
        collections: snapshot,
      };
      const serialized = JSON.stringify(bodyObj);
      const sha256 = crypto.createHash('sha256').update(serialized, 'utf-8').digest('hex');

      res.json({
        ok: true,
        data: {
          exportedAt,
          sha256,
          counts: Object.fromEntries(
            Object.entries(snapshot).map(([k, arr]) => [k, arr.length])
          ),
          backup: bodyObj,
        },
      });
    } catch (err) {
      console.error('BACKUP_EXPORT_ERROR', err instanceof Error ? err.message : err);
      res.status(500).json({
        ok: false,
        message: 'Não foi possível gerar o backup completo.',
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Aplicação não compilada.');
      }
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Mapa Carga 2ª Cia BM rodando em http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Erro fatal ao iniciar servidor:', err);
  process.exit(1);
});
