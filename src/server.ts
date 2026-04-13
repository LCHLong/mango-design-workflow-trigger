import express from 'express';
import bodyParser from 'body-parser';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { TriggerEngine } from './engine.js';
import { TriggerDSL, ExecutionContext } from './types.js';
import swaggerUi from 'swagger-ui-express';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// --- CONFIGURATION ---
const PORT = process.env.PORT || 3000;
const MONGO_URL = process.env.MONGO_URL || ''; 
const MONGO_DB_NAME = process.env.MONGO_DB_NAME || 'test';
const TRIGGERS_DIR = path.join(__dirname, '../triggers');

const app = express();
const engine = new TriggerEngine(MONGO_URL, MONGO_DB_NAME);
const triggerRegistry: Map<string, TriggerDSL> = new Map();

// --- SWAGGER CONFIG ---
const swaggerPath = path.join(__dirname, '../doc/swagger.json');
let swaggerDocs: any;
try {
  swaggerDocs = JSON.parse(fs.readFileSync(swaggerPath, 'utf8'));
} catch (e) {
  console.warn("\x1b[33m⚠ Không tìm thấy doc/swagger.json\x1b[0m");
}

// --- MIDDLEWARES ---
app.use(bodyParser.json());
app.use((req, res, next) => {
  console.log(`\x1b[90m[API] ${new Date().toISOString()} | ${req.method} ${req.url}\x1b[0m`);
  next();
});

// --- SWAGGER & DEFAULT ROUTE ---
if (swaggerDocs) {
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocs));
}
app.get('/', (req, res) => {
  res.redirect('/api-docs');
});

// --- ENGINE INITIALIZATION ---
function loadTriggers() {
  if (!fs.existsSync(TRIGGERS_DIR)) return;
  const files = fs.readdirSync(TRIGGERS_DIR);
  files.filter(f => f.endsWith('.json')).forEach(file => {
    try {
      const content = fs.readFileSync(path.join(TRIGGERS_DIR, file), 'utf8');
      const dsl: TriggerDSL = JSON.parse(content);
      triggerRegistry.set(dsl.event, dsl);
    } catch (e) {
      console.error(`✘ Lỗi load trigger ${file}:`, e);
    }
  });
  console.log(`\x1b[32m✔ Đã nạp thành công ${triggerRegistry.size} triggers.\x1b[0m`);
}

async function runTrigger(event: string, req: express.Request, result: any) {
  const matched = triggerRegistry.get(event);
  if (!matched) return;

  const context: ExecutionContext = {
    request: {
      body: req.body,
      params: req.params,
      query: req.query,
      headers: req.headers
    },
    result: result,
    auth: {
      user_id: (req.headers['x-user-id'] as string) || 'system_admin',
      role: (req.headers['x-user-role'] as string) || 'admin'
    },
    env: {
      now: new Date().toISOString()
    }
  };

  await engine.execute(matched, context).catch(err => 
    console.error(`\x1b[31m[Critical] Lỗi thực thi Trigger cho ${event}:\x1b[0m`, err.message)
  );
}

// --- ROUTES ---
app.post('/api/v1/groups', async (req, res) => {
  const { name, members } = req.body;
  const result = { 
    id: "G_" + Math.random().toString(36).substr(2, 5).toUpperCase(), 
    name: name,
    total_members: (members?.length || 0) + 1
  };
  await runTrigger("groups.create", req, result);
  res.status(201).json(result);
});

app.delete('/api/v1/groups/:id', async (req, res) => {
  const result = { id: req.params.id, status: "deleted" };
  await runTrigger("groups.delete", req, result);
  res.json(result);
});

app.put('/api/v1/users/:id', async (req, res) => {
  const result = { id: req.params.id, status: "updated_profile" };
  await runTrigger("users.update", req, result);
  res.json(result);
});

app.post('/api/v1/products', async (req, res) => {
  const result = { id: "P_" + Math.floor(Math.random() * 1000), ...req.body };
  await runTrigger("products.create", req, result);
  res.status(201).json(result);
});

app.post('/api/v1/orders', async (req, res) => {
  const result = { order_id: "ORD_" + Math.floor(Math.random() * 10000), total: req.body.total || 0 };
  await runTrigger("orders.create", req, result);
  res.status(201).json(result);
});

app.post('/api/v1/comments', async (req, res) => {
  const result = { id: "CMT_" + Math.floor(Math.random() * 1000) };
  await runTrigger("comments.create", req, result);
  res.status(201).json(result);
});

app.post('/api/v1/reviews', async (req, res) => {
  const result = { id: "REV_" + Math.floor(Math.random() * 1000) };
  await runTrigger("reviews.create", req, result);
  res.status(201).json(result);
});

app.post('/api/v1/notifications', async (req, res) => {
  const result = { id: "MSG_" + Math.floor(Math.random() * 1000), status: "sent" };
  await runTrigger("notifications.send", req, result);
  res.status(201).json(result);
});

// --- ADVANCED MONGO ROUTES ---
app.post('/api/v1/campaigns', async (req, res) => {
  const result = { campaign_id: "CAMP_" + Date.now(), discount: req.body.discount };
  await runTrigger("campaigns.apply", req, result);
  res.json(result);
});

app.post('/api/v1/preferences', async (req, res) => {
  const result = { user_id: req.body.user_id, status: "updated_preferences" };
  await runTrigger("preferences.upsert", req, result);
  res.json(result);
});

app.post('/api/v1/reports/sales', async (req, res) => {
  const result = { report_id: "REP_" + Date.now(), status: "generated" };
  await runTrigger("reports.generate", req, result);
  res.json(result);
});

app.post('/api/v1/stats/daily', async (req, res) => {
  const result = { stat_id: "STAT_" + Date.now() };
  await runTrigger("stats.count", req, result);
  res.json(result);
});

app.put('/api/v1/configs', async (req, res) => {
  const result = { config_id: "GLOBAL_CFG", status: "replaced" };
  await runTrigger("configs.replace", req, result);
  res.json(result);
});

app.post('/api/v1/sync', async (req, res) => {
  const result = { sync_id: "SYNC_" + Date.now() };
  await runTrigger("data.bulkSync", req, result);
  res.json(result);
});

app.post('/api/v1/verify', async (req, res) => {
  const result = { verify_id: req.body.user_id, status: "checking" };
  await runTrigger("users.verify", req, result);
  res.json(result);
});


// --- SYSTEM ROUTES ---
app.get('/health', (req, res) => res.json({ status: 'UP', triggers: triggerRegistry.size }));

app.get('/debug/db', async (req, res) => {
  const collections = ['group_members', 'products', 'orders', 'price_logs', 'notifications'];
  const data: any = {};
  for (const col of collections) {
    data[col] = await engine.getData(col);
  }
  res.json(data);
});

app.get('/debug/db/:collection', async (req, res) => {
  const data = await engine.getData(req.params.collection);
  res.json(data);
});

// --- ERROR HANDLING ---
app.use((req, res) => res.status(404).json({ error: "Endpoint not found" }));

// --- SERVER START ---
try {
  loadTriggers();
  app.listen(PORT, () => {
    console.log(`\x1b[1m\x1b[35m🚀 Universal Trigger API ready at http://localhost:${PORT}\x1b[0m`);
  }).on('error', (err: any) => {
    if (err.code === 'EADDRINUSE') {
      console.error(`\x1b[31m✘ Lỗi: Cổng ${PORT} đã bị chiếm dụng.\x1b[0m`);
    } else {
      console.error(`\x1b[31m✘ Lỗi khởi động Server:\x1b[0m`, err);
    }
  });
} catch (e) {
  console.error(`\x1b[31m✘ Lỗi nghiêm trọng khi khởi động:\x1b[0m`, e);
}

process.on('SIGINT', () => {
  console.log('\n\x1b[33mServer đang đóng kết nối...\x1b[0m');
  process.exit(0);
});
