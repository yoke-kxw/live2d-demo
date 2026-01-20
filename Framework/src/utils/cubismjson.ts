/**
 * Copyright(c) Live2D Inc. All rights reserved.
 *
 * Use of this source code is governed by the Live2D Open Software license
 * that can be found at https://www.live2d.com/eula/live2d-open-software-license-agreement_en.html.
 */

import { strtod } from '../live2dcubismframework';
import { csmMap, iterator as csmMap_iterator } from '../type/csmmap';
import { csmString } from '../type/csmstring';
import { csmVector, iterator as csmVector_iterator } from '../type/csmvector';
import { CubismLogInfo } from './cubismdebug';

// 通过StaticInitializeNotForClientCall()进行初始化
const CSM_JSON_ERROR_TYPE_MISMATCH = 'Error: type mismatch';
const CSM_JSON_ERROR_INDEX_OF_BOUNDS = 'Error: index out of bounds';

/**
 * 解析后的JSON元素的基类。
 */
export abstract class Value {
  /**
   * 构造函数
   */
  public constructor() { }

  /**
   * 以字符串类型返回元素(csmString型)
   */
  public abstract getString(defaultValue?: string, indent?: string): string;

  /**
   * 以字符串类型返回元素(string)
   */
  public getRawString(defaultValue?: string, indent?: string): string {
    return this.getString(defaultValue, indent);
  }

  /**
   * 以数值类型返回元素(number)
   */
  public toInt(defaultValue = 0): number {
    return defaultValue;
  }

  /**
   * 以数值类型返回元素(number)
   */
  public toFloat(defaultValue = 0): number {
    return defaultValue;
  }

  /**
   * 以布尔类型返回元素(boolean)
   */
  public toBoolean(defaultValue = false): boolean {
    return defaultValue;
  }

  /**
   * 返回大小
   */
  public getSize(): number {
    return 0;
  }

  /**
   * 以数组形式返回元素(Value[])
   */
  public getArray(defaultValue: Value[] = null): Value[] {
    return defaultValue;
  }

  /**
   * 以容器形式返回元素(array)
   */
  public getVector(defaultValue = new csmVector<Value>()): csmVector<Value> {
    return defaultValue;
  }

  /**
   * 以Map形式返回元素(csmMap<csmString, Value>)
   */
  public getMap(defaultValue?: csmMap<string, Value>): csmMap<string, Value> {
    return defaultValue;
  }

  /**
   * 下标运算符[index]
   */
  public getValueByIndex(index: number): Value {
    return Value.errorValue.setErrorNotForClientCall(
      CSM_JSON_ERROR_TYPE_MISMATCH
    );
  }

  /**
   * 下标运算符[string | csmString]
   */
  public getValueByString(s: string | csmString): Value {
    return Value.nullValue.setErrorNotForClientCall(
      CSM_JSON_ERROR_TYPE_MISMATCH
    );
  }

  /**
   * 以容器形式返回Map的键列表
   *
   * @return Map的键列表
   */
  public getKeys(): csmVector<string> {
    return Value.dummyKeys;
  }

  /**
   * 如果Value类型是错误值，则返回true
   */
  public isError(): boolean {
    return false;
  }

  /**
   * 如果Value类型是null，则返回true
   */
  public isNull(): boolean {
    return false;
  }

  /**
   * 如果Value类型是布尔值，则返回true
   */
  public isBool(): boolean {
    return false;
  }

  /**
   * 如果Value类型是数值型，则返回true
   */
  public isFloat(): boolean {
    return false;
  }

  /**
   * 如果Value类型是字符串，则返回true
   */
  public isString(): boolean {
    return false;
  }

  /**
   * 如果Value类型是数组，则返回true
   */
  public isArray(): boolean {
    return false;
  }

  /**
   * 如果Value类型是Map类型，则返回true
   */
  public isMap(): boolean {
    return false;
  }

  /**
   * 如果等于参数值，则返回true
   */
  public equals(value: csmString): boolean;
  public equals(value: string): boolean;
  public equals(value: number): boolean;
  public equals(value: boolean): boolean;
  public equals(value: any): boolean {
    return false;
  }

  /**
   * 如果Value是静态的，则返回true；如果是静态的，则不释放
   */
  public isStatic(): boolean {
    return false;
  }

  /**
   * 为Value设置错误值
   */
  public setErrorNotForClientCall(errorStr: string): Value {
    return JsonError.errorValue;
  }

  /**
   * 初始化用方法
   */
  public static staticInitializeNotForClientCall(): void {
    JsonBoolean.trueValue = new JsonBoolean(true);
    JsonBoolean.falseValue = new JsonBoolean(false);
    Value.errorValue = new JsonError('ERROR', true);
    Value.nullValue = new JsonNullvalue();
    Value.dummyKeys = new csmVector<string>();
  }

  /**
   * 释放用方法
   */
  public static staticReleaseNotForClientCall(): void {
    JsonBoolean.trueValue = null;
    JsonBoolean.falseValue = null;
    Value.errorValue = null;
    Value.nullValue = null;
    Value.dummyKeys = null;
  }

  protected _stringBuffer: string; // 字符串缓冲区

  private static dummyKeys: csmVector<string>; // 虚拟键

  public static errorValue: Value; // 作为临时返回值返回的错误。 在CubismFramework::Dispose之前不删除
  public static nullValue: Value; // 作为临时返回值返回的NULL。   在CubismFramework::Dispose之前不删除

  [key: string]: any; // 显式指定关联数组为any类型
}

/**
 * 仅支持ASCII字符的最小轻量级JSON解析器。
 * 规范是JSON的子集。
 * 用于加载配置文件(model3.json)等
 *
 * [不支持的项目]
 * ・日语等非ASCII字符
 * ・e的指数表示
 */
export class CubismJson {
  /**
   * 构造函数
   */
  public constructor(buffer?: ArrayBuffer, length?: number) {
    this._error = null;
    this._lineCount = 0;
    this._root = null;

    if (buffer != undefined) {
      this.parseBytes(buffer, length, this._parseCallback);
    }
  }

  /**
   * 从字节数据直接加载并解析
   *
   * @param buffer 缓冲区
   * @param size 缓冲区大小
   * @return CubismJson类的实例。如果失败则为NULL
   */
  public static create(buffer: ArrayBuffer, size: number) {
    const json = new CubismJson();
    const succeeded: boolean = json.parseBytes(
      buffer,
      size,
      json._parseCallback
    );

    if (!succeeded) {
      CubismJson.delete(json);
      return null;
    } else {
      return json;
    }
  }

  /**
   * 解析后的JSON对象的释放处理
   *
   * @param instance CubismJson类的实例
   */
  public static delete(instance: CubismJson) {
    instance = null;
  }

  /**
   * 返回解析后的JSON根元素
   */
  public getRoot(): Value {
    return this._root;
  }

  /**
   *  将Unicode二进制转换为String
   *
   * @param buffer 要转换的二进制数据
   * @return 转换后的字符串
   */
  public static arrayBufferToString(buffer: ArrayBuffer): string {
    const uint8Array: Uint8Array = new Uint8Array(buffer);
    let str = '';

    for (let i = 0, len: number = uint8Array.length; i < len; ++i) {
      str += '%' + this.pad(uint8Array[i].toString(16));
    }

    str = decodeURIComponent(str);
    return str;
  }

  /**
   * 编码、填充
   */
  private static pad(n: string): string {
    return n.length < 2 ? '0' + n : n;
  }

  /**
   * 执行JSON解析
   * @param buffer    解析对象的数据字节
   * @param size      数据字节的大小
   * return true : 成功
   * return false: 失败
   */
  public parseBytes(
    buffer: ArrayBuffer,
    size: number,
    parseCallback?: parseJsonObject
  ): boolean {
    const endPos: number[] = new Array<number>(1); // 为了通过引用传递，使用数组
    const decodeBuffer: string = CubismJson.arrayBufferToString(buffer);

    if (parseCallback == undefined) {
      this._root = this.parseValue(decodeBuffer, size, 0, endPos);
    } else {
      // 使用TypeScript标准JSON解析器
      this._root = parseCallback(JSON.parse(decodeBuffer), new JsonMap());
    }

    if (this._error) {
      let strbuf = '\0';
      strbuf = 'Json parse error : @line ' + (this._lineCount + 1) + '\n';
      this._root = new JsonString(strbuf);

      CubismLogInfo('{0}', this._root.getRawString());
      return false;
    } else if (this._root == null) {
      this._root = new JsonError(new csmString(this._error), false); // root会被释放，因此另外创建错误对象
      return false;
    }
    return true;
  }

  /**
   * 返回解析时的错误值
   */
  public getParseError(): string {
    return this._error;
  }

  /**
   * 如果根元素的下一个元素是文件末尾，则返回true
   */
  public checkEndOfFile(): boolean {
    return this._root.getArray()[1].equals('EOF');
  }

  /**
   * 从JSON元素解析Value(float,String,Value*,Array,null,true,false)
   * 根据元素格式在内部调用ParseString(), ParseObject(), ParseArray()
   *
   * @param   buffer      JSON元素的缓冲区
   * @param   length      解析长度
   * @param   begin       解析起始位置
   * @param   outEndPos   解析结束位置
   * @return      解析获取的Value对象
   */
  protected parseValue(
    buffer: string,
    length: number,
    begin: number,
    outEndPos: number[]
  ) {
    if (this._error) return null;

    let o: Value = null;
    let i: number = begin;
    let f: number;

    for (; i < length; i++) {
      const c: string = buffer[i];
      switch (c) {
        case '-':
        case '.':
        case '0':
        case '1':
        case '2':
        case '3':
        case '4':
        case '5':
        case '6':
        case '7':
        case '8':
        case '9': {
          const afterString: string[] = new Array(1); // 为了通过引用传递
          f = strtod(buffer.slice(i), afterString);
          outEndPos[0] = buffer.indexOf(afterString[0]);
          return new JsonFloat(f);
        }
        case '"':
          return new JsonString(
            this.parseString(buffer, length, i + 1, outEndPos)
          ); // 从\"的下一个字符开始
        case '[':
          o = this.parseArray(buffer, length, i + 1, outEndPos);
          return o;
        case '{':
          o = this.parseObject(buffer, length, i + 1, outEndPos);
          return o;
        case 'n': // 只有null
          if (i + 3 < length) {
            o = new JsonNullvalue(); // 使其可释放
            outEndPos[0] = i + 4;
          } else {
            this._error = 'parse null';
          }
          return o;
        case 't': // 只有true
          if (i + 3 < length) {
            o = JsonBoolean.trueValue;
            outEndPos[0] = i + 4;
          } else {
            this._error = 'parse true';
          }
          return o;
        case 'f': // 只有false
          if (i + 4 < length) {
            o = JsonBoolean.falseValue;
            outEndPos[0] = i + 5;
          } else {
            this._error = "illegal ',' position";
          }
          return o;
        case ',': // Array separator
          this._error = "illegal ',' position";
          return null;
        case ']': // 非法的}但跳过。推测数组末尾有不必要的 ,
          outEndPos[0] = i; // 重新处理相同的字符
          return null;
        case '\n':
          this._lineCount++;
        // falls through
        case ' ':
        case '\t':
        case '\r':
        default:
          // 跳过
          break;
      }
    }

    this._error = 'illegal end of value';
    return null;
  }

  /**
   * 解析直到下一个「"」的字符串。
   *
   * @param   string  ->  解析对象字符串
   * @param   length  ->  解析长度
   * @param   begin   ->  解析起始位置
   * @param  outEndPos   ->  解析结束位置
   * @return      解析获取的字符串元素
   */
  protected parseString(
    string: string,
    length: number,
    begin: number,
    outEndPos: number[]
  ): string {
    if (this._error) {
      return null;
    }

    if (!string) {
      this._error = 'string is null';
      return null;
    }

    let i = begin;
    let c: string, c2: string;
    const ret: csmString = new csmString('');
    let bufStart: number = begin; // 未注册到sbuf的字符起始位置

    for (; i < length; i++) {
      c = string[i];

      switch (c) {
        case '"': {
          // 终端的”，转义字符另作处理，所以不来这里
          outEndPos[0] = i + 1; // ”的下一个字符
          ret.append(string.slice(bufStart), i - bufStart); // 注册到前一个字符
          return ret.s;
        }
        // falls through
        case '//': {
          // 转义的情况
          i++; // 作为一组处理2个字符

          if (i - 1 > bufStart) {
            ret.append(string.slice(bufStart), i - bufStart); // 注册到前一个字符
          }
          bufStart = i + 1; // 从转义（2个字符）的下一个字符开始

          if (i < length) {
            c2 = string[i];

            switch (c2) {
              case '\\':
                ret.expansion(1, '\\');
                break;
              case '"':
                ret.expansion(1, '"');
                break;
              case '/':
                ret.expansion(1, '/');
                break;
              case 'b':
                ret.expansion(1, '\b');
                break;
              case 'f':
                ret.expansion(1, '\f');
                break;
              case 'n':
                ret.expansion(1, '\n');
                break;
              case 'r':
                ret.expansion(1, '\r');
                break;
              case 't':
                ret.expansion(1, '\t');
                break;
              case 'u':
                this._error = 'parse string/unicord escape not supported';
                break;
              default:
                break;
            }
          } else {
            this._error = 'parse string/escape error';
          }
        }
        // falls through
        default: {
          break;
        }
      }
    }

    this._error = 'parse string/illegal end';
    return null;
  }

  /**
   * 解析JSON对象元素并返回Value对象
   *
   * @param buffer    JSON元素的缓冲区
   * @param length    解析长度
   * @param begin     解析起始位置
   * @param outEndPos 解析结束位置
   * @return 解析获取的Value对象
   */
  protected parseObject(
    buffer: string,
    length: number,
    begin: number,
    outEndPos: number[]
  ): Value {
    if (this._error) {
      return null;
    }

    if (!buffer) {
      this._error = 'buffer is null';
      return null;
    }

    const ret: JsonMap = new JsonMap();

    // Key: Value
    let key = '';
    let i: number = begin;
    let c = '';
    const localRetEndPos2: number[] = Array(1);
    let ok = false;

    // 只要 , 持续就循环
    for (; i < length; i++) {
      FOR_LOOP: for (; i < length; i++) {
        c = buffer[i];

        switch (c) {
          case '"':
            key = this.parseString(buffer, length, i + 1, localRetEndPos2);
            if (this._error) {
              return null;
            }

            i = localRetEndPos2[0];
            ok = true;
            break FOR_LOOP; //-- 跳出循环
          case '}': // 闭括号
            outEndPos[0] = i + 1;
            return ret; // 空
          case ':':
            this._error = "illegal ':' position";
            break;
          case '\n':
            this._lineCount++;
          // falls through
          default:
            break; // 跳过的字符
        }
      }
      if (!ok) {
        this._error = 'key not found';
        return null;
      }

      ok = false;

      // 检查 :
      FOR_LOOP2: for (; i < length; i++) {
        c = buffer[i];

        switch (c) {
          case ':':
            ok = true;
            i++;
            break FOR_LOOP2;
          case '}':
            this._error = "illegal '}' position";
            break;
          // falls through
          case '\n':
            this._lineCount++;
          // case ' ': case '\t' : case '\r':
          // falls through
          default:
            break; // 跳过的字符
        }
      }

      if (!ok) {
        this._error = "':' not found";
        return null;
      }

      // 检查值
      const value: Value = this.parseValue(buffer, length, i, localRetEndPos2);
      if (this._error) {
        return null;
      }

      i = localRetEndPos2[0];

      // ret.put(key, value);
      ret.put(key, value);

      FOR_LOOP3: for (; i < length; i++) {
        c = buffer[i];

        switch (c) {
          case ',':
            break FOR_LOOP3;
          case '}':
            outEndPos[0] = i + 1;
            return ret; // 正常结束
          case '\n':
            this._lineCount++;
          // falls through
          default:
            break; // 跳过
        }
      }
    }

    this._error = 'illegal end of perseObject';
    return null;
  }

  /**
   * 解析直到下一个「"」的字符串。
   * @param buffer    JSON元素的缓冲区
   * @param length    解析长度
   * @param begin     解析起始位置
   * @param outEndPos 解析结束位置
   * @return 解析获取的Value对象
   */
  protected parseArray(
    buffer: string,
    length: number,
    begin: number,
    outEndPos: number[]
  ): Value {
    if (this._error) {
      return null;
    }

    if (!buffer) {
      this._error = 'buffer is null';
      return null;
    }

    let ret: JsonArray = new JsonArray();

    // key : value
    let i: number = begin;
    let c: string;
    const localRetEndpos2: number[] = new Array(1);

    // 只要 , 持续就循环
    for (; i < length; i++) {
      // 检查 :
      const value: Value = this.parseValue(buffer, length, i, localRetEndpos2);

      if (this._error) {
        return null;
      }
      i = localRetEndpos2[0];

      if (value) {
        ret.add(value);
      }

      // FOR_LOOP3:
      // boolean breakflag = false;
      FOR_LOOP: for (; i < length; i++) {
        c = buffer[i];

        switch (c) {
          case ',':
            // breakflag = true;
            // break; // 到下一个KEY，VALUE
            break FOR_LOOP;
          case ']':
            outEndPos[0] = i + 1;
            return ret; // 结束
          case '\n':
            ++this._lineCount;
          //case ' ': case '\t': case '\r':
          // falls through
          default:
            break; // 跳过
        }
      }
    }

    ret = void 0;
    this._error = 'illegal end of parseObject';
    return null;
  }

  _parseCallback: parseJsonObject = CubismJsonExtension.parseJsonObject; // 解析时使用的回调函数

  _error: string; // 解析时的错误
  _lineCount: number; // 用于报告错误的行数计数
  _root: Value; // 解析后的根元素
}

interface parseJsonObject {
  (obj: Value, map: JsonMap): JsonMap;
}

/**
 * 将解析后的JSON元素作为float值处理
 */
export class JsonFloat extends Value {
  /**
   * 构造函数
   */
  constructor(v: number) {
    super();

    this._value = v;
  }

  /**
   * 如果Value类型是数值型，则返回true
   */
  public isFloat(): boolean {
    return true;
  }

  /**
   * 以字符串类型返回元素(csmString型)
   */
  public getString(defaultValue: string, indent: string): string {
    const strbuf = '\0';
    this._value = parseFloat(strbuf);
    this._stringBuffer = strbuf;

    return this._stringBuffer;
  }

  /**
   * 以数值类型返回元素(number)
   */
  public toInt(defaultValue = 0): number {
    return parseInt(this._value.toString());
  }

  /**
   * 以数值类型返回元素(number)
   */
  public toFloat(defaultValue = 0.0): number {
    return this._value;
  }

  /**
   * 如果等于参数值，则返回true
   */
  public equals(value: csmString): boolean;
  public equals(value: string): boolean;
  public equals(value: number): boolean;
  public equals(value: boolean): boolean;
  public equals(value: any): boolean {
    if ('number' === typeof value) {
      // int
      if (Math.round(value)) {
        return false;
      }
      // float
      else {
        return value == this._value;
      }
    }
    return false;
  }

  private _value: number; // JSON元素的值
}

/**
 * 将解析后的JSON元素作为布尔值处理
 */
export class JsonBoolean extends Value {
  /**
   * 如果Value类型是布尔值，则返回true
   */
  public isBool(): boolean {
    return true;
  }

  /**
   * 以布尔类型返回元素(boolean)
   */
  public toBoolean(defaultValue = false): boolean {
    return this._boolValue;
  }

  /**
   * 以字符串类型返回元素(csmString型)
   */
  public getString(defaultValue: string, indent: string): string {
    this._stringBuffer = this._boolValue ? 'true' : 'false';

    return this._stringBuffer;
  }

  /**
   * 如果等于参数值，则返回true
   */
  public equals(value: csmString): boolean;
  public equals(value: string): boolean;
  public equals(value: number): boolean;
  public equals(value: boolean): boolean;
  public equals(value: any): boolean {
    if ('boolean' === typeof value) {
      return value == this._boolValue;
    }
    return false;
  }

  /**
   * 如果Value是静态的，则返回true；如果是静态的，则不释放
   */
  public isStatic(): boolean {
    return true;
  }

  /**
   * 带参数的构造函数
   */
  public constructor(v: boolean) {
    super();

    this._boolValue = v;
  }

  static trueValue: JsonBoolean; // true
  static falseValue: JsonBoolean; // false

  private _boolValue: boolean; // JSON元素的值
}

/**
 * 将解析后的JSON元素作为字符串处理
 */
export class JsonString extends Value {
  /**
   * 带参数的构造函数
   */
  public constructor(s: string);
  public constructor(s: csmString);
  public constructor(s: any) {
    super();

    if ('string' === typeof s) {
      this._stringBuffer = s;
    }

    if (s instanceof csmString) {
      this._stringBuffer = s.s;
    }
  }

  /**
   * 如果Value类型是字符串，则返回true
   */
  public isString(): boolean {
    return true;
  }

  /**
   * 以字符串类型返回元素(csmString型)
   */
  public getString(defaultValue: string, indent: string): string {
    return this._stringBuffer;
  }

  /**
   * 如果等于参数值，则返回true
   */
  public equals(value: csmString): boolean;
  public equals(value: string): boolean;
  public equals(value: number): boolean;
  public equals(value: boolean): boolean;
  public equals(value: any): boolean {
    if ('string' === typeof value) {
      return this._stringBuffer == value;
    }

    if (value instanceof csmString) {
      return this._stringBuffer == value.s;
    }

    return false;
  }
}

/**
 * JSON解析时的错误结果。表现得像字符串类型
 */
export class JsonError extends JsonString {
  /**
   * 如果Value是静态的，则返回true；如果是静态的，则不释放
   */
  public isStatic(): boolean {
    return this._isStatic;
  }

  /**
   * 设置错误信息
   */
  public setErrorNotForClientCall(s: string): Value {
    this._stringBuffer = s;
    return this;
  }

  /**
   * 带参数的构造函数
   */
  public constructor(s: csmString | string, isStatic: boolean) {
    if ('string' === typeof s) {
      super(s);
    } else {
      super(s);
    }
    this._isStatic = isStatic;
  }

  /**
   * 如果Value类型是错误值，则返回true
   */
  public isError(): boolean {
    return true;
  }

  protected _isStatic: boolean; // 是否为静态Value
}

/**
 * 将解析后的JSON元素作为NULL值
 */
export class JsonNullvalue extends Value {
  /**
   * 如果Value类型是NULL值，则返回true
   */
  public isNull(): boolean {
    return true;
  }

  /**
   * 以字符串类型返回元素(csmString型)
   */
  public getString(defaultValue: string, indent: string): string {
    return this._stringBuffer;
  }

  /**
   * 如果Value是静态的，则返回true；如果是静态的，则不释放
   */
  public isStatic(): boolean {
    return true;
  }

  /**
   * 为Value设置错误值
   */
  public setErrorNotForClientCall(s: string): Value {
    this._stringBuffer = s;
    return JsonError.nullValue;
  }

  /**
   * 构造函数
   */
  public constructor() {
    super();

    this._stringBuffer = 'NullValue';
  }
}

/**
 * 将解析后的JSON元素作为数组
 */
export class JsonArray extends Value {
  /**
   * 构造函数
   */
  public constructor() {
    super();
    this._array = new csmVector<Value>();
  }

  /**
   * 相当于析构函数的处理
   */
  public release(): void {
    for (
      let ite: csmVector_iterator<Value> = this._array.begin();
      ite.notEqual(this._array.end());
      ite.preIncrement()
    ) {
      let v: Value = ite.ptr();

      if (v && !v.isStatic()) {
        v = void 0;
        v = null;
      }
    }
  }

  /**
   * 如果Value类型是数组，则返回true
   */
  public isArray(): boolean {
    return true;
  }

  /**
   * 下标运算符[index]
   */
  public getValueByIndex(index: number): Value {
    if (index < 0 || this._array.getSize() <= index) {
      return Value.errorValue.setErrorNotForClientCall(
        CSM_JSON_ERROR_INDEX_OF_BOUNDS
      );
    }

    const v: Value = this._array.at(index);

    if (v == null) {
      return Value.nullValue;
    }

    return v;
  }

  /**
   * 下标运算符[string | csmString]
   */
  public getValueByString(s: string | csmString): Value {
    return Value.errorValue.setErrorNotForClientCall(
      CSM_JSON_ERROR_TYPE_MISMATCH
    );
  }

  /**
   * 以字符串类型返回元素(csmString型)
   */
  public getString(defaultValue: string, indent: string): string {
    const stringBuffer: string = indent + '[\n';

    for (
      let ite: csmVector_iterator<Value> = this._array.begin();
      ite.notEqual(this._array.end());
      ite.increment()
    ) {
      const v: Value = ite.ptr();
      this._stringBuffer += indent + '' + v.getString(indent + ' ') + '\n';
    }

    this._stringBuffer = stringBuffer + indent + ']\n';

    return this._stringBuffer;
  }

  /**
   * 添加数组元素
   * @param v 要添加的元素
   */
  public add(v: Value): void {
    this._array.pushBack(v);
  }

  /**
   * 以容器形式返回元素(csmVector<Value>)
   */
  public getVector(defaultValue: csmVector<Value> = null): csmVector<Value> {
    return this._array;
  }

  /**
   * 返回元素数量
   */
  public getSize(): number {
    return this._array.getSize();
  }

  private _array: csmVector<Value>; // JSON元素的值
}

/**
 * 将解析后的JSON元素作为Map
 */
export class JsonMap extends Value {
  /**
   * 构造函数
   */
  public constructor() {
    super();
    this._map = new csmMap<string, Value>();
  }

  /**
   * 相当于析构函数的处理
   */
  public release(): void {
    const ite: csmMap_iterator<string, Value> = this._map.begin();

    while (ite.notEqual(this._map.end())) {
      let v: Value = ite.ptr().second;

      if (v && !v.isStatic()) {
        v = void 0;
        v = null;
      }

      ite.preIncrement();
    }
  }

  /**
   * 如果Value的值是Map类型，则返回true
   */
  public isMap(): boolean {
    return true;
  }

  /**
   * 下标运算符[string | csmString]
   */
  public getValueByString(s: string | csmString): Value {
    if (s instanceof csmString) {
      const ret: Value = this._map.getValue(s.s);
      if (ret == null) {
        return Value.nullValue;
      }
      return ret;
    }

    for (
      let iter: csmMap_iterator<string, Value> = this._map.begin();
      iter.notEqual(this._map.end());
      iter.preIncrement()
    ) {
      if (iter.ptr().first == s) {
        if (iter.ptr().second == null) {
          return Value.nullValue;
        }
        return iter.ptr().second;
      }
    }

    return Value.nullValue;
  }

  /**
   * 下标运算符[index]
   */
  public getValueByIndex(index: number): Value {
    return Value.errorValue.setErrorNotForClientCall(
      CSM_JSON_ERROR_TYPE_MISMATCH
    );
  }

  /**
   * 以字符串类型返回元素(csmString型)
   */
  public getString(defaultValue: string, indent: string) {
    this._stringBuffer = indent + '{\n';

    const ite: csmMap_iterator<string, Value> = this._map.begin();
    while (ite.notEqual(this._map.end())) {
      const key = ite.ptr().first;
      const v: Value = ite.ptr().second;

      this._stringBuffer +=
        indent + ' ' + key + ' : ' + v.getString(indent + '   ') + ' \n';
      ite.preIncrement();
    }

    this._stringBuffer += indent + '}\n';

    return this._stringBuffer;
  }

  /**
   * 以Map类型返回元素
   */
  public getMap(defaultValue?: csmMap<string, Value>): csmMap<string, Value> {
    return this._map;
  }

  /**
   * 向Map添加元素
   */
  public put(key: string, v: Value): void {
    this._map.setValue(key, v);
  }

  /**
   * 从Map获取键列表
   */
  public getKeys(): csmVector<string> {
    if (!this._keys) {
      this._keys = new csmVector<string>();

      const ite: csmMap_iterator<string, Value> = this._map.begin();

      while (ite.notEqual(this._map.end())) {
        const key: string = ite.ptr().first;
        this._keys.pushBack(key);
        ite.preIncrement();
      }
    }
    return this._keys;
  }

  /**
   * 获取Map的元素数量
   */
  public getSize(): number {
    return this._keys.getSize();
  }

  private _map: csmMap<string, Value>; // JSON元素的值
  private _keys: csmVector<string>; // JSON元素的值
}

// Namespace definition for compatibility.
import * as $ from './cubismjson';
import { CubismJsonExtension } from './cubismjsonextension';
// eslint-disable-next-line @typescript-eslint/no-namespace
export namespace Live2DCubismFramework {
  export const CubismJson = $.CubismJson;
  export type CubismJson = $.CubismJson;
  export const JsonArray = $.JsonArray;
  export type JsonArray = $.JsonArray;
  export const JsonBoolean = $.JsonBoolean;
  export type JsonBoolean = $.JsonBoolean;
  export const JsonError = $.JsonError;
  export type JsonError = $.JsonError;
  export const JsonFloat = $.JsonFloat;
  export type JsonFloat = $.JsonFloat;
  export const JsonMap = $.JsonMap;
  export type JsonMap = $.JsonMap;
  export const JsonNullvalue = $.JsonNullvalue;
  export type JsonNullvalue = $.JsonNullvalue;
  export const JsonString = $.JsonString;
  export type JsonString = $.JsonString;
  export const Value = $.Value;
  export type Value = $.Value;
}
