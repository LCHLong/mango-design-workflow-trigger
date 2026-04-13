import pkg from 'lodash';
const { get, isString, isObject, isArray } = pkg;
import { ExecutionContext } from './types.js';

export class VariableResolver {
  /**
   * Phân giải một chuỗi có chứa template {{...}}
   */
  resolveString(template: string, context: ExecutionContext, currentItem?: any): any {
    const regex = /\{\{(.+?)\}\}/g;
    
    // Nếu toàn bộ chuỗi chỉ là một template (ví dụ: "{{result.id}}"), 
    // ta trả về kiểu dữ liệu gốc (number, object, string...) thay vì luôn ép kiểu string.
    const matches = Array.from(template.matchAll(regex));
    if (matches.length === 1 && matches[0][0] === template) {
      return this.getValue(matches[0][1].trim(), context, currentItem);
    }

    // Nếu là chuỗi trộn (ví dụ: "User: {{item.name}}"), trả về string đã thay thế
    return template.replace(regex, (match, path) => {
      const val = this.getValue(path.trim(), context, currentItem);
      return val !== undefined ? String(val) : match;
    });
  }

  /**
   * Lấy giá trị từ context dựa trên đường dẫn
   */
  private getValue(path: string, context: ExecutionContext, currentItem?: any): any {
    if (path === 'item' && currentItem !== undefined) return currentItem;
    if (path.startsWith('item.') && currentItem !== undefined) {
      return get(currentItem, path.replace('item.', ''));
    }
    return get(context, path);
  }

  /**
   * Phân giải đệ quy cho Object hoặc Array
   */
  resolveRecursive(target: any, context: ExecutionContext, currentItem?: any): any {
    if (isString(target)) {
      return this.resolveString(target, context, currentItem);
    }

    if (isArray(target)) {
      return target.map(item => this.resolveRecursive(item, context, currentItem));
    }

    if (isObject(target)) {
      const result: any = {};
      for (const [key, value] of Object.entries(target)) {
        result[key] = this.resolveRecursive(value, context, currentItem);
      }
      return result;
    }

    return target;
  }
}
