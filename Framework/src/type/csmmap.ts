/**
 * Copyright(c) Live2D Inc. All rights reserved.
 *
 * Use of this source code is governed by the Live2D Open Software license
 * that can be found at https://www.live2d.com/eula/live2d-open-software-license-agreement_en.html.
 */

import { CubismLogDebug, CubismLogWarning } from '../utils/cubismdebug';

/**
 * 定义Key-Value对的类
 * 在csmMap类的内部数据中使用。
 */
export class csmPair<_KeyT, _ValT> {
  /**
   * 构造函数
   * @param key 设置为Key的值
   * @param value 设置为Value的值
   */
  public constructor(key?: _KeyT, value?: _ValT) {
    this.first = key == undefined ? null : key;

    this.second = value == undefined ? null : value;
  }

  public first: _KeyT; // 用作key的变量
  public second: _ValT; // 用作value的变量
}

/**
 * Map类型
 */
export class csmMap<_KeyT, _ValT> {
  /**
   * 带参数的构造函数
   * @param size 初始化时分配的大小
   */
  public constructor(size?: number) {
    if (size != undefined) {
      if (size < 1) {
        this._keyValues = [];
        this._dummyValue = null;
        this._size = 0;
      } else {
        this._keyValues = new Array(size);
        this._size = size;
      }
    } else {
      this._keyValues = [];
      this._dummyValue = null;
      this._size = 0;
    }
  }

  /**
   * 析构函数
   */
  public release() {
    this.clear();
  }

  /**
   * 添加键
   * @param key 新添加的键
   */
  public appendKey(key: _KeyT): void {
    let findIndex = -1;
    for (let i = 0; i < this._size; i++) {
      if (this._keyValues[i].first == key) {
        findIndex = i;
        break;
      }
    }

    // 如果已创建相同的key，则不执行任何操作
    if (findIndex != -1) {
      CubismLogWarning('The key `{0}` is already append.', key);
      return;
    }

    // 创建新的Key/Value对
    this.prepareCapacity(this._size + 1, false); // 至少留出1个空位
    // 新Key/Value的索引为_size

    this._keyValues[this._size] = new csmPair<_KeyT, _ValT>(key);
    this._size += 1;
  }

  /**
   * 下标运算符[key]的重载(get)
   * @param key 通过下标确定的Value值
   */
  public getValue(key: _KeyT): _ValT {
    let found = -1;

    for (let i = 0; i < this._size; i++) {
      if (this._keyValues[i].first == key) {
        found = i;
        break;
      }
    }

    if (found >= 0) {
      return this._keyValues[found].second;
    } else {
      this.appendKey(key); // 添加新键
      return this._keyValues[this._size - 1].second;
    }
  }

  /**
   * 下标运算符[key]的重载(set)
   * @param key 通过下标确定的Value值
   * @param value 要代入的Value值
   */
  public setValue(key: _KeyT, value: _ValT): void {
    let found = -1;

    for (let i = 0; i < this._size; i++) {
      if (this._keyValues[i].first == key) {
        found = i;
        break;
      }
    }

    if (found >= 0) {
      this._keyValues[found].second = value;
    } else {
      this.appendKey(key); // 添加新键
      this._keyValues[this._size - 1].second = value;
    }
  }

  /**
   * 是否存在具有作为参数传递的Key的元素
   * @param key 要确认存在的key
   * @return true 存在具有作为参数传递的Key的元素
   * @return false 不存在具有作为参数传递的Key的元素
   */
  public isExist(key: _KeyT): boolean {
    for (let i = 0; i < this._size; i++) {
      if (this._keyValues[i].first == key) {
        return true;
      }
    }
    return false;
  }

  /**
   * 释放所有keyValue指针
   */
  public clear(): void {
    this._keyValues = void 0;
    this._keyValues = null;
    this._keyValues = [];

    this._size = 0;
  }

  /**
   * 获取容器大小
   *
   * @return 容器大小
   */
  public getSize(): number {
    return this._size;
  }

  /**
   * 确保容器容量
   * @param newSize 新容量。如果参数值小于当前大小，则不执行任何操作。
   * @param fitToSize 如果为true，则调整为指定大小。如果为false，则预留2倍大小。
   */
  public prepareCapacity(newSize: number, fitToSize: boolean): void {
    if (newSize > this._keyValues.length) {
      if (this._keyValues.length == 0) {
        if (!fitToSize && newSize < csmMap.DefaultSize)
          newSize = csmMap.DefaultSize;
        this._keyValues.length = newSize;
      } else {
        if (!fitToSize && newSize < this._keyValues.length * 2)
          newSize = this._keyValues.length * 2;
        this._keyValues.length = newSize;
      }
    }
  }

  /**
   * 返回容器的首个元素
   */
  public begin(): iterator<_KeyT, _ValT> {
    const ite: iterator<_KeyT, _ValT> = new iterator<_KeyT, _ValT>(this, 0);
    return ite;
  }

  /**
   * 返回容器的末尾元素
   */
  public end(): iterator<_KeyT, _ValT> {
    const ite: iterator<_KeyT, _ValT> = new iterator<_KeyT, _ValT>(
      this,
      this._size
    ); // 结束
    return ite;
  }

  /**
   * 从容器中删除元素
   *
   * @param ite 要删除的元素
   */
  public erase(ite: iterator<_KeyT, _ValT>): iterator<_KeyT, _ValT> {
    const index: number = ite._index;
    if (index < 0 || this._size <= index) {
      return ite; // 删除范围外
    }

    // 删除
    this._keyValues.splice(index, 1);
    --this._size;

    const ite2: iterator<_KeyT, _ValT> = new iterator<_KeyT, _ValT>(
      this,
      index
    ); // 结束
    return ite2;
  }

  /**
   * 以32位有符号整数类型转储容器值
   */
  public dumpAsInt() {
    for (let i = 0; i < this._size; i++) {
      CubismLogDebug('{0} ,', this._keyValues[i]);
      CubismLogDebug('\n');
    }
  }

  public static readonly DefaultSize = 10; // 容器初始化的默认大小
  public _keyValues: csmPair<_KeyT, _ValT>[]; // key-value对数组
  public _dummyValue: _ValT; // 用于返回空值的dummy
  public _size: number; // 容器的元素数量
}

/**
 * csmMap<T>的迭代器
 */
export class iterator<_KeyT, _ValT> {
  /**
   * 构造函数
   */
  constructor(v?: csmMap<_KeyT, _ValT>, idx?: number) {
    this._map = v != undefined ? v : new csmMap<_KeyT, _ValT>();

    this._index = idx != undefined ? idx : 0;
  }

  /**
   * =运算符的重载
   */
  public set(ite: iterator<_KeyT, _ValT>): iterator<_KeyT, _ValT> {
    this._index = ite._index;
    this._map = ite._map;
    return this;
  }

  /**
   * 前置++运算符重载
   */
  public preIncrement(): iterator<_KeyT, _ValT> {
    ++this._index;
    return this;
  }

  /**
   * 前置--运算符重载
   */
  public preDecrement(): iterator<_KeyT, _ValT> {
    --this._index;
    return this;
  }

  /**
   * 后置++运算符重载
   */
  public increment(): iterator<_KeyT, _ValT> {
    const iteold = new iterator<_KeyT, _ValT>(this._map, this._index++); // 保存旧值
    return iteold;
  }

  /**
   * 后置--运算符重载
   */
  public decrement(): iterator<_KeyT, _ValT> {
    const iteold = new iterator<_KeyT, _ValT>(this._map, this._index); // 保存旧值
    this._map = iteold._map;
    this._index = iteold._index;
    return this;
  }

  /**
   * *运算符重载
   */
  public ptr(): csmPair<_KeyT, _ValT> {
    return this._map._keyValues[this._index];
  }

  /**
   * !=运算
   */
  public notEqual(ite: iterator<_KeyT, _ValT>): boolean {
    return this._index != ite._index || this._map != ite._map;
  }

  _index: number; // 容器索引值
  _map: csmMap<_KeyT, _ValT>; // 容器
}

// Namespace definition for compatibility.
import * as $ from './csmmap';
// eslint-disable-next-line @typescript-eslint/no-namespace
export namespace Live2DCubismFramework {
  export const csmMap = $.csmMap;
  export type csmMap<K, V> = $.csmMap<K, V>;
  export const csmPair = $.csmPair;
  export type csmPair<K, V> = $.csmPair<K, V>;
  export const iterator = $.iterator;
  export type iterator<K, V> = $.iterator<K, V>;
}
