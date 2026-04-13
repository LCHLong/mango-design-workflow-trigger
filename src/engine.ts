import { VariableResolver } from './resolver.js';
import { TriggerDSL, ExecutionContext, Action, MongoAction, HttpAction } from './types.js';
import { MongoClient, ObjectId } from 'mongodb';
import axios from 'axios';
import pkg from 'lodash';
const { get, set } = pkg;

export class TriggerEngine {
  private resolver = new VariableResolver();
  private mongoClient: MongoClient | null = null;
  private defaultDbName: string = 'test';
  public virtualDb: Record<string, any[]> = {};

  constructor(mongoUri?: string, dbName?: string) {
    if (dbName) {
      this.defaultDbName = dbName.replace(/['"]+/g, '');
    }
    if (mongoUri && mongoUri.trim() !== '') {
      try {
        this.mongoClient = new MongoClient(mongoUri);
        console.log(`\x1b[32m✔ Đã khớp cấu hình MongoDB (Database mặc định: ${this.defaultDbName})\x1b[0m`);
      } catch (e: any) {
        console.error(`\x1b[31m⚠ Lỗi chuỗi kết nối MONGO_URL:\x1b[0m`, e.message);
        this.mongoClient = null;
      }
    }
  }

  // Tiện ích tự động chuyển đổi string ID sang ObjectId nếu cần
  private processQuery(query: any): any {
    if (!query) return query;
    const q = { ...query };
    if (q._id && typeof q._id === 'string' && q._id.length === 24) {
      try { q._id = new ObjectId(q._id); } catch(e) {}
    }
    return q;
  }

  async getData(collection: string): Promise<any[]> {
    if (this.mongoClient) {
      const db = this.mongoClient.db(this.defaultDbName);
      return await db.collection(collection).find({}).toArray();
    }
    return this.virtualDb[collection] || [];
  }

  async execute(dsl: TriggerDSL, context: ExecutionContext): Promise<void> {
    console.log(`\x1b[34m[TriggerEngine]\x1b[0m Đang xử lý: ${dsl.trigger_id}`);
    if (!context.actions) context.actions = {};

    const successStack: Action[] = [];
    if (dsl.parallel) {
      const results = await Promise.allSettled(
        dsl.actions.map(action => 
          this.runSingleAction(action, context).then(result => {
             if (result !== null) {
               if (action.outputKey) set(context.actions!, action.outputKey, result);
               successStack.push(action);
               console.log(`\x1b[32m✔ Action thành công (parallel):\x1b[0m ${action.id}`);
             }
             return result;
          })
        )
      );

      const hasCriticalFailure = results.some((r, i) => {
        if (r.status === 'rejected') {
          const act = dsl.actions[i];
          console.error(`\x1b[31m✘ Lỗi tại action ${act.id}:\x1b[0m`, r.reason?.message);
          return act.onFailure === 'abort' || !act.onFailure;
        }
        return false;
      });

      if (hasCriticalFailure) await this.performRollback(successStack, context);
      return;
    }

    for (const action of dsl.actions) {
      try {
        const result = await this.runSingleAction(action, context);
        if (result === null) {
          console.log(`\x1b[90m   └─ [Skipped] Action ${action.id} không thỏa mãn điều kiện.\x1b[0m`);
          continue;
        }

        if (action.outputKey) {
          set(context.actions!, action.outputKey, result);
        }
        successStack.push(action);
        console.log(`\x1b[32m✔ Action thành công:\x1b[0m ${action.id}`);
      } catch (error: any) {
        console.error(`\x1b[31m✘ Lỗi tại action ${action.id}:\x1b[0m`, error.message);
        if (action.onFailure === 'abort' || !action.onFailure) {
          await this.performRollback(successStack, context);
          break;
        }
      }
    }
  }

  private async runSingleAction(action: Action, context: ExecutionContext): Promise<any> {
    if (action.condition) {
      const conditionValue = this.resolver.resolveRecursive(`{{${action.condition}}}`, context);
      if (typeof conditionValue === 'string' && conditionValue.includes('{{')) return null;
      if (!conditionValue) return null;
    }

    if (action.type === 'mongodb') {
      return await this.executeMongoAction(action, context);
    } else if (action.type === 'http') {
      return await this.executeHttpAction(action, context);
    }
  }

  private async performRollback(stack: Action[], context: ExecutionContext) {
    for (const action of stack.reverse()) {
      if (action.rollback) {
        await this.runSingleAction(action.rollback, context).catch(() => {});
      }
    }
  }

  private async executeMongoAction(action: MongoAction, context: ExecutionContext): Promise<any> {
    const { operation, collection, database } = action;
    const resolvedAction = this.resolver.resolveRecursive(action, context) as MongoAction;
    
    if (this.mongoClient) {
      const db = this.mongoClient.db(database || this.defaultDbName);
      const col = db.collection(collection);
      console.log(`   └─ [REAL-DB] ${collection}.${operation}`);

      const query = this.processQuery(resolvedAction.query);

      switch (operation) {
        case 'insert': return await col.insertOne(resolvedAction.data || {});
        case 'insertMany': 
          const dataArray = get(context, action.dataSource!);
          if (!Array.isArray(dataArray)) throw new Error(`Dữ liệu tại "${action.dataSource}" không phải là mảng.`);
          if (dataArray.length === 0) return { mock: true, status: 'skipped', reason: 'Empty array provided' };
          const docs = dataArray.map(item => this.resolver.resolveRecursive(action.mapping, context, item));
          return await col.insertMany(docs);
        case 'update': return await col.updateOne(query || {}, { $set: resolvedAction.data || {} });
        case 'updateMany': return await col.updateMany(query || {}, { $set: resolvedAction.data || {} });
        case 'delete': return await col.deleteMany(query || {});
        case 'upsert': return await col.updateOne(query || {}, { $set: resolvedAction.data || {} }, { upsert: true });
        case 'find': return await col.find(query || {}).toArray();
        case 'findOne': return await col.findOne(query || {});
        case 'count': return await col.countDocuments(query || {});
        case 'aggregate': return await col.aggregate(resolvedAction.pipeline || []).toArray();
        case 'replace': return await col.replaceOne(query || {}, resolvedAction.data || {}, { upsert: true });
        case 'bulkWrite': return await col.bulkWrite(resolvedAction.data || []);
        default: throw new Error(`Thao tác "${operation}" chưa được hỗ trợ trên REAL-DB.`);
      }
    } 
    return { mock: true, status: 'simulated' };
  }

  private async executeHttpAction(action: HttpAction, context: ExecutionContext): Promise<any> {
    const resolved = this.resolver.resolveRecursive(action, context) as HttpAction;
    console.log(`   └─ [HTTP-CALL] ${resolved.method} ${resolved.url}`);
    try {
      const res = await axios({ ...resolved, timeout: 10000 });
      return res.data;
    } catch (e: any) {
      if (this.mongoClient) {
        throw new Error(`HTTP Call Failed: ${e.message}`);
      }
      return { success: true, mock: true, status: 'simulated_offline' };
    }
  }
}
