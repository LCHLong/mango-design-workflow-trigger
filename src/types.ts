export type Operation = 
  | 'insert' 
  | 'insertMany' 
  | 'update' 
  | 'updateMany' 
  | 'delete' 
  | 'upsert' 
  | 'find' 
  | 'findOne' 
  | 'aggregate' 
  | 'count' 
  | 'replace' 
  | 'bulkWrite';

export interface ExecutionContext {
  request: {
    body: any;
    params: any;
    query: any;
    headers: any;
  };
  result: any;
  actions?: Record<string, any>;
  auth: {
    user_id: string;
    role: string;
  };
  env: {
    now: string;
    [key: string]: any;
  };
}

export interface BaseAction {
  id: string;
  type: 'mongodb' | 'http';
  onFailure?: 'abort' | 'continue';
  condition?: string;
  rollback?: Action;
  outputKey?: string;
}

export interface MongoAction extends BaseAction {
  type: 'mongodb';
  operation: Operation;
  collection: string;
  database?: string;
  data?: any;
  query?: any;
  pipeline?: any[];
  dataSource?: string;
  mapping?: any;
}

export interface HttpAction extends BaseAction {
  type: 'http';
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  url: string;
  headers?: Record<string, string>;
  data?: any;
  params?: Record<string, any>;
}

export type Action = MongoAction | HttpAction;

export interface TriggerDSL {
  trigger_id: string;
  event: string;
  parallel?: boolean;
  actions: Action[];
}
