/**
 * Copyright(c) Live2D Inc. All rights reserved.
 *
 * Use of this source code is governed by the Live2D Open Software license
 * that can be found at https://www.live2d.com/eula/live2d-open-software-license-agreement_en.html.
 */

/**
 * 4x4矩阵
 *
 * 4x4矩阵的便利类。
 */
export class CubismMatrix44 {
  /**
   * 构造函数
   */
  public constructor() {
    this._tr = new Float32Array(16); // 4 * 4的大小
    this.loadIdentity();
  }

  /**
   * 对接收到的两个矩阵进行乘法运算。
   *
   * @param a 矩阵a
   * @param b 矩阵b
   * @return 乘法结果矩阵
   */
  public static multiply(
    a: Float32Array,
    b: Float32Array,
    dst: Float32Array
  ): void {
    const c: Float32Array = new Float32Array([
      0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0,
      0.0
    ]);

    const n = 4;

    for (let i = 0; i < n; ++i) {
      for (let j = 0; j < n; ++j) {
        for (let k = 0; k < n; ++k) {
          c[j + i * 4] += a[k + i * 4] * b[j + k * 4];
        }
      }
    }

    for (let i = 0; i < 16; ++i) {
      dst[i] = c[i];
    }
  }

  /**
   * 初始化为单位矩阵
   */
  public loadIdentity(): void {
    const c: Float32Array = new Float32Array([
      1.0, 0.0, 0.0, 0.0, 0.0, 1.0, 0.0, 0.0, 0.0, 0.0, 1.0, 0.0, 0.0, 0.0, 0.0,
      1.0
    ]);

    this.setMatrix(c);
  }

  /**
   * 设置矩阵
   *
   * @param tr 由16个浮点数表示的4x4矩阵
   */
  public setMatrix(tr: Float32Array): void {
    for (let i = 0; i < 16; ++i) {
      this._tr[i] = tr[i];
    }
  }

  /**
   * 以浮点数数组形式获取矩阵
   *
   * @return 由16个浮点数表示的4x4矩阵
   */
  public getArray(): Float32Array {
    return this._tr;
  }

  /**
   * 获取X轴缩放率
   * @return X轴缩放率
   */
  public getScaleX(): number {
    return this._tr[0];
  }

  /**
   * 获取Y轴缩放率
   *
   * @return Y轴缩放率
   */
  public getScaleY(): number {
    return this._tr[5];
  }

  /**
   * 获取X轴移动量
   * @return X轴移动量
   */
  public getTranslateX(): number {
    return this._tr[12];
  }

  /**
   * 获取Y轴移动量
   * @return Y轴移动量
   */
  public getTranslateY(): number {
    return this._tr[13];
  }

  /**
   * 使用当前矩阵计算X轴的值
   *
   * @param src X轴的值
   * @return 使用当前矩阵计算出的X轴的值
   */
  public transformX(src: number): number {
    return this._tr[0] * src + this._tr[12];
  }

  /**
   * 使用当前矩阵计算Y轴的值
   *
   * @param src Y轴的值
   * @return 使用当前矩阵计算出的Y轴的值
   */
  public transformY(src: number): number {
    return this._tr[5] * src + this._tr[13];
  }

  /**
   * 使用当前矩阵逆计算X轴的值
   */
  public invertTransformX(src: number): number {
    return (src - this._tr[12]) / this._tr[0];
  }

  /**
   * 使用当前矩阵逆计算Y轴的值
   */
  public invertTransformY(src: number): number {
    return (src - this._tr[13]) / this._tr[5];
  }

  /**
   * 以当前矩阵的位置为起点进行移动
   *
   * 以当前矩阵的位置为起点进行相对移动。
   *
   * @param x X轴移动量
   * @param y Y轴移动量
   */
  public translateRelative(x: number, y: number): void {
    const tr1: Float32Array = new Float32Array([
      1.0,
      0.0,
      0.0,
      0.0,
      0.0,
      1.0,
      0.0,
      0.0,
      0.0,
      0.0,
      1.0,
      0.0,
      x,
      y,
      0.0,
      1.0
    ]);

    CubismMatrix44.multiply(tr1, this._tr, this._tr);
  }

  /**
   * 移动当前矩阵的位置
   *
   * 将当前矩阵的位置移动到指定位置
   *
   * @param x X轴移动量
   * @param y y轴移动量
   */
  public translate(x: number, y: number): void {
    this._tr[12] = x;
    this._tr[13] = y;
  }

  /**
   * 将当前矩阵的X轴位置移动到指定位置
   *
   * @param x X轴移动量
   */
  public translateX(x: number): void {
    this._tr[12] = x;
  }

  /**
   * 将当前矩阵的Y轴位置移动到指定位置
   *
   * @param y Y轴移动量
   */
  public translateY(y: number): void {
    this._tr[13] = y;
  }

  /**
   * 相对设置当前矩阵的缩放率
   *
   * @param x X轴缩放率
   * @param y Y轴缩放率
   */
  public scaleRelative(x: number, y: number): void {
    const tr1: Float32Array = new Float32Array([
      x,
      0.0,
      0.0,
      0.0,
      0.0,
      y,
      0.0,
      0.0,
      0.0,
      0.0,
      1.0,
      0.0,
      0.0,
      0.0,
      0.0,
      1.0
    ]);

    CubismMatrix44.multiply(tr1, this._tr, this._tr);
  }

  /**
   * 将当前矩阵的缩放率设置为指定的倍率
   *
   * @param x X轴缩放率
   * @param y Y轴缩放率
   */
  public scale(x: number, y: number): void {
    this._tr[0] = x;
    this._tr[5] = y;
  }

  /**
   * 将此矩阵乘以参数中给出的矩阵。
   * (参数中给出的矩阵) * (此矩阵)
   *
   * @note 由于函数名与实际计算内容存在差异，未来可能会修改计算顺序。
   * @param m 矩阵
   */
  public multiplyByMatrix(m: CubismMatrix44): void {
    CubismMatrix44.multiply(m.getArray(), this._tr, this._tr);
  }

  /**
   * 生成对象的副本
   */
  public clone(): CubismMatrix44 {
    const cloneMatrix: CubismMatrix44 = new CubismMatrix44();

    for (let i = 0; i < this._tr.length; i++) {
      cloneMatrix._tr[i] = this._tr[i];
    }

    return cloneMatrix;
  }

  protected _tr: Float32Array; // 4x4矩阵数据
}

// Namespace definition for compatibility.
import * as $ from './cubismmatrix44';
// eslint-disable-next-line @typescript-eslint/no-namespace
export namespace Live2DCubismFramework {
  export const CubismMatrix44 = $.CubismMatrix44;
  export type CubismMatrix44 = $.CubismMatrix44;
}
